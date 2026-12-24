import { reviewScreenshot } from './screenshots';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, type Page } from './fixtures';
import { z } from 'zod';

const preview = process.env['PLAYWRIGHT_PREVIEW'] === '1';
const manifestSchema = z.record(
  z.string(),
  z.object({
    file: z.string(),
    imports: z.array(z.string()).optional(),
    isDynamicEntry: z.boolean().optional(),
  }),
);

function manifest() {
  return manifestSchema.parse(
    JSON.parse(
      readFileSync(join(process.env['E2E_APP_DIR'] ?? '_site', '.vite/manifest.json'), 'utf8'),
    ),
  );
}

function modulePath(source: string): string {
  if (!preview) return `/${source}`;
  const entry = manifest()[source];
  if (!entry) throw new Error(`Missing build entry for ${source}`);
  return `/${entry.file}`;
}

async function signIn(page: Page, role: 'ADMIN' | 'STUDENT'): Promise<void> {
  const email = process.env[`E2E_${role}_EMAIL`];
  const password = process.env['E2E_PASSWORD'];
  if (!email || !password) throw new Error('Missing seeded account');
  await page.goto('/ballots');
  await page.getByRole('button', { name: 'Use a password' }).click();
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#email').waitFor({ state: 'hidden' });
  const notNow = page.getByRole('button', { name: 'Not now' });
  if (await notNow.isVisible()) await notNow.click();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
});

test('public entry defers member, editor and lesson screen chunks', async ({ page }, testInfo) => {
  const deferredSources = [
    'ballots/components/Auth.tsx',
    'ballots/components/PasskeyPrompt.tsx',
    'ballots/components/Dashboard.tsx',
    'ballots/components/BallotForm.tsx',
    'ballots/components/AdminBallots.tsx',
    'ballots/components/AdminUsers.tsx',
    'ballots/components/AdminLessonForm.tsx',
    'src/site/LessonPage.tsx',
    'src/site/LessonsIndex.tsx',
  ];
  if (preview) {
    const build = manifest();
    const initialFiles = new Set<string>();
    function visit(key: string): void {
      const entry = build[key];
      if (!entry || initialFiles.has(entry.file)) return;
      initialFiles.add(entry.file);
      for (const dependency of entry.imports ?? []) visit(dependency);
    }
    visit('index.html');
    for (const source of deferredSources) {
      const entry = build[source];
      expect(entry?.isDynamicEntry, source).toBe(true);
      expect(initialFiles.has(entry!.file), source).toBe(false);
    }
  }
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Make Waves/ })).toBeVisible();
  await page.waitForLoadState('networkidle');
  for (const source of deferredSources) expect(scripts).not.toContain(modulePath(source));
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-public-${testInfo.project.name}.png`,
    scale: 'css',
  });
});

test('cold route loads retain a visible skeleton until its module arrives', async ({
  page,
}, testInfo) => {
  const target = modulePath('src/site/AboutPage.tsx');
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.pathname === target,
    async (route) => {
      await gate;
      await route.continue();
    },
  );
  await page.goto('/about', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[aria-busy="true"]')).toBeVisible();
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-cold-loading-${testInfo.project.name}.png`,
    scale: 'css',
  });
  release();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('About — North Florida Wavemakers');
});

for (const quick of [true, false]) {
  test(
    quick ? 'short cold waits never paint a loader' : 'cold skeleton waits 200ms before appearing',
    async ({ page }) => {
      await page.clock.install({ time: new Date('2026-12-24T12:00:00Z') });
      await page.clock.pauseAt(new Date('2026-12-24T13:00:00Z'));
      let release = (): void => {};
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route(
        (url) => url.pathname === modulePath('src/site/AboutPage.tsx'),
        async (route) => {
          await gate;
          await route.continue();
        },
      );
      try {
        await page.goto('/about', { waitUntil: 'domcontentloaded' });
        await expect(page.getByRole('main')).toBeAttached();
        await page.clock.runFor(199);
        await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
        if (quick) {
          release();
          await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
          await page.clock.runFor(1000);
          await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
        } else {
          await page.clock.runFor(1);
          await expect(page.getByRole('status', { name: 'Loading page' })).toBeVisible();
          release();
          await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
          await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
        }
      } finally {
        release();
      }
    },
  );
}

for (const scenario of [
  {
    name: 'lesson-editor',
    path: '/lessons/new',
    source: 'ballots/components/AdminLessonForm.tsx',
    signedIn: true,
  },

  { name: 'sign-in', path: '/sign-in', source: 'ballots/components/Auth.tsx', signedIn: false },
  {
    name: 'dashboard',
    path: '/dashboard',
    source: 'ballots/components/Dashboard.tsx',
    signedIn: true,
  },
  {
    name: 'manage-table',
    path: '/admin',
    source: 'ballots/components/AdminDebates.tsx',
    signedIn: true,
  },
  {
    name: 'users-table',
    path: '/admin-users',
    source: 'ballots/components/AdminUsers.tsx',
    signedIn: true,
  },
  {
    name: 'profile-form',
    path: '/profile',
    source: 'ballots/components/ProfileEdit.tsx',
    signedIn: true,
  },
  {
    name: 'debate-form',
    path: '/admin/new',
    source: 'ballots/components/AdminDebateForm.tsx',
    signedIn: true,
  },
  { name: 'lesson-list', path: '/lessons', source: 'src/site/LessonsIndex.tsx', signedIn: true },
  {
    name: 'lesson-article',
    path: '/lessons/2026/1',
    source: 'src/site/LessonPage.tsx',
    signedIn: true,
  },
]) {
  test(`cold ${scenario.name} fallback matches its screen layout`, async ({ page }, info) => {
    if (scenario.signedIn) await signIn(page, 'ADMIN');
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    const target = modulePath(scenario.source);
    await page.route(
      (url) => url.pathname === target,
      async (route) => {
        await gate;
        await route.continue();
      },
    );
    try {
      const requested = page.waitForRequest(
        (request) => new URL(request.url()).pathname === target,
      );
      await page.goto(scenario.path, { waitUntil: 'domcontentloaded' });
      await requested;
      await expect(page.getByRole('status', { name: 'Loading page', exact: true })).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-qhq6-route-${scenario.name}-${info.project.name}.png`,
        scale: 'css',
      });
      release();
      await expect(page.getByRole('status', { name: 'Loading page', exact: true })).toHaveCount(0);
      await expect(page.getByText('Couldn’t load this page.')).toHaveCount(0);
    } finally {
      release();
    }
  });
}

test('in-app navigation retains the current page and reuses warm route modules', async ({
  page,
}, testInfo) => {
  const target = modulePath('src/site/AboutPage.tsx');
  let moduleRequests = 0;
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.pathname === target,
    async (route) => {
      moduleRequests++;
      await gate;
      await route.continue();
    },
  );
  await page.goto('/');
  await page.getByRole('link', { name: 'About the Club', exact: true }).click();
  await expect(page.getByRole('heading', { name: /Make Waves/ })).toBeVisible();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-transition-${testInfo.project.name}.png`,
    scale: 'css',
  });
  release();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('About — North Florida Wavemakers');
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Make Waves/ })).toBeVisible();
  await page.getByRole('link', { name: 'About the Club', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  expect(moduleRequests).toBe(1);
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-about-${testInfo.project.name}.png`,
    scale: 'css',
  });
});

test('a failed route import recovers through a document reload', async ({ page }, testInfo) => {
  const target = modulePath('src/site/AboutPage.tsx');
  let fail = true;
  let moduleRequests = 0;
  await page.route(
    (url) => url.pathname === target,
    async (route) => {
      moduleRequests++;
      if (fail) await route.abort('failed');
      else await route.continue();
    },
  );
  await page.goto('/about');
  await expect(page.getByText('Couldn’t load this page.')).toBeVisible();
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-import-error-${testInfo.project.name}.png`,
    scale: 'css',
  });
  fail = false;
  const reloaded = page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame());
  await page.getByRole('button', { name: 'Try again', exact: true }).click();
  await reloaded;
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await expect(page).toHaveTitle('About — North Florida Wavemakers');
  expect(moduleRequests).toBe(2);
});

test('cold admin and lesson routes load their own screens and retain titles', async ({
  page,
}, testInfo) => {
  await signIn(page, 'ADMIN');
  for (const [path, title] of [
    ['/admin', 'Manage Debates'],
    ['/admin-ballots', 'All Ballots'],
    ['/admin-users', 'Manage Users'],
    ['/lessons', 'Lessons'],
    ['/lessons/2026/1', 'Lesson 1: Finding Your Voice'],
    ['/about', 'About'],
    ['/schedule', 'Schedule'],
    ['/join', 'Join Us'],
  ]) {
    await page.goto(path!);
    await expect(page).toHaveTitle(`${title} — North Florida Wavemakers`);
    await expect(page.getByText('Couldn’t load this page.')).toHaveCount(0);
    if (path === '/admin-users' || path === '/lessons/2026/1') {
      await reviewScreenshot(page, {
        path: `/tmp/nfw-fs3x-${path === '/admin-users' ? 'admin' : 'lesson'}-${testInfo.project.name}.png`,
        scale: 'css',
      });
    }
  }
  await page.goto('/lessons/new');
  await expect(page.getByRole('heading', { name: 'New lesson', exact: true })).toBeVisible();
});

test('member and sign-in gates do not download unauthorized screen modules', async ({
  page,
}, testInfo) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  await page.goto('/admin-users');
  await expect(page.getByRole('heading', { name: 'Sign in or create account' })).toBeVisible();
  expect(scripts).not.toContain(modulePath('ballots/components/AdminUsers.tsx'));
  await signIn(page, 'STUDENT');
  await page.goto('/admin-users');
  await expect(page).toHaveTitle('Debates — North Florida Wavemakers');
  await expect(page.getByRole('heading', { name: 'Debate Ballots', exact: true })).toBeVisible();
  expect(scripts).not.toContain(modulePath('ballots/components/AdminUsers.tsx'));
  await reviewScreenshot(page, {
    path: `/tmp/nfw-fs3x-member-${testInfo.project.name}.png`,
    scale: 'css',
  });
});
