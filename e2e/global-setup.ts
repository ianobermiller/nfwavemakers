import type { FullConfig } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  readFileSync,
  existsSync,
  rmSync,
  statSync,
  mkdtempSync,
  writeFileSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { tmpdir } from 'node:os';
import { prepareTemplate, startPocketBase } from './pocketbase';
import PocketBase from 'pocketbase';
import { inputKey, publishCache, restoreCache } from './cache';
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

async function seedDatabase() {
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
  return parsed.data;
}

export default async function globalSetup(config: FullConfig) {
  const started = performance.now();
  const runDirectory = mkdtempSync(join(tmpdir(), 'nfw-e2e-run-'));
  const buildDirectory = join(runDirectory, 'build');
  const appDirectory = join(buildDirectory, 'app');
  let template: string | undefined;
  try {
    const settings = {
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      go: spawnSync('go', ['env', 'GOVERSION', 'GOOS', 'GOARCH', 'GOFLAGS'], { encoding: 'utf8' })
        .stdout,
      env: Object.fromEntries(
        Object.entries(process.env)
          .filter(
            ([key]) =>
              key.startsWith('VITE_') ||
              key.startsWith('GO') ||
              [
                'NODE_ENV',
                'PB_SUPERUSER_EMAIL',
                'PB_SUPERUSER_PASSWORD',
                'TEST_ACCOUNT_PASSWORD',
              ].includes(key),
          )
          .sort(([a], [b]) => a.localeCompare(b)),
      ),
    };
    const buildKey = inputKey(
      root,
      [
        'src',
        'ballots',
        'images',
        'public',
        'pocketbase',
        'scripts',
        'index.html',
        'vite.config.ts',
        'package.json',
        'package-lock.json',
        'e2e/global-setup.ts',
        'e2e/cache.ts',
      ],
      settings,
    );
    const buildCache = join(root, '.cache/e2e/build', buildKey);
    const buildHit = restoreCache(buildCache, buildDirectory);
    if (!buildHit) {
      mkdirSync(buildDirectory, { recursive: true });
      for (const [command, args, cwd, env] of [
        [
          'go',
          ['build', '-o', join(buildDirectory, 'pocketbase'), '.'],
          join(root, 'pocketbase'),
          { ...process.env, CGO_ENABLED: '0' },
        ],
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
      publishCache(buildCache, buildDirectory);
    }
    process.env['E2E_BINARY'] = join(buildDirectory, 'pocketbase');
    const built = performance.now();
    const seedKey = inputKey(
      root,
      [
        'pocketbase',
        'ballots/pocketbase',
        'ballots/scripts',
        'ballots/content',
        'package.json',
        'package-lock.json',
        'e2e/global-setup.ts',
        'e2e/pocketbase.ts',
        'e2e/cache.ts',
      ],
      settings,
    );
    const seedCache = join(root, '.cache/e2e/seed', seedKey);
    const seedDirectory = join(runDirectory, 'seed');
    const seedHit = restoreCache(seedCache, seedDirectory);
    let seeded: z.infer<typeof seedResultSchema>;
    if (seedHit) {
      seeded = seedResultSchema.parse(
        JSON.parse(readFileSync(join(seedDirectory, 'accounts.json'), 'utf8')),
      );
      template = prepareTemplate(appDirectory, seedDirectory);
    } else {
      template = prepareTemplate(appDirectory);
      const server = await startPocketBase(template);
      try {
        process.env['POCKETBASE_TEST_URL'] = server.url;
        process.env['APP_TEST_URL'] = `${server.url}/`;
        seeded = await seedDatabase();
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
      // Publish only a gracefully closed database. Hooks contain this run's app path.
      mkdirSync(seedDirectory, { recursive: true });
      cpSync(join(template, 'pb_data'), join(seedDirectory, 'pb_data'), { recursive: true });
      writeFileSync(join(seedDirectory, 'accounts.json'), JSON.stringify(seeded));
      publishCache(seedCache, seedDirectory);
    }
    process.env['E2E_ADMIN_EMAIL'] = seeded.adminEmail;
    process.env['E2E_JUDGE_EMAIL'] = seeded.judgeEmail;
    process.env['E2E_STUDENT_EMAIL'] = seeded.studentEmail;
    process.env['E2E_STUDENT_NAME'] = 'Alice Student';
    process.env['E2E_DEBATE_ID'] = seeded.debateId;
    process.env['E2E_BALLOT_ID'] = seeded.ballotId;
    process.env['E2E_PASSWORD'] = process.env['TEST_ACCOUNT_PASSWORD'] ?? 'test-password';
    const databaseTemplate = template;
    process.env['E2E_DATABASE_TEMPLATE'] = databaseTemplate;
    process.env['E2E_APP_DIR'] = appDirectory;
    config.metadata['e2eSetup'] = {
      buildMs: built - started,
      templateMs: performance.now() - built,
      buildCacheHit: buildHit,
      seedCacheHit: seedHit,
      databaseFileBytes: statSync(join(databaseTemplate, 'pb_data/data.db')).size,
    };
    return () => {
      rmSync(databaseTemplate, { recursive: true, force: true });
      rmSync(runDirectory, { recursive: true, force: true });
    };
  } catch (error) {
    if (template) rmSync(template, { recursive: true, force: true });
    rmSync(runDirectory, { recursive: true, force: true });
    throw error;
  }
}
