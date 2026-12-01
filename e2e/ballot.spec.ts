import { test, expect, type Page } from '@playwright/test';

// Paths are relative so they resolve against the config's baseURL, whose port
// is chosen at run time.

async function dismissPasskeyPrompt(page: Page): Promise<void> {
  const notNow = page.getByRole('button', { name: 'Not now' });
  if (await notNow.isVisible().catch(() => false)) await notNow.click();
}

async function signIn(page: Page, email: string): Promise<void> {
  const password = process.env['E2E_PASSWORD'];
  if (!password) throw new Error('Missing E2E_PASSWORD — run full test suite with globalSetup');

  await page.goto('/ballots');
  await page.getByRole('button', { name: 'Use a password' }).click();
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#email').waitFor({ state: 'hidden', timeout: 15_000 });
  await dismissPasskeyPrompt(page);
}

/** Click through the route load-error screen before the caller's assertion. */
async function waitForLoaded(
  page: Page,
  check: () => Promise<void>,
  options: { timeout?: number } = {},
): Promise<void> {
  await expect(async () => {
    const retry = page.getByRole('button', { name: 'Try again' });
    if (await retry.isVisible()) await retry.click();
    await check();
  }).toPass({ timeout: options.timeout ?? 20_000 });
}

test.describe('Auth flow', () => {
  test('shows sign-in form on /ballots', async ({ page }) => {
    await page.goto('/ballots');
    await expect(page.getByRole('heading', { name: 'Sign in or create account' })).toBeVisible();
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Email me a code' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Use a password' })).toBeVisible();
    await page.getByRole('button', { name: 'Use a password' }).click();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In', exact: true })).toBeVisible();
  });

  test('home page is public with the club nav', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Make Waves/ })).toBeVisible();
    const menuButton = page.getByRole('button', { name: 'Toggle navigation' });
    if (await menuButton.isVisible()) await menuButton.click();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'About' })).toBeVisible();
    await expect(
      page.getByRole('navigation').getByRole('link', { name: 'Schedule' }),
    ).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Lessons' })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Ballots' })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Join Us' })).toBeVisible();
  });

  test('registers and signs back in with a passkey', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'WebAuthn CDP test runs in desktop Chromium');

    const email = process.env['E2E_JUDGE_EMAIL'];
    if (!email) throw new Error('Missing E2E_JUDGE_EMAIL');

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('WebAuthn.enable');
    const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', {
      options: {
        automaticPresenceSimulation: true,
        hasResidentKey: true,
        hasUserVerification: true,
        isUserVerified: true,
        protocol: 'ctap2',
        transport: 'internal',
      },
    });

    // Autofill would satisfy the virtual authenticator on load and sign in
    // before the button is clicked, so keep it out of this test.
    await page.addInitScript(() => {
      PublicKeyCredential.isConditionalMediationAvailable = async () => false;
    });

    try {
      await signIn(page, email);
      await page.goto(`/profile`);
      await page.getByRole('button', { name: 'Add a passkey' }).click();
      await expect(page.getByText('Passkey added. You can now use it to sign in.')).toBeVisible();

      const credentials = await cdp.send('WebAuthn.getCredentials', { authenticatorId });
      expect(credentials.credentials.map((c) => c.isResidentCredential)).toContain(true);

      await page.getByRole('button', { name: 'Menu' }).click();
      await page.getByRole('menuitem', { name: 'Sign Out' }).click();

      // No email typed: the authenticator picks the passkey.
      await expect(page.locator('#email')).toHaveValue('');
      await page.getByRole('button', { name: 'Sign in with a passkey' }).click();

      await expect(page.locator('#email')).toBeHidden();
      const auth = await page.evaluate(() => localStorage.getItem('pocketbase_auth'));
      expect(auth).toContain('"token"');
      expect(auth).toContain(email);
    } finally {
      await cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
      await cdp.send('WebAuthn.disable');
    }
  });
});

test.describe('Student picker', () => {
  test('admin can search for and find a student on the debate form', async ({ page }) => {
    const adminEmail = process.env['E2E_ADMIN_EMAIL'];
    const studentName = process.env['E2E_STUDENT_NAME'];
    if (!adminEmail || !studentName)
      throw new Error('Missing e2e env vars — run full test suite with globalSetup');

    await signIn(page, adminEmail);

    await page.goto(`/admin/new`);
    await page.waitForSelector('input[placeholder="Search students…"]', { timeout: 10_000 });

    const picker = page.locator('input[placeholder="Search students…"]').first();
    await picker.click();
    await picker.fill(studentName.split(' ')[0] ?? studentName);

    await expect(page.locator(`button:has-text("${studentName}")`).first()).toBeVisible({
      timeout: 5000,
    });
    await expect(page.locator('text=No students found')).not.toBeVisible();
  });
});

test.describe('Judge ballot view', () => {
  test('judge sees submitted ballot in dashboard', async ({ page }) => {
    const judgeEmail = process.env['E2E_JUDGE_EMAIL'];
    if (!judgeEmail) throw new Error('Missing E2E_JUDGE_EMAIL');

    await signIn(page, judgeEmail);
    await page.goto(`/dashboard`);

    await waitForLoaded(page, async () => {
      await expect(page.getByRole('heading', { name: 'Debate Ballots', exact: true })).toBeVisible({
        timeout: 2_000,
      });
      const seeded = page.locator(`[id="history-ballot-${process.env['E2E_BALLOT_ID']}"]`);
      const more = page.getByRole('button', { name: 'Load more', exact: true });
      if (!(await seeded.isVisible()) && (await more.isVisible())) await more.click();
      await expect(seeded).toBeVisible({ timeout: 2_000 });
      await expect(seeded).toContainText('2024-01-15');
    });
  });

  test('judge can view submitted ballot as read-only', async ({ page }) => {
    const judgeEmail = process.env['E2E_JUDGE_EMAIL'];
    const ballotId = process.env['E2E_BALLOT_ID'];
    if (!judgeEmail || !ballotId) throw new Error('Missing e2e env vars');

    await signIn(page, judgeEmail);
    await page.goto(`/ballot/${ballotId}`);

    await waitForLoaded(page, async () => {
      await expect(page.getByText('Affirmative wins')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Affirmative had stronger evidence.')).toBeVisible({
        timeout: 2_000,
      });
    });

    await expect(page.locator('input[type="radio"]')).not.toBeVisible();
    await expect(page.locator('button:has-text("Submit Debate Ballot")')).not.toBeVisible();
    await expect(page.locator("text=You don't have access")).not.toBeVisible();
    await page.screenshot({
      path: `/tmp/nfw-7qd5-debate-ballot-${test.info().project.name}.png`,
      fullPage: true,
    });
  });
});

test.describe('Student ballot view', () => {
  test('student sees submitted ballot in dashboard', async ({ page }) => {
    const studentEmail = process.env['E2E_STUDENT_EMAIL'];
    if (!studentEmail) throw new Error('Missing E2E_STUDENT_EMAIL');

    await signIn(page, studentEmail);
    await page.goto(`/dashboard`);

    await waitForLoaded(page, async () => {
      await expect(page.getByText('Debate Ballots')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByRole('button').filter({ hasText: 'Judge: Bob Judge' })).toBeVisible({
        timeout: 2_000,
      });
    });
  });

  test('student can view full ballot for their debate', async ({ page }) => {
    const studentEmail = process.env['E2E_STUDENT_EMAIL'];
    const debateId = process.env['E2E_DEBATE_ID'];
    if (!studentEmail || !debateId) throw new Error('Missing e2e env vars');

    await signIn(page, studentEmail);
    await page.goto(`/debate/${debateId}`);

    await waitForLoaded(page, async () => {
      await expect(page.getByText('Bob Judge')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Affirmative had stronger evidence.')).toBeVisible({
        timeout: 2_000,
      });
      // Debaters need every seat on the submitted ballot, not only their own.
      await expect(page.getByText('Student, A')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Partner, D')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Ranked #1')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Ranked #2')).toBeVisible({ timeout: 2_000 });
      // Seed scores: Aff 1st = 26, Aff 2nd = 19.
      await expect(page.getByLabel('Speaker points 26')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByLabel('Speaker points 19')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Clear and persuasive.')).toBeVisible({ timeout: 2_000 });
      await expect(page.getByText('Partner kept the structure tight.')).toBeVisible({
        timeout: 2_000,
      });
    });
    await expect(page.locator('text=No submitted ballots yet')).not.toBeVisible();
  });
});

test.describe('Routing', () => {
  test('hash routing renders app without crash', async ({ page }) => {
    const debateId = process.env['E2E_DEBATE_ID'];
    const routes = ['', 'dashboard', 'admin', ...(debateId ? [`judge/${debateId}`] : [])];
    for (const route of routes) {
      await page.goto(`/${route}`);
      await expect(page.locator('body')).toBeVisible();
    }
  });
});

test.describe('Mobile layout', () => {
  test('app renders auth screen on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/ballots');
    await expect(page.locator('#email')).toBeVisible();
  });
});

test.describe('Search clear button', () => {
  for (const target of ['users', 'judges']) {
    test(`clears ${target} from the edge of its touch target and with the keyboard`, async ({
      page,
    }, testInfo) => {
      const adminEmail = process.env['E2E_ADMIN_EMAIL'];
      if (!adminEmail) throw new Error('Missing E2E_ADMIN_EMAIL');
      await signIn(page, adminEmail);
      await page.goto(target === 'users' ? '/admin-users' : '/admin/new');
      if (target === 'judges') {
        await page.getByRole('button', { name: 'Select judges…', exact: true }).click();
      }
      const search = page.getByRole('searchbox', { name: `Search ${target}` });
      const clear = page.getByRole('button', { name: 'Clear search', exact: true });
      await expect(clear).toBeHidden();
      await search.fill('zzzzzzzz');
      await expect(clear).toBeVisible();
      const box = await clear.boundingBox();
      if (!box) throw new Error('Clear button has no bounds');
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await page.screenshot({
        path: `/tmp/nfw-s5he-${target}-${testInfo.project.name}-search.png`,
      });
      await clear.click({ position: { x: 2, y: 2 } });
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
      await expect(clear).toBeHidden();
      await page.screenshot({
        path: `/tmp/nfw-s5he-${target}-${testInfo.project.name}-cleared.png`,
      });
      await search.fill('zzzzzzzz');
      await search.press('Tab');
      await expect(clear).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
    });
  }
});
