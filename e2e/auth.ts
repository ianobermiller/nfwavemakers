import type { Page } from '@playwright/test';
import PocketBase from 'pocketbase';

export async function openAs(page: Page, email: string, path = '/dashboard'): Promise<void> {
  const auth = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await auth.collection('users').authWithPassword(email, process.env['E2E_PASSWORD'] ?? '');
  await page.context().setStorageState({
    cookies: [],
    origins: [
      {
        origin: new URL(process.env['APP_TEST_URL'] ?? auth.baseURL).origin,
        localStorage: [
          {
            name: 'pocketbase_auth',
            value: JSON.stringify({ token: auth.authStore.token, record: auth.authStore.record }),
          },
        ],
      },
    ],
  });
  await page.goto(path);
  // A second navigation must not interrupt startup auth/profile hydration.
  await page.getByRole('button', { name: 'Menu', exact: true }).waitFor();
}
