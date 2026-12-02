import { reviewScreenshot } from './screenshots';
import { test, expect } from './fixtures';
import PocketBase from 'pocketbase';
import { z } from 'zod';

test('OTP offers setup only for accounts without passkeys', async ({ page, request }, info) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await admin
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  const email = `prompt-${crypto.randomUUID()}@example.com`;
  const user = await admin.collection('users').create({
    email,
    password: 'test-password',
    passwordConfirm: 'test-password',
    name: 'Passkey Tester',
    role: 'parent',
    approved: true,
    verified: true,
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  await page.addInitScript(() => {
    PublicKeyCredential.isConditionalMediationAvailable = async () => false;
  });
  const prompt = page.getByRole('dialog', { name: 'Sign in faster next time' });
  let mailCount = 0;
  async function signIn(): Promise<void> {
    await page.goto('/ballots');
    await page.locator('#email').fill(email);
    await page.getByRole('button', { name: 'Email me a code', exact: true }).click();
    await expect(page.locator('#code')).toBeVisible();
    let code: string | undefined;
    await expect
      .poll(async () => {
        const response = await request.get(
          `${process.env['MAIL_TEST_URL']}/messages?to=${encodeURIComponent(email)}`,
        );
        const messages = z.array(z.object({ data: z.string() })).parse(await response.json());
        if (messages.length > mailCount)
          code = messages.at(-1)?.data.match(/<strong>(\d{6})<\/strong>/)?.[1];
        return code;
      })
      .toBeTruthy();
    mailCount++;
    if (!code) throw new Error('No OTP received');
    await page.locator('#code').fill(code);
    await page.getByRole('button', { name: 'Verify', exact: true }).click();
    await expect(page.locator('#code')).toBeHidden();
    await expect(page.getByText('No debates assigned.', { exact: false })).toBeVisible();
  }
  async function signOut(): Promise<void> {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();
    await expect(page.locator('#email')).toBeVisible();
  }
  try {
    await signIn();
    await expect(prompt).toBeVisible();
    await reviewScreenshot(page, { path: `/tmp/nfw-5h0r-no-passkey-${info.project.name}.png` });
    await prompt.getByRole('button', { name: 'Save a passkey', exact: true }).click();
    await expect(prompt).toBeHidden();
    await signOut();
    await signIn();
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('ballots_offer_passkey')))
      .toBeNull();
    await expect(prompt).toHaveCount(0);
    await reviewScreenshot(page, {
      path: `/tmp/nfw-5h0r-existing-passkey-${info.project.name}.png`,
    });
    await signOut();
    await page.route('**/api/passkey/list', (route) => route.fulfill({ status: 503, json: {} }));
    const failed = page.waitForResponse('**/api/passkey/list');
    await signIn();
    expect((await failed).status()).toBe(503);
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('ballots_offer_passkey')))
      .toBeNull();
    await expect(prompt).toHaveCount(0);
    await reviewScreenshot(page, { path: `/tmp/nfw-5h0r-lookup-error-${info.project.name}.png` });
  } finally {
    await cdp.detach();
    await admin.collection('users').delete(user.id);
  }
});
