# nfwavemakers agent instructions

**IMPORTANT**: Before you do anything else, run `beans prime` and heed its output.

## Project

nfwavemakers is one React app. Club pages live in `src/`. Ballot screens, data, and hooks live in `ballots/`, next to the PocketBase migrations and hooks. The custom PocketBase binary and VM deploy live in `pocketbase/`. `npm run build` writes `_site/`.

## Work tracking

- **Always use beans instead of TodoWrite** for task tracking in this repo.
- Before starting work, check for an existing bean (`beans list --json --ready`, then `beans show --json <id>`). If none covers the task, create the workspace first with `npm run worktree:new -- --title "Title" <type> "Description"`; it creates the bean inside that workspace before any code is written.
- Mark beans `in-progress` while working; `completed` when done with a `## Summary of Changes` section.
- Include bean IDs in commit messages.
- Create new beans inside their workspace, then commit the new bean right away in its own commit containing only the bean file. Never create or commit new beans on `main`. For bean-only requests, use the same workspace-first workflow and land the bean-only commit with the workspace merge script.
- One bean per workspace; respect `--blocked-by` dependencies.
- The ballots app has its own tracker at `ballots/.beans/`. From the repo root, `beans` uses this repo's tracker. Inside `ballots/`, the CLI uses the ballots tracker. Keep them separate.

## Workspaces for parallel bean work

The main checkout stays on `main`. Agents never edit, build, or commit in the main checkout — the only commands an agent runs there are the workspace scripts. Each bean gets a git worktree so several can run at once.

- **Start a new task**: `npm run worktree:new -- --title "Title" <type> "Description"` fetches remote refs, fast-forwards local `main` when it is only behind `origin/main`, and uses local `main` with a notice when it is ahead or diverged, creates a workspace first, then creates an in-progress bean inside it and renames the workspace and branch to its ID. Commit the bean inside the workspace before writing code. Do not create a bean on `main` as a prerequisite.
- **Start an existing bean**: `npm run worktree:new -- <bean-id>` performs the same remote checks, then creates `.agents/worktrees/<bean-id>` on branch `bean/<bean-id>`, installs dependencies, and marks the bean in-progress inside the workspace.
- **Enter or attach to the workspace**: after creating or reopening a workspace, change your working directory to its absolute path, or attach your agent session to that directory using your agent environment's supported mechanism. Do this before any further work. The script does not change your working directory or attach your session automatically. This applies to every agent, regardless of editor or tool.
- **Work** entirely inside that directory. Commits include the bean file and the bean id.
- **Verify**: `npm run build`, `npm run check`, `npm run test:unit`, and the full `npm run test:e2e` suite in the workspace. Visual and interaction changes also require dark mode screenshots of each affected state, embedded in the reply. Changes limited to tests, tooling, or nonvisual logic do not require screenshots. Always use dark mode for screenshots shown to the user. A description is not proof. The user checks by running the app locally after they see the screenshots. The main checkout owns port 3000; a workspace dev server must use another port (`npx vite --port 0`).
- **Land**: run `npm run worktree:merge -- <bean-id>` from the main checkout. It rebases the workspace onto current `main`, runs `npm run build`, `npm run check`, `npm run test:unit`, and the full `npm run test:e2e` suite in the workspace, fast-forwards `main` with `--ff-only`, pushes `main` to `origin`, then removes the workspace and branch only after the push succeeds. It preserves the branch commits. Never merge or commit the land manually. Conflicts and failed checks leave `main` untouched. Resolve conflicts or fix and commit changes in the workspace, then run the same command again. If `main` advances during verification, retry so the workspace rebases and verifies against the new tip. Land beans one at a time. The `land-bean` skill (`.cursor/skills/land-bean`) handles landing and cleanup. When the user asks to land, archive the current Codex chat after landing succeeds. A requested land authorizes pushing `main`. If the push fails, local `main` already contains the work; preserve the workspace and branch, resolve the push failure without force-pushing, and retry the same merge command. Keep the chat open until pushing and cleanup succeed.
- **Abandon**: `npm run worktree:done -- <bean-id> [--force]` removes a workspace you are not landing. `--force` discards an unmerged branch and uncommitted workspace files.
- **Fan out**: the `/dispatch` skill (`.cursor/skills/dispatch`) picks ready beans, shows the numbered selection, and waits for a swap-or-continue answer before running this workflow with one background subagent per bean.

## Testing

- Test behavior at the lowest level that proves it: unit tests for pure logic, integration tests against real PocketBase for backend rules and persistence, and E2E tests for critical user journeys and browser behavior. New coverage need not be E2E.
- Avoid duplicate cases across levels unless each catches a distinct failure. Keep direct-link, recovery, and responsive interaction coverage where relevant.
- Tag browserless API and build checks with `@integration`. They run once in the integration project. The desktop project runs the full browser behavior suite.
- Mobile is opt-in with `@mobile`. Keep mobile checks for collapsed navigation, responsive tables and overflow, touch targets, pickers and dialogs, and one complete ballot journey covering entry, draft recovery, and submission. Add mobile coverage only when the viewport or touch interaction protects a distinct behavior. Keep viewport-independent rules, request counts, caching, pagination, and recovery permutations on desktop.
- Use project filters and tags for device selection instead of runtime skips.
- Use targeted tests during development. Before landing, run build, check, unit tests, and the full E2E command, which includes the integration project. A failed unit or E2E test blocks landing.

## Agent skills

### Issue tracker

Issues live in Beans (markdown in `.beans/`). See `docs/agents/issue-tracker.md`.

### Triage labels

Using default label vocabulary (needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo — one CONTEXT.md + docs/adr/ at the repo root. See `docs/agents/domain.md`.

## React useMemo rules
- Do NOT wrap simple boolean, string, or primitive derivations in useMemo. Compute them inline.
- Do NOT use useMemo when the result is a new object/array/Set built from constant values - referential stability is lost on every dep change anyway.
- Only use useMemo when the computation is genuinely expensive AND you have confirmed downstream re-render cost via React DevTools profiling.

## CSS and form element rules
- Do NOT add global CSS selectors for `input`, `select`, or `textarea`. Use the `<Input>`, `<Select>`, and `<Textarea>` wrapper components instead.
- Use CSS `field-sizing: content` for auto-resizing textareas. Do NOT use JS hooks that measure scrollHeight imperatively.

## Accessible overlays and pickers
- Use `@radix-ui/react-dialog` for modals/dialogs. Do NOT hand-roll focus-trap or Escape-key logic.
- Use `@radix-ui/react-popover` for floating pickers (e.g., multi-select). Do NOT hand-roll keyboard navigation for picker lists.

## Routing
- Use Wouter with `useHashLocation` for client-side routing. Do NOT use Chicane (no hash routing support).
- Define a `Route` union type and wrap Wouter's `useLocation` in a typed hook to enforce route name correctness at compile time.


## Shared user controls

Reuse existing shared controls before introducing a new control or variant. User-record selection must use the searchable `UserPicker` (single user, including filters, students, and partners) or `JudgePicker` (multiple judges). Do not use a native `<select>` / `<Select>` or build a one-off user dropdown. Extend the shared picker when a screen needs different copy or a clear/all-users option.

| Rule | Enforcement |
| --- | --- |
| User selection is searchable and uses the common picker. | `UserPicker` owns single-user selection across callers; `e2e/admin-ballots.spec.ts` searches, selects, and clears the filter and fails on the former native dropdown. |

## Shared action controls

Use `MoreActionsButton` for every kebab / more-action menu trigger. It owns icon centering, touch-target size, and disabled styling; pass an accessible label and let Radix supply the trigger behavior.
