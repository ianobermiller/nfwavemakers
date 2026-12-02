import { reviewScreenshot } from './screenshots';
import { test, expect } from './fixtures';
import PocketBase from 'pocketbase';

test('user types appear only in mixed-role lists', { tag: '@mobile' }, async ({ page }, info) => {
  const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await pb
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  const suffix = crypto.randomUUID().slice(0, 6);
  const ids: string[] = [];
  try {
    for (const profile of [
      { name: 'Maya Chen', role: 'student', category: 'tp', approved: true, archived: false },
      { name: 'Noah Kim', role: 'student', category: 'tp', approved: true, archived: false },
      { name: 'Sofia Martinez', role: 'student', category: 'ld', approved: true, archived: false },
      {
        name: 'Ethan Williams',
        role: 'student',
        category: 'speech',
        approved: true,
        archived: false,
      },
      { name: 'Oliver Brooks', role: 'parent', approved: true, archived: false },
      { name: 'Jordan Lee', role: 'admin', approved: true, archived: false },
      {
        name: 'Pending Student',
        role: 'student',
        category: 'tp',
        approved: false,
        archived: false,
      },
      { name: 'Pending Parent', role: 'parent', approved: false, archived: false },
      { name: 'Archived Student', role: 'student', category: 'tp', approved: true, archived: true },
      { name: 'Archived Parent', role: 'parent', approved: true, archived: true },
      { name: 'Archived Admin', role: 'admin', approved: true, archived: true },
    ]) {
      const record = await pb.collection('users').create({
        ...profile,
        email: `${profile.name.toLowerCase().replaceAll(' ', '.')}.${suffix}@example.com`,
        verified: true,
        password: 'user-table-password',
        passwordConfirm: 'user-table-password',
      });
      ids.push(record.id);
    }
    const [mayaId, partnerId] = ids;
    if (!mayaId || !partnerId) throw new Error('Missing partner fixtures');
    await pb.collection('users').update(mayaId, { partner: partnerId });
    await pb.collection('users').update(partnerId, { partner: mayaId });
    await page.goto('/admin-users');
    await page.getByRole('button', { name: 'Use a password' }).click();
    await page.locator('#email').fill(process.env['E2E_ADMIN_EMAIL'] ?? '');
    await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.getByRole('button', { name: 'Not now', exact: true }).click();
    const table = page.getByRole('table', { name: 'Users', exact: true });
    for (const { view, label } of [
      { view: 'students', label: 'Students' },
      { view: 'parents', label: 'Parents' },
      { view: 'admins', label: 'Admins' },
      { view: 'pending', label: 'Pending' },
      { view: 'archived', label: 'Archived' },
    ]) {
      await page.getByRole('radio', { name: label, exact: true }).click();
      await expect(table).toBeVisible();
      if (view === 'pending' || view === 'archived') {
        await expect(
          table.getByRole('columnheader', { name: 'Type / Status', exact: true }),
        ).toBeVisible();
        await expect(table.getByText('Student', { exact: true })).toBeVisible();
        await expect(table.getByText('Parent / Judge', { exact: true })).toBeVisible();
      } else {
        for (const role of ['Student', 'Parent / Judge', 'Admin'])
          await expect(table.getByText(role, { exact: true })).toHaveCount(0);
        await expect(
          table.getByRole('columnheader', { name: 'Type / Status', exact: true }),
        ).toHaveCount(0);
        if (view === 'students') {
          await expect(
            table.getByRole('columnheader', { name: 'Category', exact: true }),
          ).toBeVisible();
          await expect(table).toContainText('Lincoln-Douglas');
          await expect(table).toContainText('Speech-only');
          const maya = table.getByRole('row').filter({ hasText: 'Maya Chen' });
          await expect(maya.getByRole('cell').nth(1)).toContainText('Team Policy');
          await expect(maya.getByRole('cell').nth(1)).toContainText('Noah Kim');
          await expect(maya.getByRole('cell').first()).not.toContainText('Noah Kim');
        }
      }
      const bounds = await table.boundingBox();
      expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(
        page.viewportSize()?.width ?? 0,
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await reviewScreenshot(page, {
        path: `/tmp/nfw-users-role-${info.project.name}-${view}.png`,
        fullPage: true,
        scale: 'css',
        animations: 'disabled',
      });
    }
  } finally {
    for (const id of ids) await pb.collection('users').delete(id);
  }
});
