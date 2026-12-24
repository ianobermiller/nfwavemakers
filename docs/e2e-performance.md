# E2E performance

The suite runs the built React app against a private PocketBase database for
every test. Global setup restores or builds the custom binary and frontend, then
restores or seeds one database with the current schema. After graceful shutdown,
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

The current suite contains 77 desktop, 15 mobile, and nine integration cases.
`npm run test:e2e -- --list` lists the selected tests.

Flashwright is pinned to `1.64.1-flashwright.13` through the `@playwright/test`
package alias. The suite uses fresh browser contexts for each test,
no animation-frame waits before most input, idle assertion failure detection,
longest-first scheduling, and local warm browser sessions. Each test still gets
a private PocketBase instance. `FLASHWRIGHT_SESSION=0` disables warm sessions
for CI-style measurements. Fresh contexts prevent state from leaking through
recycled storage, init scripts, and browser clocks. CSS and Web Animations run with `instantAnimations: true`;
JavaScript timers remain unchanged.

Concurrency is capped at 16 tests or the available CPU count. Eight workers
share each Node.js process and browser, with separate contexts and worker-local
environments. The mobile project runs first with up to eight workers so its
longer journeys overlap desktop work. Integration checks run last.

Failure screenshots and first-retry traces remain enabled. A test that passes only
on retry still fails the command (`failOnFlakyTests`), and `forbidOnly` prevents
focused tests from silently reducing verification coverage. Explicit review
screenshots use `reviewScreenshot` and run only with `E2E_SCREENSHOTS=1`, also
available through `npm run test:e2e:screenshots`. The helper disables animations
while capturing. Lint rejects direct screenshot calls in specs. Both device
projects use dark mode.

Autosave cases advance the browser clock through the real debounce timers,
including the whitespace-only edit and the post-submit stale-save check.
Network requests still go to PocketBase. API polling uses intervals of 10, 25,
50, then 100 milliseconds instead of the default backoff up to one second. The collapsed-summary case waits for
the refresh response rather than sleeping for 400 milliseconds.

Large fixtures use the real PocketBase batch API in groups of 50 requests.
Generated IDs start with a letter because numeric-looking aggregate view fields
can be decoded as JSON numbers. Fixture teardown discards the whole private
database rather than deleting its records one at a time. Screen-only loading,
lesson, table, admin, autosave, speaker-order, and history setup authenticates through the real password API and loads that storage
state into the browser. Sign-in, OTP, passkey, signup, relogin, and complete ballot
journeys still exercise their browser flows. Shared `openAs` setup waits for the
signed-in account menu before returning, so a second navigation cannot interrupt
authentication/profile hydration. Lesson tests assert normal loading directly;
they no longer silently recover import failures by clicking “Try again.”

The dedicated shared-menu test owns icon geometry, touch targets, Escape dismissal,
and focus restoration across all three admin lists. The ballot filtering/deletion
journey reuses that coverage instead of repeating it. Keyboard-only dismissal
waits for menu actionability with `waitForAnimations: true` in that spec: Radix
can move focus into a visible popover before its passive dismissal effect runs.
No fixed sleeps or repeated Escape presses are used.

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

The script alternates complete `npm run test:e2e -- --reporter=json --retries=0` commands.
The timer includes npm and runner startup, build or cache restore, seed or cache
restore, tests, and teardown. Each invocation creates fresh writable databases and
private app files. Go and package caches remain warm, as in normal local work.
The script saves raw output, exit codes, failure and retry counts,
full test identities (including describe groups), expected and actual outcomes,
each attempt, database setup timings, and median and range summaries in a temporary results directory. It exits unsuccessfully if
coverage differs or any run fails or needs a retry.

Use one directory to measure a single revision. Set `--output=/path/to/results`
to choose where reports are saved. An individual test command accepts `--workers`.
The benchmark harness accepts `--workers=8,12,16` to cycle through pool sizes
and `--cold-cache` to bypass setup caches. It records the slowest tests, browser isolation, and
cache-hit metadata, and rejects empty runs, coverage changes, failures, or
retries. Browser warm sessions are disabled for comparisons. `--warm-session`
measures the local warm-session workflow instead. `--cold-cache` bypasses the
setup cache without changing browser-session behavior.

## December 24 reliability audit

The audit retained all 101 selected cases (77 desktop, 15 mobile, nine integration)
and every existing skip state; nothing was quarantined. It deduplicated incidental
password-form setup and menu assertions rather than deleting distinct journeys.

Five initial baseline runs passed, with command times of 8.146–14.349 seconds.
Further alternating runs at 16 workers exposed three baseline retries across two
runs: two lost mobile Escape interactions and one immediate navigation after API
authentication. A preliminary candidate also failed the auth readiness check once.
The final shared helper waits for the authenticated account menu before returning.

Disabling retries made low-concurrency failures reproducible. With recycled
contexts, all three eight-worker runs failed, and one also reported page errors
from an injected clock controller. Fresh contexts removed the observed clock
error, but one eight-worker run still lost Escape. A focused probe showed that
Escape reached the document before Radix's dismissal effect was ready; another
Escape after the menu settled worked. The final test waits for actionability,
sends a single Escape, and checks dismissal and focus restoration. This does not
add custom application keyboard handling or hide a failure with repeated input.

The final alternating comparison ran five commands per revision, with fresh
browser sessions and retries disabled. The baseline used 32 workers and recycled
contexts; the candidate used 16 workers and fresh contexts. Both ran all 101 cases
on every invocation without skips or failures.

| Run | Baseline, seconds | Candidate, seconds |
| --- | ---: | ---: |
| 1 | 8.143 | 9.831 |
| 2 | 8.379 | 7.804 |
| 3 | 7.745 | 7.934 |
| 4 | 7.566 | 7.805 |
| 5 | 7.795 | 7.898 |

Whole-command medians were 7.795 and 7.898 seconds: essentially unchanged, with
a 0.104-second (1.3%) increase in this sample. The candidate's first command also
rebuilt its frontend cache (1.936 seconds); the remaining candidate commands
ranged from 7.804 to 7.934 seconds. No overall suite speedup is claimed. Setup
savings pay for stronger browser isolation. Initial baseline measurements under
different load are not used to claim a speedup.

Per-test medians in that comparison improved from 1,081 to 728 ms for lessons,
4,452 to 2,298 ms for table layout, 1,602 to 787 ms for dashboard preload, and
3,058 to 1,215 ms for admin users. These pool the unchanged cases in each spec
and measure the combined setup/concurrency change, not an isolated auth benchmark.

A final sweep alternated 12, 16, and 24 workers for three runs each with the final
tests and fresh contexts. Command medians were 8.355, 7.656, and 7.641 seconds;
all nine runs passed all 101 cases without retries. Sixteen workers remain the
default because the 14 ms difference from 24 workers is negligible while it uses
fewer simultaneous browsers, contexts, and databases. Earlier 32-worker runs
also failed to show a useful advantage over 16 workers.

Final verification passed 1,010 full-suite executions in one tenfold repetition
run, 20 dedicated menu repetitions, and all 101 cases with caches disabled at
eight workers. Every final run disabled retries and had zero skips or failures.
The tenfold run also overlapped build/static/unit verification. The production
build, `npm run check`, and all 123 unit/script tests passed.

The [audit evidence](e2e-reliability-results.json) preserves measured samples,
failures, configuration, selected identities, and validation results. Raw reports
remain under `/tmp/nfw-e2e-*`. These are local samples, not a guarantee of future
flake-free execution; retry-only passes now block verification so regressions
stay visible.

## Recorded results on the 81-test snapshot

These measurements precede the landing rebase onto the unified-ballots change
`590b905`. That change selects 77 tests instead of 81. The landing workflow
rechecks the current suite; the timings below describe the recorded 81-test
snapshot and are not a new measurement of the 77-test suite.

Complete command time fell from a median of 14.418 seconds to
7.400 seconds, a 48.7% reduction. Five runs per side alternated
on the same shared 16-core Mac. Every run passed the same 81 tests with no skips,
failures, or retries. Both sides used Flashwright 1.64.1-flashwright.13.

The baseline is revision `53048c5`, after the mobile reduction and table changes.
The same eventual-persistence checks for asynchronous Undo are applied to both
sides. The baseline otherwise uses its normal settings, including eight workers.
The candidate uses the configuration described above and primed build/seed caches.
Browser warm sessions are disabled on both sides, so these results also measure
a fresh browser run. A changed build or seed input requires rebuilding that cache.

| Run | Before, seconds | After, seconds |
| --- | ---: | ---: |
| 1 | 15.034 | 7.400 |
| 2 | 13.605 | 6.658 |
| 3 | 14.418 | 7.149 |
| 4 | 16.675 | 7.421 |
| 5 | 13.479 | 7.402 |

Baseline runs ranged from 13.479 to 16.675 seconds. Candidate runs ranged
from 6.658 to 7.421 seconds. Machine load varied during the session.
These are whole-configuration results, including concurrency, fixture batching,
review capture, authentication setup, clock control, and caching. They do not
isolate the framework from the other changes.

The five-second target was not reached. The remaining long cases exercise real
browser journeys and responsive tables, plus email, passkeys, and backend writes.
Exploratory 48- and 64-worker runs increased server-start contention and did not
improve command time. A shared-origin proxy was discarded. Browser tests retain
their private origins and databases.

[Recorded samples and test identities](e2e-speed-defaults-results.json) contain
all ten samples, cache-hit metadata, setup timings, and slowest-test lists. Raw
reports remain in `/tmp/nfw-ccav-current-final/`. Earlier exploratory failures,
retries, and suspended-network runs are excluded from this comparison and remain
in `/tmp/nfw-ccav-*`.

Verification passed the production build, static checks, all 116 unit/script
tests, and a full 81-case run with `E2E_CACHE=0` and retries disabled. Three
additional cases verified opt-in page and locator screenshots. Cache tests cover
source/env invalidation, private copies, concurrent publication, and bypass.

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
