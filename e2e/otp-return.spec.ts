import { reviewScreenshot } from './screenshots';
import { test, expect } from './fixtures';
import { z } from 'zod';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (typeof PublicKeyCredential !== 'undefined') {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = async () => false;
      PublicKeyCredential.isConditionalMediationAvailable = async () => false;
    }
  });
});

test('pending OTP survives focus, navigation and reload, and clears after sign-in', async ({
  page,
  request,
}, info) => {
  const email = `otp-return-${crypto.randomUUID()}@example.com`;
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/ballots');
  await page.locator('#email').fill(email);
  await page.getByRole('button', { name: 'Email me a code', exact: true }).click();
  await expect(page.locator('#code')).toBeVisible();
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.locator('#code')).toBeVisible();
  await page.goto('/');
  await page.goto('/ballots');
  await expect(page.locator('#code')).toBeVisible();
  await page.reload();
  await expect(page.locator('#code')).toBeVisible();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await reviewScreenshot(page, {
    path: `/tmp/nfw-7fy6-restored-${info.project.name}.png`,
    scale: 'css',
  });

  const messages = z.array(z.object({ data: z.string() }));
  let code = '';
  await expect
    .poll(async () => {
      const response = await request.get(
        `${process.env['MAIL_TEST_URL']}/messages?to=${encodeURIComponent(email)}`,
      );
      code =
        messages
          .parse(await response.json())
          .at(-1)
          ?.data.replace(/=\r\n/g, '')
          .match(/<strong>(\d{6})<\/strong>/)?.[1] ?? '';
      return code;
    })
    .toMatch(/^\d{6}$/);
  await page.locator('#code').fill(code);
  await page.getByRole('button', { name: 'Verify', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible();
  await page.evaluate(() => localStorage.removeItem('pocketbase_auth'));
  await page.reload();
  await expect(page.locator('#email')).toBeVisible();
  await expect(page.locator('#code')).toHaveCount(0);
});

test('choosing another email abandons the pending OTP across reloads', async ({ page }, info) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/ballots');
  await page.locator('#email').fill(`otp-abandon-${crypto.randomUUID()}@example.com`);
  await page.getByRole('button', { name: 'Email me a code', exact: true }).click();
  await expect(page.locator('#code')).toBeVisible();
  await page.getByRole('button', { name: 'Use a different email' }).click();
  await expect(page.locator('#email')).toBeVisible();
  await page.reload();
  await expect(page.locator('#email')).toBeVisible();
  await expect(page.locator('#code')).toHaveCount(0);
  await reviewScreenshot(page, {
    path: `/tmp/nfw-7fy6-reset-${info.project.name}.png`,
    scale: 'css',
  });
});
