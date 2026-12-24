#!/usr/bin/env node
/** Create a workspace, then its bean, or start an existing committed bean. */
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const creating = args[0] === '--title';
const title = args[1];
const type = args[2] ?? 'task';
const description = args[3] ?? title;
let bean = creating ? `new-${randomUUID()}` : args[0];
if (
  !bean ||
  !/^[a-z0-9][a-z0-9-]*$/.test(bean) ||
  (creating &&
    (!title || !['bug', 'task', 'feature', 'epic', 'milestone'].includes(type) || args.length > 4))
) {
  console.error(
    'usage: npm run worktree:new -- --title "Title" [type] [description]\n       npm run worktree:new -- <existing-bean-id>',
  );
  process.exit(1);
}

function run(command, args, cwd = root, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
  });
  if (result.status !== 0) {
    if (capture) console.error(result.stderr || result.stdout || result.error?.message);
    process.exit(result.status ?? 1);
  }
  return result.stdout?.trim();
}

function printWorkspaceInstructions(worktreeDir) {
  const quotedDir = "'" + worktreeDir.replaceAll("'", "'\\''") + "'";
  console.log(
    `\nBefore continuing, change your working directory to this workspace, or attach your agent session to it:\n\n  ${worktreeDir}\n\n  cd ${quotedDir}\n\nRun all subsequent work inside this workspace. Creating a workspace does not change your working directory or attach your session automatically.\n`,
  );
}

// Fetch before branching. Fast-forward when possible; preserve local main history.
run('git', ['fetch', 'origin']);
const [ahead, behind] = run(
  'git',
  ['rev-list', '--left-right', '--count', 'main...origin/main'],
  root,
  true,
)
  .split(/\s+/)
  .map(Number);
if (ahead > 0) {
  console.warn(
    `Local main is ${ahead} commit(s) ahead and ${behind} behind origin/main. Creating workspace from local main; remote history is unchanged.`,
  );
}
if (ahead === 0 && behind > 0) {
  const current = run('git', ['branch', '--show-current'], root, true);
  if (current !== 'main' || run('git', ['status', '--porcelain'], root, true)) {
    console.error('Cannot safely fast-forward main: run from a clean main checkout.');
    process.exit(1);
  }
  run('git', ['merge', '--ff-only', 'origin/main']);
}

if (!creating) {
  const info = JSON.parse(run('beans', ['show', '--json', bean], root, true));
  const beanPath = info.bean?.path ?? info.path;
  if (!beanPath) throw new Error('Bean has no path');
  run('git', ['cat-file', '-e', `main:.beans/${beanPath}`]);
}
run('git', ['worktree', 'prune']);
let worktreeDir = path.join(root, '.agents', 'worktrees', bean);
if (fs.existsSync(worktreeDir)) {
  console.log(`Workspace already exists: ${worktreeDir}`);
  printWorkspaceInstructions(worktreeDir);
  process.exit(0);
}
fs.mkdirSync(path.dirname(worktreeDir), { recursive: true });
const branch = `bean/${bean}`;
const branchExists =
  spawnSync('git', ['rev-parse', '--verify', '--quiet', branch], { cwd: root }).status === 0;
run(
  'git',
  branchExists
    ? ['worktree', 'add', worktreeDir, branch]
    : ['worktree', 'add', worktreeDir, '-b', branch, 'main'],
);

if (creating) {
  // Keep all new tracker files off main, even before the first bean commit.
  console.log(`Creating bean inside ${worktreeDir}. This workspace is preserved if setup fails.`);
  const created = JSON.parse(
    run(
      'beans',
      ['create', '--json', title, '-t', type, '-d', description, '-s', 'in-progress'],
      worktreeDir,
      true,
    ),
  );
  bean = created.bean.id;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(bean)) throw new Error('Invalid created bean ID');
  run('git', ['branch', '-m', `bean/${bean}`], worktreeDir);
  const destination = path.join(root, '.agents', 'worktrees', bean);
  run('git', ['worktree', 'move', worktreeDir, destination]);
  worktreeDir = destination;
} else {
  run('beans', ['update', bean, '-s', 'in-progress'], worktreeDir);
}
console.log(`Installing dependencies in ${worktreeDir}…`);
run('npm', ['ci'], worktreeDir);
printWorkspaceInstructions(worktreeDir);
console.log(
  `${creating ? 'Commit the new bean here in its own commit before writing code.\n' : ''}Include ${bean} in commit messages. Verify with npm run build, npm run check, npm run test:unit, and npm run test:e2e. Serve this workspace with npx vite --port 0.\n`,
);
