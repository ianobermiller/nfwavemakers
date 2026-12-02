import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
} from 'node:fs';
import { join } from 'node:path';

export function inputKey(root: string, paths: string[], settings: unknown): string {
  const hash = createHash('sha256').update(JSON.stringify(settings));
  const files = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...paths],
    { cwd: root },
  )
    .toString()
    .split('\0')
    .filter(Boolean);
  for (const file of [
    ...new Set([...files, '.env', '.env.local', '.env.test', '.env.test.local']),
  ].sort()) {
    hash.update(file).update('\0');
    hash.update(existsSync(join(root, file)) ? readFileSync(join(root, file)) : '<missing>');
    hash.update('\0');
  }
  return hash.digest('hex');
}

export function restoreCache(cache: string, destination: string): boolean {
  if (process.env['E2E_CACHE'] === '0' || !existsSync(cache)) return false;
  cpSync(cache, destination, { recursive: true });
  return true;
}

export function publishCache(cache: string, source: string): void {
  if (process.env['E2E_CACHE'] === '0' || existsSync(cache)) return;
  const parent = join(cache, '..');
  mkdirSync(parent, { recursive: true });
  const staging = mkdtempSync(join(parent, '.pending-'));
  try {
    cpSync(source, staging, { recursive: true });
    try {
      renameSync(staging, cache);
    } catch (error) {
      if (
        !(error instanceof Error) ||
        !('code' in error) ||
        !['EEXIST', 'ENOTEMPTY'].includes(String(error.code))
      )
        throw error;
    }
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}
