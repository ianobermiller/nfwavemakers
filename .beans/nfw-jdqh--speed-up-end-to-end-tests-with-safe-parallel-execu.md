---
# nfw-jdqh
title: Speed up end-to-end tests with safe parallel execution
status: completed
type: task
priority: normal
created_at: 2026-12-01T21:55:45Z
updated_at: 2026-12-01T22:30:56Z
---

Reduce full-suite wall time while preserving the real PocketBase, browser coverage, assertions, and test isolation.

- [x] Capture baseline timings and bottleneck evidence
- [x] Optimize the isolated test setup and evaluate parallel workers
- [x] Compare five successful runs per configuration
- [x] Verify build, check, e2e, and dark screenshots
- [x] Record results and commit the completed bean

## Summary of Changes

- Increase Playwright workers from four to eight. Keep admin fixture projects ordered because they assert global row counts and sort order in a shared database.
- Set the users password field bcrypt cost to 4 in the throwaway database, after schema replay and before fixture seeding. Production schema and migrations are unchanged. Tests still authenticate through PocketBase.
- Leave the sign-in dashboard before measuring detail-page requests. Scope the detail loading assertion to main content so a loading header does not cause a strict-locator failure.

## Verification

`npm run build` and `npm run check` pass. Each of five final optimized full-suite runs passes all 114 active tests, with nine expected skips and no retries. The detail request test also passes 40 sequential desktop/mobile repetitions with retries disabled.

Dark loading and populated detail screenshots were captured and inspected on desktop and mobile. Files: `/tmp/nfw-jdqh-detail-loading-chromium.png`, `/tmp/nfw-jdqh-detail-chromium.png`, `/tmp/nfw-jdqh-detail-loading-mobile.png`, and `/tmp/nfw-jdqh-detail-mobile.png`.

## Measurements

Full Playwright runner duration includes server startup, schema/fixture setup, browser work, and teardown. Command: `npm run test:e2e -- --reporter=json`. Configurations were interleaved on a shared 16-core Mac; other browser work was active. Baseline uses four workers and the original password cost; optimized uses eight workers and cost 4. Later baseline runs also include the request-test correction. Values below are seconds, sorted.

- Baseline: 79.192, 84.146, 85.269, 89.917, 100.914. Median 85.269s; range 79.192–100.914s.
- Optimized: 44.944, 45.284, 46.412, 46.623, 49.898. Median 46.412s; range 44.944–49.898s.

Median wall time falls 45.6%, from 85.269s to 46.412s. PocketBase CPU sampling showed roughly one saturated core during fixture work. Lowering bcrypt cost reduced a four-worker probe from 100.914s to 56.807s; an eight-worker probe took 47.210s. Those single-run probes identified candidates, while the repeated full-suite results above validate the combined change. Remaining work includes browser startup, real UI interactions, and the ordered admin fixture stages.

One original-configuration run stalled during browser/worker startup and was interrupted at 223.480s (103 passed, 20 skipped); it is excluded from successful-run timing statistics. An early eight-worker trial retried the request-count test because it also observed a late sign-in dashboard request. The test correction above addresses that race. Running 40 copies concurrently also exposed an unscoped loading locator and cross-copy realtime fixture interference; the locator is corrected and the isolated repetitions pass. All five final full-suite runs pass without retries.

Raw reports and the repeatable comparison harness are under `/tmp/nfw-jdqh-*`. To limit concurrency on a smaller machine, run `npm run test:e2e -- --workers=4`.


## Browser focus follow-up

- [x] Add explicit first-run/default-browser suppression and exclude --make-default-browser
- [x] Verify actual browser launch arguments and the full suite

Playwright launchOptions now explicitly pass --no-default-browser-check and --no-first-run for all projects, and ignoreDefaultArgs excludes --make-default-browser. Actual DEBUG=pw:browser launch commands were checked for these flags. Build, check, and the full e2e suite pass. Launch logs: /tmp/nfw-jdqh-launch-flags.log.

The launch-flag verification run completed with 113 direct passes, one speech-flow test passing on retry, and nine expected skips. The initial speech-flow attempt timed out waiting for the Judge a speech button; this run does not establish zero-flake behavior. All 20 browser launches had both requested suppression flags and none had --make-default-browser.
