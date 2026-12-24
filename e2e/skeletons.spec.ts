import { test, expect, type Page } from './fixtures';
import { reviewScreenshot } from './screenshots';

async function signIn(page: Page, role: 'ADMIN' | 'STUDENT'): Promise<void> {
  await page.addLocatorHandler(page.getByRole('button', { name: 'Not now' }), async (button) => {
    await button.click();
  });
  await page.goto('/ballots');
  await page.getByRole('button', { name: 'Use a password' }).click();
  await page.locator('#email').fill(process.env[`E2E_${role}_EMAIL`]!);
  await page.locator('#password').fill(process.env['E2E_PASSWORD']!);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#email').waitFor({ state: 'hidden' });
  await expect(page.getByRole('heading', { name: 'Debate Ballots', exact: true })).toBeVisible();
}

for (const scenario of [
  {
    name: 'debates',
    path: '/admin',
    endpoint: '/collections/admin_debate_summaries/records',
    label: 'Loading debates',
    role: 'ADMIN',
  },
  {
    name: 'speech-ballots',
    path: '/admin-ballots',
    endpoint: '/collections/speech_ballots/records',
    label: 'Loading ballots',
    role: 'ADMIN',
  },
  {
    name: 'debate-ballots',
    path: '/admin-ballots',
    endpoint: '/collections/ballots/records',
    label: 'Loading debate ballots',
    role: 'ADMIN',
  },
  {
    name: 'passkeys',
    path: '/profile',
    endpoint: '/api/passkey/list',
    label: 'Loading passkeys',
    role: 'ADMIN',
  },
  {
    name: 'history',
    path: '/ballots',
    endpoint: '/collections/student_feedback_summaries/records',
    label: 'Loading history',
    role: 'STUDENT',
  },
] as const) {
  test(`delayed ${scenario.name} skeleton clears when its data arrives${scenario.name === 'debates' ? ' @mobile' : ''}`, async ({
    page,
  }, info) => {
    await signIn(page, scenario.role);
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      (url) => url.pathname.endsWith(scenario.endpoint),
      async (route) => {
        await gate;
        await route.continue();
      },
    );
    try {
      await page.goto(scenario.path);
      if (scenario.name === 'debate-ballots')
        await page.getByRole('radio', { name: 'Debate', exact: true }).click();
      const skeleton = page.getByRole('status', { name: scenario.label, exact: true });
      await expect(skeleton).toBeVisible();
      if (scenario.name !== 'passkeys') {
        await expect(skeleton.locator('table')).toHaveCount(1);
        await expect(skeleton.locator('tbody tr')).toHaveCount(3);
      }
      if (scenario.name === 'debates') {
        await expect(skeleton.locator('thead th')).toHaveText([
          'Debate',
          'Date / Room',
          'Judges',
          'Actions',
        ]);
        await expect(skeleton.locator('tbody tr').first().locator('td')).toHaveCount(4);
      }

      await expect(skeleton.locator('.sr-only')).toHaveText(scenario.label);
      await skeleton.scrollIntoViewIfNeeded();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-qhq6-matched-${scenario.name}-${info.project.name}.png`,
        scale: 'css',
      });
      release();
      await expect(skeleton).toHaveCount(0);
      if (scenario.name === 'debates') {
        await expect(
          page.getByRole('table', { name: 'Debates and ballots' }).locator('thead th'),
        ).toHaveText(['Debate', 'Date / Room', 'Judges', 'Actions']);
        await reviewScreenshot(page, {
          path: `/tmp/nfw-qhq6-debates-loaded-${info.project.name}.png`,
          scale: 'css',
        });
      }
      await expect(page.getByRole('alert')).toHaveCount(0);
    } finally {
      release();
    }
  });
}

test('All Ballots controls and results load independently', async ({ page }, info) => {
  await signIn(page, 'ADMIN');
  let releaseUsers = (): void => {};
  let releaseBallots = (): void => {};
  const usersGate = new Promise<void>((resolve) => {
    releaseUsers = resolve;
  });
  const ballotsGate = new Promise<void>((resolve) => {
    releaseBallots = resolve;
  });
  await page.route(
    (url) => url.pathname.endsWith('/collections/users/records'),
    async (route) => {
      await usersGate;
      await route.continue();
    },
  );
  await page.route(
    (url) => url.pathname.endsWith('/collections/speech_ballots/records'),
    async (route) => {
      await ballotsGate;
      await route.continue();
    },
  );
  try {
    await page.goto('/admin-ballots');
    const picker = page.getByRole('combobox', { name: 'User', exact: true });
    const speech = page.getByRole('radio', { name: 'Speech', exact: true });
    const debate = page.getByRole('radio', { name: 'Debate', exact: true });
    await expect(speech).toBeEnabled();
    await expect(debate).toBeEnabled();
    await expect(picker).toBeVisible();
    await expect(picker).toBeDisabled();
    await expect(page.getByRole('status', { name: 'Loading ballots', exact: true })).toBeVisible();
    await reviewScreenshot(page, {
      path: `/tmp/nfw-qhq6-independent-controls-${info.project.name}.png`,
      scale: 'css',
    });

    await debate.click();
    await expect(page.getByRole('table', { name: 'Debate ballots', exact: true })).toBeVisible();
    await expect(picker).toBeDisabled();
    await expect(debate).toBeChecked();

    releaseUsers();
    await expect(picker).toBeEnabled();
    await speech.click();
    await expect(page.getByRole('status', { name: 'Loading ballots', exact: true })).toBeVisible();
    await expect(picker).toBeEnabled();
    await expect(speech).toBeEnabled();
    await reviewScreenshot(page, {
      path: `/tmp/nfw-qhq6-independent-results-${info.project.name}.png`,
      scale: 'css',
    });
    releaseBallots();
    await expect(page.getByRole('status', { name: 'Loading ballots', exact: true })).toHaveCount(0);
  } finally {
    releaseUsers();
    releaseBallots();
  }
});
