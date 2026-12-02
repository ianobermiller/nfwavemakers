---
# nfw-ccav
title: Speed up E2E with Flashwright defaults and cached setup
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:16:09Z
updated_at: 2026-12-02T15:20:40Z
---

Optimize the complete E2E command while preserving the selected browser and integration coverage. Aim for roughly five seconds and report the measured result honestly.

- [x] Rebase onto the reduced suite and subsequent table tests.
- [x] Enable Flashwright speed defaults, shared workers, instant animations, and optional review screenshots.
- [x] Cache build and closed seed inputs with private copies and concurrent publication checks.
- [x] Batch large fixtures, remove redundant record teardown, and overlap mobile and desktop work.
- [x] Use real API authentication for screen setup, controlled clocks for debounce checks, and faster API polling.
- [x] Validate fixture ID serialization, real subscription acknowledgments, and asynchronous Undo persistence.
- [x] Run repeated before/after commands with identical coverage and complete required verification.

## Summary of Changes

Rebased onto main revision 53048c5, preserving all 81 current cases: 62 desktop, 13 mobile, and six integration. Flashwright uses recycled contexts, its idle/action defaults and local warm sessions; CSS animations are accelerated. Concurrency is capped at 32 tests, eight workers per process/browser, with up to eight mobile workers scheduled first. Every test retains a fresh private database and origin. Review screenshots are opt-in while failure screenshots and retry traces remain enabled.

Build and seed caches are keyed by source, settings, dependencies, and tool versions, copied into private run directories, and published atomically. Large fixtures use real PocketBase batches. Teardown discards databases instead of deleting individual records. Screen-only authentication uses the real password API; browser authentication journeys remain. Generated fixture IDs start with a letter to avoid PocketBase JSON-number coercion. Added a regression check for this failure and cache behavior tests. Documented controls, tradeoffs, exact test identities, and every final benchmark sample.

Five alternating full-command runs per side passed the same 81 tests with zero skips, failures, or retries. Median command time decreased from 14.418 seconds to 7.400 seconds, a 48.7% reduction. Ranges: before 13.479–16.675 seconds, after 6.658–7.421 seconds. Browser warm sessions were disabled on both sides; the candidate setup caches were primed. The baseline uses its configured eight workers, the candidate 32 workers in groups of eight. The same eventual-persistence Undo assertions were applied to both comparison sides.

The five-second target was not reached. Higher concurrency and a shared-origin proxy did not provide a better result; the proxy was removed. Earlier failed, retried, and suspended-network trials are excluded from the final comparison.

Verification passed npm run build, npm run check, all 116 unit/script tests, the repeated full 81-case suite, a fresh-cache full 81-case run with retries disabled, and three opt-in screenshot cases covering both page and locator capture. Changes are limited to tests, tooling, and documentation; no application UI changed.

## Landing rebase

Integrated main 590b905 and preserved its unified-ballot behavior checks. The selected suite now contains 77 cases (59 desktop, 13 mobile, five integration). Adapted new locator screenshots to the review helper and removed cleanup-only bindings. Static checks pass. The landing workflow reruns full build, static, unit, and E2E verification. Recorded before/after timings remain explicitly scoped to the earlier matched 81-test snapshot.
