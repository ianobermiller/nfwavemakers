---
# nfw-lojz
title: Add My Judging link to admin navigation
status: completed
type: task
priority: normal
created_at: 2026-12-01T21:13:52Z
updated_at: 2026-12-01T21:19:52Z
---

Add My Judging as the first admin navigation item, linking to the main judging page. Verify build, checks, end-to-end tests, and dark mode screenshots.

## Summary of Changes

- Added My Judging as the first admin navigation link to /dashboard.
- Highlighted My Judging on the dashboard and tightened mobile tab spacing.
- Updated the dashboard browser test to verify ordering, active state, and return navigation.
- Verified npm run build and npm run check. Full end-to-end suite exited successfully: 111 passed, 9 skipped, 1 flaky test passed on retry (unrelated debate request count).
- Reviewed dark mode desktop and mobile screenshots for Debates, Ballots, Users, and My Judging.
