---
# nfw-cwsm
title: Prevent layout flash when switching admin ballot grouping
status: completed
type: bug
priority: normal
created_at: 2026-12-01T23:25:35Z
updated_at: 2026-12-01T23:29:09Z
---

Switching By Debate / By Student replaces the list with a loading message and shifts the page. Preserve the displayed list while the next grouping loads, and verify both directions in dark mode.

## Summary of Changes

Keep the current grouping mounted and visible until the requested grouping finishes loading or returns an error. Pending views stay hidden, and the list region exposes its busy state. This also handles switching to Stranded.

Added a regression test that holds each grouping request open, verifies the previous cards remain visible at the same coordinates, and captures dark mode screenshots on desktop and mobile. Confirmed the test failed before the fix and passes afterward.

Validation: npm run build, npm run check, npm run test:e2e (116 passed, 9 skipped).
