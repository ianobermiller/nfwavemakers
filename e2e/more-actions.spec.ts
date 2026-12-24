import { openAs } from './auth';
import { test, expect } from './fixtures';
import { reviewScreenshot } from './screenshots';

// Radix registers dismissal after mounting and moving focus into the popover.
test.use({ waitForAnimations: true });

test(
  'more-action buttons center their icons and open menus across admin lists',
  { tag: '@mobile' },
  async ({ page }, info) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    for (const [route, label, screen] of [
      ['/admin', 'Debate actions', 'debates'],
      ['/admin-users', /^Actions for /, 'users'],
      ['/admin-ballots', 'Ballot actions', 'ballots'],
    ] as const) {
      await openAs(page, process.env['E2E_ADMIN_EMAIL'] ?? '', route);
      if (screen === 'users')
        await page.getByRole('radio', { name: 'Students', exact: true }).click();
      if (screen === 'ballots')
        await page.getByRole('radio', { name: 'Debate', exact: true }).click();
      const button = page
        .getByRole('button', { name: label, exact: typeof label === 'string' })
        .first();
      await expect(button).toBeVisible();
      const bounds = await button.boundingBox();
      const icon = await button.locator('svg').boundingBox();
      expect(bounds).not.toBeNull();
      expect(icon).not.toBeNull();
      expect(bounds!.width).toBeGreaterThanOrEqual(44);
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(Math.abs(bounds!.x + bounds!.width / 2 - (icon!.x + icon!.width / 2))).toBeLessThan(1);
      expect(Math.abs(bounds!.y + bounds!.height / 2 - (icon!.y + icon!.height / 2))).toBeLessThan(
        1,
      );
      await button.hover();
      const row = button.locator('xpath=ancestor::tr');
      await reviewScreenshot(row, {
        path: `/tmp/nfw-w92y-${screen}-${info.project.name}-closed.png`,
        scale: 'css',
      });
      await button.click();
      await expect(page.getByRole('menu')).toBeVisible();
      await expect(page.getByRole('menuitem').first()).toBeFocused();
      const rowBounds = await row.boundingBox();
      const menuBounds = await page.getByRole('menu').boundingBox();
      expect(rowBounds).not.toBeNull();
      expect(menuBounds).not.toBeNull();
      const x = Math.min(rowBounds!.x, menuBounds!.x);
      const y = Math.min(rowBounds!.y, menuBounds!.y);
      await reviewScreenshot(page, {
        path: `/tmp/nfw-w92y-${screen}-${info.project.name}-open.png`,
        scale: 'css',
        clip: {
          x,
          y,
          width: Math.max(rowBounds!.x + rowBounds!.width, menuBounds!.x + menuBounds!.width) - x,
          height:
            Math.max(rowBounds!.y + rowBounds!.height, menuBounds!.y + menuBounds!.height) - y,
        },
      });
      await page.getByRole('menuitem').first().hover({ trial: true });
      await page.getByRole('menuitem').first().press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(button).toBeFocused();
    }
  },
);
