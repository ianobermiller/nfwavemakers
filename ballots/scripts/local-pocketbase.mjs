import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Serves a throwaway PocketBase for the e2e suite so tests never touch the
// production instance. Builds the custom binary from this repo (passkeys +
// JS hooks/migrations). Each run owns its database, hooks links and process.
const ballotsRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = join(ballotsRoot, '..');
const sourceDir = join(repoRoot, 'pocketbase');
const pocketbaseTree = join(ballotsRoot, 'pocketbase');

const port = process.argv.includes('--port')
  ? process.argv[process.argv.indexOf('--port') + 1]
  : (process.env.POCKETBASE_TEST_PORT ?? '8090');
const email = process.env.PB_SUPERUSER_EMAIL ?? 'admin@ballots.test';
const password = process.env.PB_SUPERUSER_PASSWORD ?? 'ballots-local-test';

function binaryPath() {
  if (process.env.POCKETBASE_BIN) return process.env.POCKETBASE_BIN;

  const built = join(sourceDir, 'pocketbase');

  if (!existsSync(join(sourceDir, 'go.mod'))) {
    throw new Error(
      `No PocketBase binary. Set POCKETBASE_BIN, or keep the Go module at ${sourceDir}.`,
    );
  }

  // Always ask Go to build: an existing ignored binary can predate new routes.
  // Go's build cache handles unchanged source and dependencies.
  const build = spawnSync('make', ['build'], { cwd: sourceDir, stdio: 'inherit' });
  if (build.status !== 0) throw new Error(`Building PocketBase in ${sourceDir} failed`);
  return built;
}

const binary = binaryPath();
const testDir = mkdtempSync(join(tmpdir(), 'nfw-pocketbase-'));
const dataDir = join(testDir, 'pb_data');
process.on('exit', () => rmSync(testDir, { recursive: true, force: true }));
mkdirSync(dataDir, { recursive: true });
// Link the source trees beside pb_data so tests exercise the real migration runtime.
for (const directory of ['pb_hooks', 'pb_migrations']) {
  symlinkSync(join(pocketbaseTree, directory), join(testDir, directory), 'dir');
}

const superuser = spawnSync(binary, ['superuser', 'upsert', email, password, `--dir=${dataDir}`], {
  encoding: 'utf8',
});
if (superuser.status !== 0) {
  throw new Error(`Could not create the local superuser: ${superuser.stderr || superuser.stdout}`);
}

const server = spawn(binary, ['serve', `--http=127.0.0.1:${port}`, `--dir=${dataDir}`], {
  cwd: pocketbaseTree,
  stdio: 'inherit',
  env: {
    ...process.env,
    PASSKEY_RP_DOMAINS: process.env.PASSKEY_RP_DOMAINS ?? 'nfwavemakers.com,localhost',
    PASSKEY_RP_NAME: process.env.PASSKEY_RP_NAME ?? 'NF Wavemakers',
  },
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill(signal));
}
server.on('exit', (code) => process.exit(code ?? 0));
server.on('error', (error) => {
  console.error('Could not start the local PocketBase:', error);
  process.exit(1);
});
