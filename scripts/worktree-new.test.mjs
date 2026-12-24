import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

function fixture(t) {
  const temp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'workspace-new-')));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, 'repo');
  const remote = path.join(temp, 'remote');
  const bin = path.join(temp, 'bin');
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.mkdirSync(bin);
  fs.writeFileSync(path.join(temp, 'package.json'), '{"type":"module"}');
  fs.copyFileSync(
    new URL('./worktree-new.mjs', import.meta.url),
    path.join(root, 'scripts/worktree-new.mjs'),
  );
  const env = {
    ...process.env,
    PATH: `${bin}${path.delimiter}${process.env.PATH}`,
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: os.devNull,
    GIT_AUTHOR_NAME: 'Test',
    GIT_AUTHOR_EMAIL: 'test@example.test',
    GIT_COMMITTER_NAME: 'Test',
    GIT_COMMITTER_EMAIL: 'test@example.test',
  };
  function git(cwd, ...args) {
    const result = spawnSync('git', args, { cwd, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  // The bean stub requires a real worktree and writes a new tracker file there.
  fs.writeFileSync(
    path.join(bin, 'beans'),
    `#!${process.execPath}
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
if (!execFileSync('git', ['branch', '--show-current']).toString().startsWith('bean/')) process.exit(2);
fs.mkdirSync('.beans', {recursive:true});
fs.writeFileSync('.beans/nfw-test.md', 'status: in-progress');
console.log(JSON.stringify({bean:{id:'nfw-test'}}));
`,
    { mode: 0o755 },
  );
  fs.writeFileSync(path.join(bin, 'npm'), `#!${process.execPath}\nprocess.exit(0);\n`, {
    mode: 0o755,
  });
  git(temp, 'init', '--bare', remote);
  git(root, 'init', '-b', 'main');
  fs.writeFileSync(path.join(root, '.gitignore'), '.agents/\n');
  git(root, 'add', '.');
  git(root, 'commit', '-m', 'initial');
  git(root, 'remote', 'add', 'origin', remote);
  git(root, 'push', '-u', 'origin', 'main');
  return {
    root,
    temp,
    git,
    run: () =>
      spawnSync(process.execPath, ['scripts/worktree-new.mjs', '--title', 'New task', 'bug'], {
        cwd: root,
        env,
        encoding: 'utf8',
      }),
  };
}

test('creates workspace before bean, leaving main clean and unchanged', (t) => {
  const f = fixture(t);
  const before = f.git(f.root, 'rev-parse', 'main');
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  const workspace = path.join(f.root, '.agents/worktrees/nfw-test');
  assert.equal(f.git(workspace, 'branch', '--show-current'), 'bean/nfw-test');
  assert.ok(fs.existsSync(path.join(workspace, '.beans/nfw-test.md')));
  assert.ok(!fs.existsSync(path.join(f.root, '.beans')));
  assert.equal(f.git(f.root, 'status', '--porcelain'), '');
  assert.equal(f.git(f.root, 'rev-parse', 'main'), before);
});

test('fetches and fast-forwards behind main before creating workspace', (t) => {
  const f = fixture(t);
  const publisher = path.join(f.temp, 'publisher');
  f.git(f.temp, 'clone', '--branch', 'main', path.join(f.temp, 'remote'), publisher);
  fs.writeFileSync(path.join(publisher, 'latest.txt'), 'remote update');
  f.git(publisher, 'add', '.');
  f.git(publisher, 'commit', '-m', 'remote update');
  f.git(publisher, 'push');
  const result = f.run();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(
    fs.readFileSync(path.join(f.root, '.agents/worktrees/nfw-test/latest.txt'), 'utf8'),
    'remote update',
  );
  assert.equal(f.git(f.root, 'rev-parse', 'main'), f.git(publisher, 'rev-parse', 'main'));
});


for (const diverged of [false, true]) {
  test(`creates workspace from local main when ${diverged ? 'diverged' : 'ahead'}`, (t) => {
    const f = fixture(t);
    f.git(f.root, 'commit', '--allow-empty', '-m', 'local only');
    const localTip = f.git(f.root, 'rev-parse', 'main');
    let remoteTip = f.git(f.root, 'rev-parse', 'origin/main');
    if (diverged) {
      const publisher = path.join(f.temp, 'publisher');
      f.git(f.temp, 'clone', '--branch', 'main', path.join(f.temp, 'remote'), publisher);
      fs.writeFileSync(path.join(publisher, 'remote.txt'), 'remote only');
      f.git(publisher, 'add', '.');
      f.git(publisher, 'commit', '-m', 'remote only');
      f.git(publisher, 'push');
      remoteTip = f.git(publisher, 'rev-parse', 'main');
    }
    const result = f.run();
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /Creating workspace from local main/);
    const workspace = path.join(f.root, '.agents/worktrees/nfw-test');
    assert.equal(f.git(workspace, 'rev-parse', 'HEAD'), localTip);
    assert.equal(f.git(f.root, 'rev-parse', 'main'), localTip);
    assert.equal(f.git(f.root, 'rev-parse', 'origin/main'), remoteTip);
    assert.equal(f.git(path.join(f.temp, 'remote'), 'rev-parse', 'main'), remoteTip);
    assert.ok(fs.existsSync(path.join(workspace, '.beans/nfw-test.md')));
    assert.equal(f.git(f.root, 'status', '--porcelain'), '');
  });
}
