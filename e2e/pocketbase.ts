import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import {
  closeSync,
  cpSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function binary(): string {
  return process.env['E2E_BINARY'] ?? join(root, 'pocketbase/pocketbase');
}

export function prepareTemplate(appDirectory: string, seededDirectory?: string): string {
  const directory = mkdtempSync(join(tmpdir(), 'nfw-e2e-template-'));
  mkdirSync(join(directory, 'pb_hooks'));
  for (const file of readdirSync(join(root, 'ballots/pocketbase/pb_hooks'))) {
    symlinkSync(join(root, 'ballots/pocketbase/pb_hooks', file), join(directory, 'pb_hooks', file));
  }
  symlinkSync(join(root, 'ballots/pocketbase/pb_migrations'), join(directory, 'pb_migrations'));
  // Tests invoke real notification jobs explicitly; wall-clock cron ticks must not race them.
  // Only this temporary hooks directory serves the app. Production hooks are untouched.
  writeFileSync(
    join(directory, 'pb_hooks/e2e-static.pb.js'),
    `$app.onServe().bindFunc((e) => { e.next(); e.app.cron().stop(); });
routerAdd("POST", "/api/e2e/flush-notifications", (e) => {
  const notifications = require(\`\${__hooks}/ballot_notifications.js\`);
  const at = e.requestInfo().query["at"];
  const now = at ? Date.parse(at) : Date.now();
  notifications.deliver(e.app, at ? now : undefined);
  return e.json(200, { nextDigest: notifications.nextDigest(now) });
}, $apis.requireSuperuserAuth());
routerAdd("GET", "/{path...}", $apis.static(${JSON.stringify(appDirectory)}, true));`,
  );
  if (seededDirectory) {
    cpSync(join(seededDirectory, 'pb_data'), join(directory, 'pb_data'), { recursive: true });
    return directory;
  }
  const result = spawnSync(
    binary(),
    [
      'superuser',
      'upsert',
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
      `--dir=${join(directory, 'pb_data')}`,
    ],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    rmSync(directory, { recursive: true, force: true });
    throw new Error(`Creating test superuser failed: ${result.stderr}`);
  }
  return directory;
}

export function cloneTemplate(template: string): string {
  const directory = mkdtempSync(join(tmpdir(), 'nfw-e2e-test-'));
  cpSync(template, directory, { recursive: true });
  return directory;
}

export async function startPocketBase(directory: string) {
  const reservation = createServer();
  reservation.listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const address = reservation.address();
  if (!address || typeof address === 'string') throw new Error('Missing test server port');
  const url = `http://localhost:${address.port}`;
  await new Promise<void>((resolve, reject) =>
    reservation.close((error) => (error ? reject(error) : resolve())),
  );
  const logPath = join(directory, 'server.log');
  const log = openSync(logPath, 'w');
  const child = spawn(
    binary(),
    ['serve', `--http=127.0.0.1:${address.port}`, `--dir=${join(directory, 'pb_data')}`],
    {
      cwd: directory,
      env: { ...process.env, PASSKEY_RP_DOMAINS: 'localhost', PASSKEY_RP_NAME: 'NF Wavemakers' },
      stdio: ['ignore', log, log],
    },
  );
  closeSync(log);
  const exited = once(child, 'exit');
  const kill = () => {
    child.kill('SIGKILL');
  };
  process.once('exit', kill);
  async function stop() {
    child.kill('SIGTERM');
    const timer = setTimeout(kill, 5_000);
    timer.unref();
    try {
      await exited;
    } finally {
      clearTimeout(timer);
      process.removeListener('exit', kill);
    }
  }
  try {
    const deadline = Date.now() + 15_000;
    let healthError: unknown;
    while (Date.now() < deadline && child.exitCode === null) {
      try {
        if (
          (
            await fetch(`http://127.0.0.1:${address.port}/api/health`, {
              signal: AbortSignal.timeout(500),
            })
          ).ok
        )
          return { url, stop };
      } catch (error) {
        healthError = error;
      }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`PocketBase did not become healthy:\n${readFileSync(logPath, 'utf8')}`, {
      cause: healthError,
    });
  } catch (error) {
    await stop();
    throw error;
  }
}
