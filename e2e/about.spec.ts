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
    expect(await summary.evaluate((element) => getComputedStyle(element, '::after').rotate)).toBe(
      '45deg',
    );
    if (colorScheme === 'dark') {
      await reviewScreenshot(disclosure, {
        path: info.outputPath('fees.png'),
        scale: 'css',
      });
    }
  });
}

test('About FAQ keeps client navigation and external links @mobile', async ({ page }, info) => {
  await page.goto('/about');
  if (process.env['E2E_SCREENSHOTS'] === '1') {
    await page.waitForLoadState('networkidle');
    for (const section of ['about', 'programs', 'achievements']) {
      await reviewScreenshot(page.locator(`#${section}`), {
        path: info.outputPath(`${section}.png`),
        scale: 'css',
        style: 'header { visibility: hidden !important; }',
      });
    }
  }
  await page.getByText('When and where do you meet?', { exact: true }).click();
  // A reload would discard this marker; About links should use the app router.
  await page.evaluate(() => document.documentElement.setAttribute('data-about-test', 'active'));
  await page.getByRole('link', { name: 'See the full schedule', exact: true }).click();
  await expect(page).toHaveURL(/\/schedule$/);
  await expect(page.getByRole('heading', { name: 'Schedule', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-about-test', 'active');
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'About', exact: true })).toBeVisible();
  await page.getByText('What are the faith requirements?', { exact: true }).click();
  await reviewScreenshot(page.locator('#faq'), {
    path: info.outputPath('faq.png'),
    scale: 'css',
    style: 'header { visibility: hidden !important; }',
  });
  const external = page.getByRole('link', { name: 'NCFCA website', exact: true });
  await expect(external).toHaveAttribute('href', 'https://www.ncfca.org');
  await expect(external).toHaveAttribute('target', '_blank');
  await expect(external).toHaveAttribute('rel', 'noopener');
});
