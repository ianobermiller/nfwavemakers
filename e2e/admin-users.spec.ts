import { reviewScreenshot } from './screenshots';
import { test, expect } from './fixtures';
import PocketBase from 'pocketbase';

test.beforeEach(async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('button', { name: 'Not now' }), async (button) => {
    await button.click();
  });
});

test('missing partner label only appears for Team Policy students', async ({ page }, testInfo) => {
  const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await pb
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  const suffix = crypto.randomUUID().slice(0, 8);
  const ids: string[] = [];
  try {
    for (const [category, name] of [
      ['tp', 'Team Policy Student'],
      ['ld', 'Lincoln-Douglas Student'],
      ['speech', 'Speech Student'],
    ]) {
      const student = await pb.collection('users').create({
        email: `partner-${category}-${suffix}@example.com`,
        name,
        role: 'student',
        category,
        approved: true,
        verified: true,
        password: 'partner-test-password',
        passwordConfirm: 'partner-test-password',
      });
      ids.push(student.id);
    }
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/admin-users');
    await page.getByRole('button', { name: 'Use a password' }).click();
    await page.locator('#email').fill(process.env['E2E_ADMIN_EMAIL'] ?? '');
    await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.locator('#email').waitFor({ state: 'hidden' });
    await page.getByRole('radio', { name: 'Students', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Search users' }).fill(`partner- ${suffix}`);
    for (const name of ['Team Policy Student', 'Lincoln-Douglas Student', 'Speech Student']) {
      const row = page.getByRole('row').filter({ has: page.getByText(name, { exact: true }) });
      await expect(row).toBeVisible();
      await expect(row.getByText('No Partner', { exact: true })).toHaveCount(
        name === 'Team Policy Student' ? 1 : 0,
      );
    }
    await reviewScreenshot(page, {
      path: `/tmp/nfw-0aiv-${testInfo.project.name}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  } finally {
    await page.goto('/');
    for (const id of ids) await pb.collection('users').delete(id);
  }
});

test(
  'admin lists show stored account creation dates in every view',
  { tag: '@mobile' },
  async ({ page }, testInfo) => {
    const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    pb.autoCancellation(false);
    await pb
      .collection('_superusers')
      .authWithPassword(
        process.env['PB_SUPERUSER_EMAIL'] ?? '',
        process.env['PB_SUPERUSER_PASSWORD'] ?? '',
      );
    const suffix = crypto.randomUUID().slice(0, 8);
    const accounts: string[] = [];
    try {
      for (const [view, role, approved, archived] of [
        ['Pending', 'student', false, false],
        ['Students', 'student', true, false],
        ['Parents', 'parent', true, false],
        ['Admins', 'admin', true, false],
        ['Archived', 'student', true, true],
      ] as const) {
        const account = await pb.collection('users').create({
          name: `Creation Date ${view}`,
          email: `created-${view.toLowerCase()}-${suffix}@example.com`,
          password: 'creation-date-test',
          passwordConfirm: 'creation-date-test',
          role,
          approved,
          archived,
          verified: true,
          category: 'speech',
        });
        accounts.push(account.id);
      }
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/admin-users');
      await page.getByRole('button', { name: 'Use a password' }).click();
      await page.locator('#email').fill(process.env['E2E_ADMIN_EMAIL'] ?? '');
      await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
      await page.getByRole('button', { name: 'Sign In', exact: true }).click();
      await page.locator('#email').waitFor({ state: 'hidden' });
      await page.goto('/admin-users');
      await page.getByRole('searchbox', { name: 'Search users' }).fill(suffix);
      const toggle = page.getByRole('radiogroup', { name: 'User list' });
      const pending = toggle.getByRole('radio', { name: 'Pending', exact: true });
      await pending.focus();
      await page.keyboard.press('ArrowRight');
      await expect(toggle.getByRole('radio', { name: 'Students', exact: true })).toBeChecked();
      await expect(toggle.getByRole('radio', { name: 'Students', exact: true })).toBeFocused();
      await page.keyboard.press('End');
      await expect(toggle.getByRole('radio', { name: 'Archived', exact: true })).toBeChecked();
      await page.keyboard.press('Home');
      await expect(pending).toBeChecked();
      await expect(pending).toBeFocused();

      for (const [index, view] of [
        'Pending',
        'Students',
        'Parents',
        'Admins',
        'Archived',
      ].entries()) {
        await page.getByRole('radio', { name: view, exact: true }).click();
        await expect(toggle.getByRole('radio', { name: view, exact: true })).toBeChecked();
        expect((await toggle.boundingBox())?.height).toBe(48);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await toggle.screenshot({
          path: `/tmp/nfw-q064-users-${view.toLowerCase()}-${testInfo.project.name}.png`,
          scale: 'css',
          animations: 'disabled',
        });

        const account = await pb.collection('users').getOne(accounts[index]!);
        expect(account['created']).toBeTruthy();
        const date = new Date(account['created']);
        const time = page.getByRole('main').locator('time');
        await expect(time).toHaveAttribute('datetime', date.toISOString());
        await expect(time).toHaveText(
          await page.evaluate(
            (created) =>
              new Date(created).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              }),
            date.toISOString(),
          ),
        );
        await expect(time).toHaveAttribute('title', /\d/);
        await expect(
          page.getByRole('columnheader', { name: 'Created', exact: true }),
        ).toBeVisible();
        const email = page.getByText(account['email'], { exact: true });
        const columns = await page
          .getByRole('table', { name: 'Users', exact: true })
          .getByRole('columnheader')
          .allTextContents();
        const createdIndex = columns.indexOf('Created');
        expect(createdIndex).toBe(columns.length - 2);
        const createdCell = page
          .getByRole('row')
          .filter({ has: email })
          .getByRole('cell')
          .nth(createdIndex);
        await expect(createdCell.locator('time')).toHaveAttribute('datetime', date.toISOString());
        await reviewScreenshot(page, {
          path: `/tmp/nfw-f0db-${view.toLowerCase()}-${testInfo.project.name}.png`,
          fullPage: true,
          animations: 'disabled',
          scale: 'css',
        });
      }
    } finally {
      await Promise.all(accounts.map((id) => pb.collection('users').delete(id)));
    }
  },
);
