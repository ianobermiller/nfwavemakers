import { test, expect } from '@playwright/test';
import PocketBase from 'pocketbase';

test('missing partner label only appears for Team Policy students', async ({ page }, testInfo) => {
  const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await pb.collection('_superusers').authWithPassword(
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
    const notNow = page.getByRole('button', { name: 'Not now' });
    if (await notNow.isVisible()) await notNow.click();
    await page.getByRole('radio', { name: 'Students', exact: true }).click();
    await page.getByRole('searchbox', { name: 'Search users' }).fill(`partner- ${suffix}`);
    for (const name of ['Team Policy Student', 'Lincoln-Douglas Student', 'Speech Student']) {
      const row = page.locator('div.rounded-xl').filter({ has: page.getByText(name, { exact: true }) });
      await expect(row).toBeVisible();
      await expect(row.getByText('No debate partner', { exact: true })).toHaveCount(
        name === 'Team Policy Student' ? 1 : 0,
      );
    }
    await page.screenshot({
      path: `/tmp/nfw-0aiv-${testInfo.project.name}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  } finally {
    await page.goto('/');
    for (const id of ids) await pb.collection('users').delete(id);
  }
});
