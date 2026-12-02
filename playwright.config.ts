import { execFileSync } from 'node:child_process';
import { defineConfig, devices } from '@playwright/test';

// Ask the OS for an unused port so a dev server left running elsewhere, here or
// in another project, cannot collide with the test server.
function availablePort(): string {
  return execFileSync('node', [
    '-e',
    "const s=require('net').createServer();s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})",
  ])
    .toString()
    .trim();
}

// Cached in the environment because workers re-evaluate this file and must
// agree with the servers the runner already started.
const port = (process.env['PLAYWRIGHT_PORT'] ??= availablePort());
const baseURL = `http://localhost:${port}/`;

// Tests run against a throwaway PocketBase, never the production instance.
const pocketbasePort = (process.env['POCKETBASE_TEST_PORT'] ??= availablePort());
const pocketbaseURL = `http://127.0.0.1:${pocketbasePort}`;
const smtpPort = (process.env['SMTP_TEST_PORT'] ??= availablePort());
const mailPort = (process.env['MAIL_TEST_PORT'] ??= availablePort());
process.env['MAIL_TEST_URL'] = `http://127.0.0.1:${mailPort}`;
process.env['APP_TEST_URL'] = baseURL;
const superuser = {
  PB_SUPERUSER_EMAIL: process.env['PB_SUPERUSER_EMAIL'] ?? 'admin@ballots.test',
  PB_SUPERUSER_PASSWORD: process.env['PB_SUPERUSER_PASSWORD'] ?? 'ballots-local-test',
};

// Global setup reads these from the environment it shares with this file.
process.env['POCKETBASE_TEST_URL'] = pocketbaseURL;
Object.assign(process.env, superuser);

export default defineConfig({
  testDir: './e2e',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: true,
  workers: 8,
  retries: 1,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL,
    colorScheme: 'dark',
    launchOptions: {
      args: ['--no-default-browser-check', '--no-first-run'],
      ignoreDefaultArgs: ['--make-default-browser'],
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: [
        '**/admin-refresh.spec.ts',
        '**/admin-ballots.spec.ts',
        '**/admin-debates.spec.ts',
      ],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile',
      testIgnore: [
        '**/admin-refresh.spec.ts',
        '**/admin-ballots.spec.ts',
        '**/admin-debates.spec.ts',
      ],
      // Installed Chrome can activate macOS system UI; keep mobile tests in the headless shell.
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'admin-summaries-chromium',
      testMatch: ['**/admin-ballots.spec.ts', '**/admin-debates.spec.ts'],
      // These assertions count and sort all records in the shared test database.
      // Keep bulk fixtures out of other tests rather than racing their live queries.
      dependencies: ['chromium', 'mobile'],
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'admin-summaries-mobile',
      testMatch: ['**/admin-ballots.spec.ts', '**/admin-debates.spec.ts'],
      dependencies: ['admin-summaries-chromium'],
      workers: 1,
      // Installed Chrome can activate macOS system UI; keep mobile tests in the headless shell.
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'admin-refresh',
      testMatch: '**/admin-refresh.spec.ts',
      dependencies: ['admin-summaries-mobile'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node ballots/scripts/test-mail-server.mjs',
      env: { SMTP_TEST_PORT: smtpPort, MAIL_TEST_PORT: mailPort },
      url: `http://127.0.0.1:${mailPort}`,
      reuseExistingServer: false,
    },
    {
      command: `node ballots/scripts/local-pocketbase.mjs --port ${pocketbasePort}`,
      env: { ...superuser },
      url: `${pocketbaseURL}/api/health`,
      reuseExistingServer: false,
    },
    {
      command:
        process.env['PLAYWRIGHT_PREVIEW'] === '1'
          ? `vite build --mode test && vite preview --port ${port}`
          : `vite --port ${port}`,
      env: { VITE_POCKETBASE_URL: pocketbaseURL },
      url: baseURL,
      reuseExistingServer: false,
    },
  ],
});
