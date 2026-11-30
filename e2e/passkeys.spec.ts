import { test, expect } from '@playwright/test';
import PocketBase from 'pocketbase';
import { z } from 'zod';

const summaries = z.array(
  z.object({ id: z.string(), rpid: z.string(), registeredAt: z.string() }).strict(),
);

test('profile lists, adds, and removes only the signed-in user’s passkeys', async ({
  page,
  request,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await admin
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  const email = `passkeys-${crypto.randomUUID()}@example.com`;
  const password = 'test-password';
  const user = await admin.collection('users').create({
    email,
    password,
    passwordConfirm: password,
    name: 'Passkey Tester',
    role: 'parent',
    approved: true,
    verified: true,
  });
  const owner = new PocketBase(admin.baseURL);
  await owner.collection('users').authWithPassword(email, password);
  const other = new PocketBase(admin.baseURL);
  await other
    .collection('users')
    .authWithPassword(process.env['E2E_STUDENT_EMAIL'] ?? '', process.env['E2E_PASSWORD'] ?? '');
  const connection = await page.context().newCDPSession(page);
  await connection.send('WebAuthn.enable');
  let { authenticatorId } = await connection.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  const section = page.getByRole('region', { name: 'Passkeys', exact: true });
  async function screenshot(state: string): Promise<void> {
    await section.scrollIntoViewIfNeeded();
    await section.screenshot({
      path: `/tmp/nfw-58cf-${state}-${testInfo.project.name}.png`,
      scale: 'css',
    });
  }
  async function capturePending(
    path: string,
    button: string,
    pending: string,
    state: string,
  ): Promise<void> {
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(`**${path}`, async (route) => {
      await gate;
      await route.continue();
    });
    await section.getByRole('button', { name: button, exact: true }).click();
    await expect(section.getByRole('button', { name: pending, exact: true })).toBeDisabled();
    await screenshot(state);
    release();
    await page.unroute(`**${path}`);
  }
  async function list(token: string) {
    return request.post(`${admin.baseURL}/api/passkey/list`, { headers: { Authorization: token } });
  }
  async function remove(token: string, id: string) {
    return request.post(`${admin.baseURL}/api/passkey/remove`, {
      headers: { Authorization: token },
      data: { id },
    });
  }
  try {
    expect((await list('')).status()).toBe(401);
    expect((await remove('', 'missing')).status()).toBe(401);
    await page.addInitScript(
      ({ token, record }) =>
        localStorage.setItem('pocketbase_auth', JSON.stringify({ token, record })),
      { token: owner.authStore.token, record: owner.authStore.record },
    );
    let holdList = true;
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/api/passkey/list', async (route) => {
      if (holdList) await gate;
      await route.continue();
    });
    await page.goto('/profile');
    await expect(section.getByText('Loading passkeys…')).toBeVisible();
    await screenshot('loading');
    holdList = false;
    release();
    await expect(section.getByText('You haven’t added any passkeys yet.')).toBeVisible();
    await screenshot('empty');
    for (let i = 0; i < 2; i++) {
      if (i === 0)
        await capturePending(
          '/api/passkey/register/finish',
          'Add a passkey',
          'Adding passkey…',
          'adding',
        );
      else await section.getByRole('button', { name: 'Add a passkey' }).click();
      await expect(section.getByRole('listitem')).toHaveCount(i + 1);
      if (i === 0) {
        await connection.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
        const next = await connection.send('WebAuthn.addVirtualAuthenticator', {
          options: {
            protocol: 'ctap2',
            transport: 'internal',
            hasResidentKey: true,
            hasUserVerification: true,
            isUserVerified: true,
            automaticPresenceSimulation: true,
          },
        });
        authenticatorId = next.authenticatorId;
      }
    }
    await screenshot('list');
    const response = await list(owner.authStore.token);
    expect(response.ok()).toBe(true);
    const saved = summaries.parse(await response.json());
    expect(saved).toHaveLength(2);
    const first = saved[0];
    if (!first) throw new Error('No registered passkey');
    expect((await remove(other.authStore.token, first.id)).status()).toBe(404);
    expect(summaries.parse(await (await list(other.authStore.token)).json())).toEqual([]);
    expect(summaries.parse(await (await list(owner.authStore.token)).json())).toHaveLength(2);
    await page.reload();
    await expect(section.getByRole('listitem')).toHaveCount(2);
    await section
      .getByRole('button', { name: /^Remove Passkey/ })
      .first()
      .click();
    await screenshot('confirm');
    await section.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(section.getByRole('listitem')).toHaveCount(2);
    await section
      .getByRole('button', { name: /^Remove Passkey/ })
      .first()
      .click();
    await page.route('**/api/passkey/remove', (route) =>
      route.fulfill({ status: 503, json: { error: 'Could not remove your passkey' } }),
    );
    await section.getByRole('button', { name: 'Remove passkey', exact: true }).click();
    await expect(section.getByRole('alert')).toHaveText('Could not remove your passkey');
    await screenshot('remove-error');
    await page.unroute('**/api/passkey/remove');
    await capturePending('/api/passkey/remove', 'Remove passkey', 'Removing…', 'removing');
    await expect(section.getByRole('listitem')).toHaveCount(1);
    await screenshot('removed');
    expect((await remove(owner.authStore.token, first.id)).status()).toBe(404);
    const begin = await request.post(`${admin.baseURL}/api/passkey/login/begin`, {
      headers: { Origin: 'http://localhost' },
      data: { email },
    });
    const options = z
      .object({ publicKey: z.object({ allowCredentials: z.array(z.object({ id: z.string() })) }) })
      .parse(await begin.json());
    expect(options.publicKey.allowCredentials.map((item) => item.id)).not.toContain(first.id);
    await page.reload();
    await expect(section.getByRole('listitem')).toHaveCount(1);
    // Listing/removal also work when browser authenticator support is unavailable.
    await page.addInitScript(() => {
      PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = async () => false;
      PublicKeyCredential.isConditionalMediationAvailable = async () => false;
    });
    await page.reload();
    await expect(section.getByRole('listitem')).toHaveCount(1);
    await expect(section.getByRole('button', { name: 'Add a passkey' })).toHaveCount(0);
    await screenshot('unsupported');
    await section.getByRole('button', { name: /^Remove Passkey/ }).click();
    await section.getByRole('button', { name: 'Remove passkey', exact: true }).click();
    await expect(section.getByText('You haven’t added any passkeys yet.')).toBeVisible();
    await screenshot('last-removed');
    expect(summaries.parse(await (await list(owner.authStore.token)).json())).toEqual([]);
    await page.unroute('**/api/passkey/list');
    await page.route('**/api/passkey/list', (route) =>
      route.fulfill({ status: 503, json: { error: 'Could not load your passkeys' } }),
    );
    await page.reload();
    await expect(section.getByRole('alert')).toHaveText('Could not load your passkeys');
    await screenshot('list-error');
    await page.unroute('**/api/passkey/list');
    await section.getByRole('button', { name: 'Retry loading passkeys' }).click();
    await expect(section.getByText('You haven’t added any passkeys yet.')).toBeVisible();
  } finally {
    await connection.detach();
    await admin.collection('users').delete(user.id);
  }
});
