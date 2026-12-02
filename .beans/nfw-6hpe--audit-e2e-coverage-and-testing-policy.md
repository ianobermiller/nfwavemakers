---
# nfw-6hpe
title: Audit E2E coverage and testing policy
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:14:29Z
updated_at: 2026-12-02T04:21:16Z
---

Review E2E coverage and implement the authorized consolidation and testing-policy changes.

- [x] Consolidate redundant browser tests and run backend-only cases once.
- [x] Update testing policy and add unit tests to landing verification.
- [x] Verify full suites and report exact before/after counts.

## Summary of Changes

Removed the body-visible routing smoke check and redundant forced-mobile auth check. Combined dashboard listing and feedback views into judge and student journeys, preserving direct URL coverage and all feedback assertions. Tagged five API/build-only scenarios for a browserless integration project instead of duplicating them across devices. The full test:e2e command still runs all projects.

Updated AGENTS.md, dispatch/landing instructions, workspace startup guidance, and README. Tests now use the lowest appropriate level; screenshots apply to visual/interaction changes. Added test:unit to landing verification and included the existing landing-script tests in that command. Added a unit-failure regression proving failed unit tests leave main unchanged and preserve the workspace.

Verification: npm run build and npm run check passed; all 111 unit/script tests passed; full browser/integration suite passed 113 cases with 9 skips, zero failures, and zero retries. The new unit-failure regression fails against the original landing script and passes against the updated script. Test listings decrease from 135 to 122 configured cases, eliminating 13 executions: eight through consolidation/removal and five through backend/build deduplication. Application unit coverage remains 99 cases; the unit command now also runs 12 landing-script cases. No UI implementation changed. Not landed.
