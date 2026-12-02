# E2E performance

The suite runs the built React app against a private PocketBase database for
every test. Global setup restores or builds the custom binary and frontend, then restores
or seeds one database with the current schema. After PocketBase shuts down gracefully,
each test copies the closed database and starts its own instance. The temporary
instance serves the app through PocketBase's static-file handler and uses its
own origin for API calls, passkeys, realtime subscriptions, and email links.
Frontend files are built into a separate temporary directory, so an ordinary
`npm run build` cannot replace files that a running test uses.

All admin project dependencies and serial test groups are removed. Both browser
projects use the same isolation fixture as the rest of the suite. Desktop runs
the full browser behavior suite; mobile selects the responsive and touch checks
tagged `@mobile`. Browserless checks tagged `@integration` run once in their own
project. Spec files import `test` from `e2e/fixtures.ts`.

The recorded measurements below predate this focused mobile selection. Use
`npm run test:e2e -- --list` to see the current suite.

Flashwright is pinned to `1.64.1-flashwright.13` through the `@playwright/test`
package alias. The suite uses its speed defaults: recycled browser contexts,
no animation-frame waits before input, idle assertion failure detection,
longest-first scheduling, and local warm browser sessions. Each test still gets
a private PocketBase instance. `FLASHWRIGHT_SESSION=0` disables warm sessions
for CI-style measurements. `FLASHWRIGHT_ISOLATION=strict` restores strict browser
isolation for diagnosis.

Failure screenshots and first-retry traces remain enabled. Explicit review
screenshots use `reviewScreenshot` and run only with `E2E_SCREENSHOTS=1`, also
available through `npm run test:e2e:screenshots`. The helper disables animations
while capturing. Lint rejects direct screenshot calls in specs. Both device
projects use dark mode.

Autosave cases advance the browser clock through the real debounce timers,
including the whitespace-only edit and the post-submit stale-save check.
Network requests still go to PocketBase. The collapsed-summary case waits for
the refresh response rather than sleeping for 400 milliseconds.

The setup cache lives in `.cache/e2e/`. Build entries contain the frontend and
custom PocketBase binary. Seed entries contain a gracefully closed database
and validated account metadata. Keys include source contents, added and deleted
files, migrations, hooks, seed scripts, lessons, assets, lockfile, test env files,
relevant environment variables, and Node and Go versions. A frontend-only edit
can reuse the database seed. Each run copies cache entries into private temporary
directories, regenerates hooks with the current app path, and sets the current
SMTP port and app URL on every test database. Concurrent cache writers publish
complete entries by atomic rename. `E2E_CACHE=0` bypasses cache reads and writes.
Deleting `.cache/e2e/` clears all entries.

Tests execute the real notification cron job through PocketBase's API, with
automatic wall-clock scheduling stopped in the temporary test hook.

Subscription setup and teardown are serialized per collection in
`ballots/data/realtime.ts`. PocketBase SDK 0.28.1 can lose a listener if the last
unsubscribe and the next subscribe share a microtask. A direct browser probe
reproduced the lost event on both devices; awaiting teardown delivered it.
Both admin queries and shared live queries now use this boundary. The existing
80-row refresh test caught the lost student update before the fix.

The same-origin setup exposed a passkey request built by concatenating
`pb.baseURL` and a path. Those requests now use `pb.buildURL()`, which supports
both relative and absolute backend URLs. A pagination test also waits for the
debate tab to finish switching before switching back and injecting an error.

## Reproduce

Use Node.js 22.18 or newer, Go, and the browser installed by
`npx playwright install chromium`. Install each revision's locked dependencies
before comparing directories.

```bash
npm run test:e2e:benchmark -- --runs=5 /path/to/baseline /path/to/candidate
```

The script alternates complete `npm run test:e2e -- --reporter=json` commands.
The timer includes npm and runner startup, frontend and backend builds, schema
and seed setup, tests, and teardown. Each invocation creates fresh writable databases and private app files.
Unchanged builds and seeds use the setup cache. Go and package caches are also
left warm, as in normal local work. The script saves raw output, exit codes, failure and retry counts,
normalized test identities and skips, database setup timings, and median and
range summaries in a temporary results directory. It exits unsuccessfully if
coverage differs or any run fails or needs a retry.

Use one directory to measure a single revision. Set `--output=/path/to/results`
to choose where reports are saved. Worker count can be changed for an individual test command with `--workers`.
The benchmark harness accepts `--workers=8,12,16` to cycle through pool sizes
and `--cold-cache` to bypass setup caches. It records the slowest tests and
cache-hit metadata, and rejects empty runs, coverage changes, failures, or
retries. It disables warm browser sessions so command times remain comparable.

## Original optimization results

On a shared 16-core Mac, complete command time fell from a median of
42.021 seconds to 15.300 seconds, a 63.6% reduction or 2.75 times faster.
Five runs per side alternated between the original revision `cba462c` and
the completed implementation, with eight workers on both sides. Every run
passed all 120 active tests, kept the same nine skips, and needed no retries.
These numbers measure the combined test setup and runner changes.

| Run | Original command, seconds | Optimized command, seconds |
| --- | ---: | ---: |
| 1 | 41.858 | 15.413 |
| 2 | 42.021 | 15.204 |
| 3 | 43.135 | 15.300 |
| 4 | 41.764 | 15.162 |
| 5 | 42.058 | 15.542 |

Original runs ranged from 41.764 to 43.135 seconds. Optimized runs ranged
from 15.162 to 15.542 seconds. Load varied during the session, so the first
91.9-second exploratory baseline is excluded from this matched comparison.
The original and final sides each run with their own locked dependencies
and matching installed browser.

The template's main database is 368 KiB. Per-test medians are 2.94 ms to copy
the template, 39.10 ms to reach a healthy PocketBase, and 6.55 ms to authenticate
and set the app URL. Building the binary and frontend takes about 1.1 seconds;
creating and seeding the template takes about another 1.1 seconds per suite.
The remaining time is mostly browser interactions, screenshots, and application
waits across eight workers. The longest autosave flow takes about 5.7 seconds
in an exploratory run and exercises real debounce and in-flight-save behavior.

[Machine-readable results](e2e-benchmark-results.json) include every sample,
failure and retry counts, setup timings, and the exact package versions.
Raw reports from this session are in `/tmp/nfw-yv3l-verified-comparison/`.

Earlier candidates exposed a mobile click timeout, relative passkey URL
construction, a tab-switch synchronization error, asynchronous cron completion,
and the SDK subscription race. The failed runs and retries are retained under
`/tmp/nfw-yv3l-*`; they do not belong to the final implementation above.
Disabling speculative startup and using JSON browser transport did not fix the
missed refresh, so neither workaround ships. The direct SDK reproduction and
twenty parallel admin-refresh repetitions are also retained there.

One additional 16-worker probe passed all 120 tests with nine skips and no
retries. Its runner time was 13.624 seconds. This is a single exploratory run,
excludes npm startup, and is not included in the repeated command timings.
Run `npm run test:e2e -- --workers=16` to use that pool size.

A separate autosave trace, excluded from the comparison, showed approximately
500–520 ms waits for debounced save/error states and the deliberate 650 ms
post-submit check. All four traced autosave cases passed. Traces are under
`test-results/` and the report is `/tmp/nfw-yv3l-autosave-profile.json`.

Final verification passed `npm run build`, `npm run check`, and all 99 unit
tests. Dark desktop refresh, mobile retry, and passkey screenshots were
captured and inspected at `/tmp/nfw-yv3l-desktop-refresh.png`,
`/tmp/nfw-yv3l-mobile-retry.png`, and `/tmp/nfw-yv3l-passkeys.png`.

During landing, main contributed six additional desktop/mobile cases. They
were migrated to the isolation fixture, and lint now rejects direct `test`
imports from the runner in spec files. Dashboard and detail setup accommodate
the asynchronous optional passkey offer. The original five-run comparison
above describes its recorded 120-test revision; landing verifies the expanded
126-test suite separately.
