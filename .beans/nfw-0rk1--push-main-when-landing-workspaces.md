---
# nfw-0rk1
title: Push main when landing workspaces
status: completed
type: task
priority: normal
created_at: 2026-12-24T05:53:57Z
updated_at: 2026-12-24T05:56:14Z
---

Make landing push main before cleanup and document retry and archive behavior.

Implemented pushing main to origin before workspace cleanup, including the already-landed retry path. Added real bare-remote tests for successful publishing, rejected pushes with retry, and non-fast-forward rejection. Updated AGENTS.md and landing/dispatch instructions. Verification in progress.

## Summary of Changes

Landing now pushes main to origin before removing its workspace and branch. A failed push leaves local main updated and preserves the workspace for retry; already-landed retries push again before cleanup. Agent and landing/dispatch instructions require publishing before archiving and prohibit force-pushing for recovery.

Verified: npm run build, npm run check, npm run test:unit (121 passed), and npm run test:e2e (101 passed). Regression tests cover publishing, rejected pushes with retry, and remote advancement without overwriting remote commits.
