import { readFileSync, rmSync } from 'node:fs';
import { test as base, expect as baseExpect } from '@playwright/test';
import PocketBase from 'pocketbase';
import { join } from 'node:path';
import { cloneTemplate, startPocketBase } from './pocketbase';

export {
  expect,
  type Page,
  type Request,
  type APIRequestContext,
  type CDPSession,
} from '@playwright/test';

export const test = base.extend<{ databaseURL: string }>({
  databaseURL: [
    // eslint-disable-next-line no-empty-pattern -- Playwright requires fixture dependency destructuring.
    async ({}, provide, info) => {
      const started = performance.now();
      const template = process.env['E2E_DATABASE_TEMPLATE'];
      if (!template) throw new Error('Missing database template; run the suite with global setup');
      const directory = cloneTemplate(template);
      const cloned = performance.now();
      try {
        const server = await startPocketBase(directory);
        const healthy = performance.now();
        try {
          process.env['POCKETBASE_TEST_URL'] = server.url;
          process.env['APP_TEST_URL'] = `${server.url}/`;
          const admin = new PocketBase(server.url);
          await admin
            .collection('_superusers')
            .authWithPassword(
              process.env['PB_SUPERUSER_EMAIL'] ?? '',
              process.env['PB_SUPERUSER_PASSWORD'] ?? '',
            );
          await admin.settings.update({
            meta: { appURL: `${server.url}/` },
            smtp: {
              enabled: true,
              host: '127.0.0.1',
              port: Number(process.env['SMTP_TEST_PORT']),
              tls: false,
              username: '',
              password: '',
              authMethod: 'PLAIN',
            },
          });
          info.annotations.push({
            type: 'database-setup',
            description: JSON.stringify({
              cloneMs: cloned - started,
              startMs: healthy - cloned,
              settingsMs: performance.now() - healthy,
            }),
          });
          await provide(`${server.url}/`);
        } finally {
          if (info.status !== info.expectedStatus) {
            await info.attach('pocketbase.log', {
              body: readFileSync(join(directory, 'server.log')),
              contentType: 'text/plain',
            });
          }
          await server.stop();
        }
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    },
    { auto: true },
  ],
  baseURL: async ({ databaseURL }, provide) => {
    await provide(databaseURL);
  },
});

export function poll<T>(
  actual: () => T | Promise<T>,
  options?: Parameters<typeof baseExpect.poll>[1],
) {
  const settings = typeof options === 'string' ? { message: options } : options;
  return baseExpect.poll(actual, { intervals: [10, 25, 50, 100], ...settings });
}
