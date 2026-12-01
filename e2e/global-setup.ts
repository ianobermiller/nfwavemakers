import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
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

export default async function globalSetup(): Promise<void> {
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
