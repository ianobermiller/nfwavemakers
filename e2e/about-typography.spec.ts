import { test, expect } from './fixtures';
import { reviewScreenshot } from './screenshots';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`expanded fees keep their typography and spacing in ${colorScheme} @mobile`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/about');
    const summary = page.getByText('How much does it cost?', { exact: true });
    await summary.click();
    const disclosure = page.locator('details[open]');
    const fees = disclosure.locator('li');
    await expect(fees).toHaveCount(7);
    await expect(fees.first()).toHaveCSS('margin-bottom', '4px');
    await expect(fees.last()).toHaveCSS('margin-bottom', '0px');
    await expect(summary).toHaveCSS('padding-left', '20px');
    await expect(disclosure.locator('p').first()).toHaveCSS('border-top-width', '1px');
    expect(
      await fees.first().evaluate((element) => getComputedStyle(element, '::marker').color),
    ).toBe('rgb(59, 158, 219)');
    expect(
      await summary.evaluate((element) => getComputedStyle(element, '::after').transform),
    ).not.toBe('none');
    if (colorScheme === 'dark') {
      await reviewScreenshot(disclosure, {
        path: info.outputPath('fees.png'),
        scale: 'css',
      });
    }
  });
}
