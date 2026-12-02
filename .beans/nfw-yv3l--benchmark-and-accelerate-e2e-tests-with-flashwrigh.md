---
# nfw-yv3l
title: Benchmark and accelerate E2E tests with Flashwright
status: completed
type: task
priority: normal
created_at: 2026-12-02T03:20:05Z
updated_at: 2026-12-02T04:13:33Z
---

Measure complete E2E command performance with unchanged coverage; evaluate Flashwright compatibility and optimize proven bottlenecks. Verify build, checks, E2E behavior, and dark screenshots; record reproducible before/after results.


Expected claim: reduce median complete E2E command wall time with all 120 active tests, nine expected skips, real PocketBase and both device projects, reporting five interleaved runs per side plus failures/retries.

- [x] Measure baseline and profile limiting stages
- [x] Evaluate Flashwright and best-practice settings without dropping coverage
- [x] Run repeated matched comparisons and record all outcomes
- [x] Verify build, check, full E2E suite, and inspect dark screenshots
- [x] Record results and commit completed work

## Summary of Changes

- Pin Flashwright 1.64.1-flashwright.13 through the Playwright package alias. Preserve strict contexts, animation waits and full assertion timeouts; trace only the first retry and disable warm sessions.
- Build the app once into a temporary directory and seed one closed PocketBase template. Each test clones the template and owns a PocketBase process serving both frontend and API. All admin dependencies and serial groups are removed; existing desktop/mobile coverage and skips are preserved.
- Serialize PocketBase subscription setup/teardown per collection. A direct real-SSE probe reproduced a dropped listener on immediate SDK unsubscribe/resubscribe; awaiting teardown delivered updates on both devices. Migrate both subscription callers to the boundary.
- Use pb.buildURL for relative-backend passkey requests. Synchronize admin tab switching and execute the real notification cron synchronously through a superuser-only temporary test endpoint. Keep automatic scheduling from racing test setup.
- Add a benchmark command that alternates complete suite commands and checks test identities, skips, errors and retries. Record raw measurements and setup costs in docs/e2e-performance.md and docs/e2e-benchmark-results.json.

## Verification

Build and code checks pass. All 99 unit tests pass. Five alternating baseline/final runs each pass all 120 active tests with nine expected skips, no failures, and no retries. Complete command median falls from 42.021s to 15.300s, 63.6% less wall time. Baseline range 41.764–43.135s; optimized range 15.162–15.542s. An additional 16-worker probe passes with retries disabled in 13.624s runner time.

Per-test medians: 2.94ms clone, 39.10ms healthy server startup, 6.55ms settings. Template main database is 368KiB; building and seeding each take about 1.1s per suite. A separate autosave trace confirms real debounce waits remain and passes all four cases. Earlier failed candidates, including the missed refresh under both browser protocols, are retained and described in the performance notes.

Dark screenshots were captured and inspected: /tmp/nfw-yv3l-desktop-refresh.png, /tmp/nfw-yv3l-mobile-retry.png, and /tmp/nfw-yv3l-passkeys.png. Raw final reports: /tmp/nfw-yv3l-verified-comparison/.

## Landing integration

- [x] Migrate specs added on main to the private-database fixture, enforce the import with lint, and accommodate the asynchronous passkey offer in dashboard tests.
- [x] Verify rebased integration fixes and prepare them for landing.

Landing integration adds a lint guard that was proven to reject the original direct runner import, migrates the two new spec files, and handles delayed passkey prompts without double dismissal. All 18 targeted integration cases pass with retries disabled; type, lint, and unused-code checks pass. Final landing verification runs the expanded 126-test suite.
