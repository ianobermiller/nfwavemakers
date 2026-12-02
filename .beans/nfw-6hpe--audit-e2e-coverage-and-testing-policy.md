---
# nfw-6hpe
title: Audit E2E coverage and testing policy
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:14:29Z
updated_at: 2026-12-02T04:27:39Z
---

Review E2E coverage and implement the authorized consolidation and testing-policy changes.

- [x] Consolidate redundant browser tests and run backend-only cases once.
- [x] Update testing policy and add unit tests to landing verification.
- [x] Verify full suites and report exact before/after counts.

## Summary of Changes

Removed the body-visible routing smoke check and redundant forced-mobile auth check. Combined dashboard listing and feedback views into judge and student journeys, preserving direct URL coverage and all feedback assertions. Tagged five API/build-only scenarios for a browserless integration project instead of duplicating them across devices. The full test:e2e command still runs all projects.

Updated AGENTS.md, dispatch/landing instructions, workspace startup guidance, and README. Tests now use the lowest appropriate level; screenshots apply to visual/interaction changes. Added test:unit to landing verification and included the existing landing-script tests in that command. Added a unit-failure regression proving failed unit tests leave main unchanged and preserve the workspace.

Verification: npm run build and npm run check passed; all 111 unit/script tests passed; full browser/integration suite passed 113 cases with 9 skips, zero failures, and zero retries. The new unit-failure regression fails against the original landing script and passes against the updated script. Test listings decrease from 135 to 122 configured cases, eliminating 13 executions: eight through consolidation/removal and five through backend/build deduplication. Application unit coverage remains 99 cases; the unit command now also runs 12 landing-script cases. No UI implementation changed. Not landed.

## Focused mobile suite

- [x] Select responsive and touch scenarios; preserve desktop behavior coverage.
- [x] Update the mobile testing rule and documentation.
- [x] Run all required checks and report exact test counts.

## Summary of Changes: focused mobile suite

Mobile now selects @mobile-tagged tests only. Retained eight checks for club navigation, student picking, users/judges search touch targets, debates/ballots/users layouts, and a complete standalone ballot journey including sign-in, the point-guide dialog, saved-draft recovery, and submission. Updated AGENTS.md, README, and the E2E documentation to require a focused mobile suite and explain the current scope.

Compared before/after test lists: desktop remains exactly 59 configured cases and integration exactly five, with no changed test identities. Mobile decreases from 58 configured cases to eight. Full verification passed 71 cases (58 desktop, eight mobile, five integration), with the existing phone-only check skipped on desktop, zero failures, and zero retries. This removes 42 active executions from the preceding 113-case suite; configured entries decrease from 122 to 72. Build, check, all 111 unit/script tests, and git diff --check passed. No application UI changed; no screenshots required under the updated rule. Not landed.

## Remove device skips

- [x] Run the responsive ballot view on desktop as well as mobile; remove redundant device skip guards.
- [x] Verify the complete suite has no skipped tests.

## Summary of Changes: remove device skips

The only active skip was the phone-only ballot row-expansion/overflow scenario in the desktop project, not a known failing test. Enabled that scenario on desktop and renamed it to describe both viewports. Screenshot paths now include the project to avoid overwriting parallel artifacts. Removed all nine conditional device skip guards; the other eight were already redundant because project tags select the intended devices. Added a rule to use project filters/tags instead of runtime device skips.

Verification passed: build, static checks, all 111 unit/script tests, and all 72 browser/integration tests (59 desktop, eight mobile, five integration). Zero skips, failures, or retries. Source search found no remaining test.skip or test.fixme calls in e2e. No UI implementation changed. Not landed.
