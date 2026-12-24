---
# nfw-w92y
title: Center shared more-action menu buttons
status: completed
type: bug
priority: normal
created_at: 2026-12-24T05:30:46Z
updated_at: 2026-12-24T05:36:46Z
---

Center the more icon on Manage Debates and consolidate all matching overflow action buttons onto one shared component. Verify affected states in dark mode and run required checks.

## Summary of Changes

- Added MoreActionsButton and reused it for debate, user, and ballot overflow menus, centering every icon within a 44px touch target.
- Added desktop and mobile regression coverage for icon geometry, menu opening, Escape, and focus restoration; captured dark mode closed/open states on all three screens.
- Updated AGENTS.md, issue-tracker docs, and dispatch instructions to create workspaces before new beans.
- Added workspace-first creation with remote fetch, safe fast-forward checks, and new beans created only inside worktrees; covered the workflow with real Git fixture tests.
- Validation: build, check, 119 unit tests, and all 83 E2E tests passed.
