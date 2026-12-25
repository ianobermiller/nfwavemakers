# NF Wavemakers Ballots

Judge debate rounds, record speaker scores, and share feedback with students.

The React app talks to PocketBase for authentication, records, files, access
rules, and realtime updates. The club instance is `https://pb.nfwavemakers.com`
(built from `pocketbase/` in this repo). `.env.production` points there. The
older shared `https://pb.obermillers.com` is the family instance and is not
used by this app. See [`pocketbase/README.md`](pocketbase/README.md).

Styling uses Tailwind. [ADR-0003](docs/adr/0003-keep-tailwind-for-app-styling.md)
records why we kept it after evaluating StyleX.

## Develop

```bash
npm install
npm run dev
```

The UI is available at `http://localhost:5173`. `VITE_POCKETBASE_URL` defaults to
the value in `.env.production` and can be overridden in `.env.local`.

## PocketBase schema

Hooks and schema migrations live in `ballots/pocketbase/`. The custom binary in
`pocketbase/` loads them on boot from `/opt/pb-nfw`. They:

- keep club fields (role, approval, category, partner) on `users`;
- create `debates`, `ballots`, `speaker_evals`, and `lessons`;
- enable the batch API and set app / trusted-proxy metadata;
- add indexes, relation limits, and record-level access rules.

Debate teams, judges, and speakers relate to `users`. Ballot and
speaker-evaluation changes use the batch API so autosaves remain transactional.
Club lesson notes live in `lessons` (markdown bodies); only signed-in members
can list or view them, and only admins can write. Pushing lesson markdown to
`main` seeds any missing year/number pairs; you can also run
`ALLOW_REMOTE_LESSON_SEED=1 npm run seed:lessons` by hand.

Make the first administrator by setting their `users.role` to `admin` in the
PocketBase dashboard. Admins can create student, parent, and admin accounts
from Manage Users (one at a time or from a CSV of names and emails). If the
email already has a `users` record with no role yet, Manage Users fills the
club fields through the admin-only `/api/ballots/link-profile` hook instead of
failing. Users can also register themselves with email/password or sign in with
an email OTP. Self-signups stay pending until the person verifies their email
and a club admin takes the Approval action on Manage Users. Accounts an admin
creates are already approved. Password resets use PocketBase's configured email
flow.

## Test data

Seeding requires a dedicated PocketBase test instance and superuser:

```bash
POCKETBASE_TEST_URL=http://127.0.0.1:8090 \
PB_SUPERUSER_EMAIL=admin@example.com \
PB_SUPERUSER_PASSWORD=... \
npm run seed:test
```

The seed command refuses remote instances unless `ALLOW_REMOTE_TEST_SEED=1` is
explicitly set.

## E2E tests

Use Node.js 22.18 or newer and Go. Install the matching headless browser after
installing or updating dependencies:

```bash
npx playwright install chromium
npm run test:e2e
```

The runner builds the app, replays the schema, and seeds one temporary database.
Each test receives a private copy and a PocketBase process that serves both the
built app and its API. Desktop and mobile tests, including admin pagination and
refresh tests, run in parallel without sharing records. Each retry starts fresh.
The template is generated from current migrations and fixtures, then removed at
the end of the run. No database snapshot is committed.

Flashwright is pinned through the `@playwright/test` npm alias, so imports and
commands stay compatible. Tests use fresh browser contexts, normal animation
waits, and full assertion timeouts. Background browser sessions are disabled.
Traces are recorded on the first retry, and failed attempts keep screenshots
and PocketBase logs. Notification tests run the real cron job explicitly while
the temporary instance's automatic scheduler is stopped.

All specs import `test` from `e2e/fixtures.ts` to receive an isolated backend.
Lint rejects direct runner imports in spec files. Backend and build checks tagged
`@integration` run once without a browser. The desktop project runs the full
browser behavior suite. Mobile runs only checks tagged `@mobile`: navigation,
responsive lists, touch targets and pickers,
and one ballot journey including the point-guide dialog, draft recovery, and
submission. `npm run test:e2e` includes all three projects; use
`npm run test:e2e -- --project=integration` for backend and build checks alone,
or `npm run test:e2e -- --project=mobile` for the focused mobile checks.
Run a smaller worker pool with `npm run test:e2e -- --workers=4`.
See [E2E performance](docs/e2e-performance.md) for measurements and reproduction.

## Commands

- `npm run dev` — Vite development server
- `npm run check` — types, lint, and unused-code checks
- `npm run build` — production build
- `npm run test:unit` — application unit tests and landing-script tests
- `npm run test:e2e` — full browser and integration suite against private PocketBase databases
- `npm run seed:lessons` — create missing lesson records from `ballots/content/lessons`
- `npm run deploy:hooks` — emergency SCP of `pb_hooks` to `/opt/pb-nfw` (prefer the Action)
- `npm run pages:deploy` — deploy `_site` to Cloudflare Pages

## Deploy

**Frontend.** The site is the `nfwavemakers` Cloudflare Pages project at
`https://nfwavemakers.com`. `www` and `ballots.nfwavemakers.com` redirect there.
Pushing to `main` publishes automatically. Use the manual path only for a build
that is not on `main`:

```bash
npx wrangler login
npm run pages:deploy
```

Cloudflare Pages should use the repo root, build command `npm run build`, and
output directory `_site`. Routing is path based, and Pages already serves
`index.html` for paths that match no asset, so no `_redirects` rewrite is
needed; Pages rejects the usual `/* /index.html 200` rule as a loop.

**Backend.** Pushes that touch `pocketbase/` or `ballots/pocketbase/` run
`.github/workflows/pocketbase.yml`, which installs the binary, hooks, and
migrations on the Oracle VM and restarts only `pb-nfw`. See
[`pocketbase/README.md`](pocketbase/README.md) to recreate the instance.

`VITE_POCKETBASE_URL` is public and checked into `.env.production`. PocketBase
superuser credentials must never be added to the frontend or committed; they
belong in GitHub Actions secrets (`PB_SUPERUSER_EMAIL`,
`PB_SUPERUSER_PASSWORD`, `POCKETBASE_SSH_KEY`).
