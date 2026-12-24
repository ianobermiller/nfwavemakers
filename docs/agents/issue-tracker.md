# Issue tracker: Beans

Issues for this repo live as markdown files in `.beans/` at the repo root. Use the `beans` CLI for all operations. Run `beans prime` at the start of each session for agent instructions.

The ballots app keeps a separate tracker in `ballots/.beans/`. From the repo root, `beans` uses this file's tracker. Inside `ballots/`, the CLI finds the ballots tracker. Do not mix them.

## Conventions

- **Create an issue**: from main, `npm run worktree:new -- --title "Title" task "Description..."` creates the workspace first and its bean inside it. Use `beans create` only inside an existing workspace.
- **List issues**: `beans list --json` (add `--ready` for unblocked work)
- **View an issue**: `beans show --json <id>`
- **Update status**: `beans update --json <id> -s in-progress`
- **Complete**: `beans update --json <id> -s completed`
- **Archive**: `beans archive` (completed/scrapped beans, when requested)

Create the workspace before creating a new bean: run `npm run worktree:new -- --title "Title" <type> "Description"`. The script fetches remote refs, fast-forwards main when it is only behind origin/main, uses local main with a notice when it is ahead or diverged, creates a worktree, creates an in-progress bean inside it, then renames the worktree and branch to the bean ID. Commit the bean in its own commit inside the workspace before writing code. Never create or commit a new bean on main. Existing committed beans still use `npm run worktree:new -- <bean-id>`.

After creating or reopening a workspace, change your working directory to the absolute workspace path printed by the script, or attach your agent session to that directory using your environment's supported mechanism. Do this before continuing any work, including committing the new bean. Workspace creation does not switch your working directory or attach your session automatically.

Use `beans help` for full options. Prefer `--json` for machine-readable output.

## When a skill says "publish to the issue tracker"

Use the workspace-first command above, then commit the new bean inside its workspace.

## When a skill says "fetch the relevant ticket"

Run `beans show --json <id>`.
