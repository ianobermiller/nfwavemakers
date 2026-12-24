---
# nfw-3lbb
title: Measure and improve E2E speed and reliability
status: completed
type: task
priority: normal
created_at: 2026-12-24T06:02:52Z
updated_at: 2026-12-24T06:22:39Z
---

Measure repeated full-suite reliability and runtime, address root causes of slow or flaky tests, and verify improvements without reducing meaningful coverage.


- [x] Measure baseline reliability and runtime over repeated full-suite runs.
- [x] Improve measured bottlenecks and failure visibility without reducing coverage.
- [x] Verify repeated full-suite runs plus build, check, and unit tests.
- [x] Record evidence and summarize changes.

## Findings

Five initial 101-case runs passed without retries (8.15–14.35s). Alternating baseline/candidate runs at 16 and 32 workers later reproduced three baseline retries across two runs: mobile menu Escape twice and immediate navigation after API authentication once. A preliminary candidate exposed the same auth readiness issue. Waiting for the signed-in account menu passed 380 focused repetitions without retries.

Worker tuning with retries disabled exposed repeatable recycled-context menu failures at eight workers and one injected clock-controller page error. Fresh contexts removed the clock error in the measured samples, but one menu Escape failure remained; the menu test now sends Escape to its focused item explicitly. Sixteen workers were faster than 32 in both isolation configurations. Raw experiments are retained under /tmp/nfw-e2e-{baseline,paired,tuning,strict}.

## Summary of Changes

- Consolidated incidental UI sign-ins through real API authentication across screen/loading/table/autosave tests; shared setup now waits for authenticated profile hydration. Browser auth and complete ballot journeys remain. All 101 selected tests and skip states are retained.
- Removed duplicate ballot-menu icon/Escape assertions, retaining the dedicated cross-screen control coverage. Waited for menu actionability before a single targeted Escape; focused keyboard input alone did not fix the reproduced passive-effect race.
- Used fresh browser contexts to avoid recycled clock/storage state. Capped concurrency at 16: 12 workers were slower and 24 was effectively tied (7.656 vs 7.641s median) with greater resource use.
- Rejected focused tests and retry-only passes. Removed hidden lesson import recovery. Benchmarks now disable retries and save full case identities, expected/actual outcomes, attempts, and isolation metadata.
- Preserved all measured samples and failed experiments in docs/e2e-reliability-results.json and documented the audit in docs/e2e-performance.md.

## Verification

The final alternating five-run comparison passed all 101 tests on both sides without retries. Whole-command medians were 7.795s baseline and 7.898s candidate: no meaningful full-suite speedup is claimed; screen-spec medians improved about 30–60%, paying for stronger isolation. The first candidate run rebuilt its frontend cache.

The final tenfold full-suite stress run passed all 1,010 executions without skips, failures, or retries. Final dedicated menu repetitions passed 20/20. The cold-cache eight-worker full suite passed 101/101, covering the previously failing configuration. Build, check, and all 123 unit/script tests passed. No application visuals changed; screenshots are not required.

Work is committed in the bean workspace for review and has not been landed.
