import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { inputKey, publishCache, restoreCache } from '../e2e/cache.ts';

await test('cache keys follow source additions, edits, deletions, env files and settings', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'nfw-cache-key-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  execFileSync('git', ['init', '--quiet', root]);
  mkdirSync(join(root, 'src'));
  writeFileSync(join(root, '.gitignore'), '.env.local\n');
  writeFileSync(join(root, 'src/app.ts'), 'original');
  execFileSync('git', ['add', '.'], { cwd: root });
  const key = (settings = 'v1') => inputKey(root, ['src'], settings);
  const original = key();
  assert.equal(key(), original);
  writeFileSync(join(root, 'src/app.ts'), 'edited');
  assert.notEqual(key(), original);
  writeFileSync(join(root, 'src/app.ts'), 'original');
  assert.equal(key(), original);
  writeFileSync(join(root, 'src/new.ts'), 'new');
  assert.notEqual(key(), original);
  rmSync(join(root, 'src/new.ts'));
  rmSync(join(root, 'src/app.ts'));
  assert.notEqual(key(), original);
  writeFileSync(join(root, 'src/app.ts'), 'original');
  writeFileSync(join(root, '.env.local'), 'VITE_FEATURE=1');
  assert.notEqual(key(), original);
  rmSync(join(root, '.env.local'));
  assert.notEqual(key('v2'), original);
  assert.equal(key(), original);
});

await test('restored databases and builds are private copies; publishing never replaces a complete entry', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'nfw-cache-copy-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, 'source');
  const cache = join(root, 'cache/entry');
  mkdirSync(source);
  writeFileSync(join(source, 'data.db'), 'closed database');
  assert.equal(restoreCache(cache, join(root, 'missing')), false);
  publishCache(cache, source);
  assert.equal(restoreCache(cache, join(root, 'first')), true);
  writeFileSync(join(root, 'first/data.db'), 'test mutation');
  writeFileSync(join(source, 'data.db'), 'different input');
  publishCache(cache, source);
  assert.equal(restoreCache(cache, join(root, 'second')), true);
  assert.equal(readFileSync(join(root, 'second/data.db'), 'utf8'), 'closed database');
});

await test('concurrent cache publishers leave one complete, restorable entry', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'nfw-cache-publish-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, 'source');
  mkdirSync(source);
  writeFileSync(join(source, 'data.db'), 'closed database');
  cpSync(new URL('../e2e/cache.ts', import.meta.url), join(root, 'cache.ts'));
  const { spawn } = await import('node:child_process');
  const code = `import {publishCache} from './cache.ts'; publishCache('entry', 'source');`;
  await Promise.all(
    Array.from(
      { length: 4 },
      () =>
        new Promise((resolve, reject) => {
          const child = spawn(
            process.execPath,
            ['--experimental-strip-types', '--input-type=module', '-e', code],
            { cwd: root, stdio: 'pipe' },
          );
          child.once('error', reject);
          child.once('exit', (status) =>
            status === 0 ? resolve() : reject(new Error(`Publisher exited ${status}`)),
          );
        }),
    ),
  );
  assert.equal(restoreCache(join(root, 'entry'), join(root, 'restored')), true);
  assert.equal(readFileSync(join(root, 'restored/data.db'), 'utf8'), 'closed database');
});

await test('E2E_CACHE=0 bypasses reads and writes', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'nfw-cache-bypass-'));
  const previous = process.env['E2E_CACHE'];
  t.after(() => {
    if (previous === undefined) delete process.env['E2E_CACHE'];
    else process.env['E2E_CACHE'] = previous;
    rmSync(root, { recursive: true, force: true });
  });
  process.env['E2E_CACHE'] = '0';
  mkdirSync(join(root, 'source'));
  publishCache(join(root, 'entry'), join(root, 'source'));
  assert.equal(existsSync(join(root, 'entry')), false);
  assert.equal(restoreCache(join(root, 'source'), join(root, 'destination')), false);
});
