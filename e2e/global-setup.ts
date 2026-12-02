import type { FullConfig } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync, rmSync, statSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { tmpdir } from 'node:os';
import { prepareTemplate, startPocketBase } from './pocketbase';
import PocketBase from 'pocketbase';
// @ts-expect-error -- plain script shared with the command line, no types
import { applyCollections } from '../ballots/scripts/apply-collections.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const seedResultSchema = z.object({
  ballotId: z.string(),
  debateId: z.string(),
  adminEmail: z.string(),
  judgeEmail: z.string(),
  studentEmail: z.string(),
});

function parseEnv(file: string): Record<string, string> {
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, 'utf8')
      .split('\n')
      .filter((l) => l.trim() && !l.startsWith('#'))
      .map((l) => {
        const eq = l.indexOf('=');
        return [l.slice(0, eq).trim(), l.slice(eq + 1).trim()];
      }),
  );
}

async function seedDatabase(): Promise<void> {
  const env = { ...parseEnv(join(root, '.env')), ...parseEnv(join(root, '.env.local')) };
  // The config points this at the throwaway instance it just started.
  const pocketbaseUrl =
    process.env['POCKETBASE_TEST_URL'] ?? env['POCKETBASE_TEST_URL'] ?? env['VITE_POCKETBASE_URL'];
  if (!pocketbaseUrl) {
    throw new Error('Set POCKETBASE_TEST_URL to a PocketBase test instance');
  }

  const superuserEmail = process.env['PB_SUPERUSER_EMAIL'] ?? env['POCKETBASE_ADMIN_EMAIL'];
  const superuserPassword =
    process.env['PB_SUPERUSER_PASSWORD'] ?? env['POCKETBASE_ADMIN_PASSWORD'];
  if (!superuserEmail || !superuserPassword) {
    throw new Error('Set PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD for the test instance');
  }

  await applyCollections({
    url: pocketbaseUrl,
    email: superuserEmail,
    password: superuserPassword,
  });

  const admin = new PocketBase(pocketbaseUrl);
  await admin.collection('_superusers').authWithPassword(superuserEmail, superuserPassword);
  // This database is discarded after the run. Keep real password auth while
  // avoiding production-strength bcrypt work for hundreds of fixture users.
  const users = await admin.collections.getOne('users');
  await admin.collections.update(users.id, {
    fields: users.fields.map((field) =>
      field.type === 'password' ? { ...field, cost: 4 } : field,
    ),
  });
  await admin.settings.update({
    meta: { appURL: process.env['APP_TEST_URL'] },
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

  const password = process.env['TEST_ACCOUNT_PASSWORD'] ?? 'test-password';
  const seedEnv = { ...process.env, TEST_ACCOUNT_PASSWORD: password };
  const seed = spawnSync(
    'node',
    [
      '--env-file-if-exists=.env',
      '--env-file-if-exists=.env.local',
      'ballots/scripts/seed-test-accounts.mjs',
    ],
    {
      cwd: root,
      encoding: 'utf8',
      env: seedEnv,
    },
  );
  if (seed.status !== 0) {
    console.error(seed.stdout);
    console.error(seed.stderr);
    throw new Error('e2e seed failed');
  }

  const lessons = spawnSync(
    'node',
    [
      '--env-file-if-exists=.env',
      '--env-file-if-exists=.env.local',
      'ballots/scripts/seed-lessons.mjs',
    ],
    {
      cwd: root,
      encoding: 'utf8',
      env: seedEnv,
    },
  );
  if (lessons.status !== 0) {
    console.error(lessons.stdout);
    console.error(lessons.stderr);
    throw new Error('e2e lesson seed failed');
  }

  const jsonStart = seed.stdout.lastIndexOf('{');
  const raw: unknown = JSON.parse(seed.stdout.slice(jsonStart));
  const parsed = seedResultSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error('e2e seed returned invalid JSON');
  }
  const seeded = parsed.data;

  process.env['VITE_POCKETBASE_URL'] = pocketbaseUrl;
  process.env['E2E_ADMIN_EMAIL'] = seeded.adminEmail;
  process.env['E2E_JUDGE_EMAIL'] = seeded.judgeEmail;
  process.env['E2E_STUDENT_EMAIL'] = seeded.studentEmail;
  process.env['E2E_STUDENT_NAME'] = 'Alice Student';
  process.env['E2E_DEBATE_ID'] = seeded.debateId;
  process.env['E2E_BALLOT_ID'] = seeded.ballotId;
  process.env['E2E_PASSWORD'] = password;
}

export default async function globalSetup(config: FullConfig) {
  const started = performance.now();
  const appDirectory = mkdtempSync(join(tmpdir(), 'nfw-e2e-app-'));
  let template: string | undefined;
  try {
    for (const [command, args, cwd, env] of [
      ['make', ['build'], join(root, 'pocketbase'), process.env],
      [
        'node',
        ['node_modules/vite/bin/vite.js', 'build', '--mode', 'test', '--outDir', appDirectory],
        root,
        { ...process.env, VITE_POCKETBASE_URL: '/' },
      ],
    ] satisfies [string, string[], string, NodeJS.ProcessEnv][]) {
      const result = spawnSync(command, args, { cwd, env, encoding: 'utf8' });
      if (result.status !== 0)
        throw new Error(`${command} failed: ${result.stdout}\n${result.stderr}`);
    }
    const built = performance.now();
    template = prepareTemplate(appDirectory);
    const server = await startPocketBase(template);
    try {
      process.env['POCKETBASE_TEST_URL'] = server.url;
      process.env['APP_TEST_URL'] = `${server.url}/`;
      await seedDatabase();
      const admin = new PocketBase(server.url);
      await admin
        .collection('_superusers')
        .authWithPassword(
          process.env['PB_SUPERUSER_EMAIL'] ?? '',
          process.env['PB_SUPERUSER_PASSWORD'] ?? '',
        );
      const superusers = await admin.collections.getOne('_superusers');
      await admin.collections.update(superusers.id, {
        fields: superusers.fields.map((field) =>
          field.type === 'password' ? { ...field, cost: 4 } : field,
        ),
      });
      const account = admin.authStore.record;
      if (!account) throw new Error('Missing test superuser');
      await admin.collection('_superusers').update(account.id, {
        password: process.env['PB_SUPERUSER_PASSWORD'],
        passwordConfirm: process.env['PB_SUPERUSER_PASSWORD'],
      });
    } finally {
      await server.stop();
    }
    // Copy only after graceful shutdown has checkpointed SQLite's WAL files.
    const databaseTemplate = template;
    process.env['E2E_DATABASE_TEMPLATE'] = databaseTemplate;
    process.env['E2E_APP_DIR'] = appDirectory;
    config.metadata['e2eSetup'] = {
      buildMs: built - started,
      templateMs: performance.now() - built,
      databaseFileBytes: statSync(join(databaseTemplate, 'pb_data/data.db')).size,
    };
    return () => {
      rmSync(databaseTemplate, { recursive: true, force: true });
      rmSync(appDirectory, { recursive: true, force: true });
    };
  } catch (error) {
    if (template) rmSync(template, { recursive: true, force: true });
    rmSync(appDirectory, { recursive: true, force: true });
    throw error;
  }
}
