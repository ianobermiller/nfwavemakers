import { execFileSync } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { defineConfig, devices } from '@playwright/test';

function availablePort(): string {
  return execFileSync('node', [
    '-e',
    "const s=require('net').createServer();s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})",
  ])
    .toString()
    .trim();
}

const smtpPort = (process.env['SMTP_TEST_PORT'] ??= availablePort());
const mailPort = (process.env['MAIL_TEST_PORT'] ??= availablePort());
process.env['MAIL_TEST_URL'] = `http://127.0.0.1:${mailPort}`;
process.env['PLAYWRIGHT_PREVIEW'] = '1';
process.env['PB_SUPERUSER_EMAIL'] ??= 'admin@ballots.test';
process.env['PB_SUPERUSER_PASSWORD'] ??= 'ballots-local-test';

const isolation = 'strict';

export default defineConfig({
  metadata: { e2eIsolation: isolation },
  testDir: './e2e',
  testIgnore: '**/style-parity.spec.ts',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: true,
  workers: Math.min(16, availableParallelism()),
  workersPerProcess: 8,
  forbidOnly: true,
  failOnFlakyTests: true,
  retries: 1,
  timeout: 45_000,
  expect: { timeout: 15_000 },
  use: {
    colorScheme: 'dark',
    isolation,
    instantAnimations: true,
    launchOptions: {
      args: ['--no-default-browser-check', '--no-first-run'],
      ignoreDefaultArgs: ['--make-default-browser'],
    },
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'mobile',
      workers: 8,
      grep: /@mobile/,
      grepInvert: /@integration/,
      use: { ...devices['Pixel 7'] },
    },
    { name: 'chromium', grepInvert: /@integration/, use: { ...devices['Desktop Chrome'] } },
    { name: 'integration', grep: /@integration/ },
  ],
  webServer: {
    command: 'node ballots/scripts/test-mail-server.mjs',
    env: { SMTP_TEST_PORT: smtpPort, MAIL_TEST_PORT: mailPort },
    url: `http://127.0.0.1:${mailPort}`,
    reuseExistingServer: false,
  },
});
