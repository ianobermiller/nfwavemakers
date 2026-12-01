---
# nfw-q0cn
title: Require working E2E tests when landing changes
status: completed
type: task
priority: normal
created_at: 2026-12-01T20:57:44Z
updated_at: 2026-12-01T21:07:44Z
---

Make the landing workflow run E2E tests successfully before advancing main, verify the workflow, and push the landed change.

## Implementation

- Landing now requires build, static checks, and the full E2E suite before fast-forwarding main.
- Added a landing regression case proving an E2E failure preserves main and the workspace.
- Fixed observed browser test races: handle the transient passkey prompt through a locator handler; scope notification draining to fixture recipients and process additional worker batches.
- Updated landing and workspace instructions.

## Summary of Changes

Landing now requires npm run test:e2e alongside build and static checks before main advances. Updated workflow documentation and added an E2E-failure landing regression case. Stabilized demonstrated browser races by handling transient passkey dialogs, isolating manual retry from unrelated realtime updates, and draining notification batches for fixture recipients only.

Validation: production build and static checks passed; all 11 landing regression tests passed; the full browser suite passed without retries (108 passed, 9 intentional skips).
