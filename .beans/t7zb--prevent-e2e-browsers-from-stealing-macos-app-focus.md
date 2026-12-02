---
# t7zb
title: Prevent e2e browsers from stealing macOS app focus
status: completed
type: bug
priority: normal
created_at: 2026-12-02T03:13:13Z
updated_at: 2026-12-02T03:16:43Z
---

Investigate app focus loss during e2e runs, fix the browser launch configuration, and verify the suite and dark mode screenshots.

## Diagnosis

A macOS NSWorkspace activation monitor observed CoreServicesUIAgent taking focus when the installed Chrome channel launched headlessly. Both mobile projects explicitly selected that channel. No headed launches, bringToFront calls, or report-opening hooks were found. Native macOS activation has no portable test seam in the e2e suite; verify it with an external activation monitor.

## Summary of Changes

Removed the installed Chrome channel from both mobile Playwright projects, preserving Pixel 7 emulation while using the bundled headless shell. Added comments explaining the native focus issue.

Validation: npm run build and npm run check passed; npm run test:e2e finished with 120 passed and 9 intentional skips. Two repeated headless-shell launches produced no activation events; an additional 25-second monitor during the full suite also observed no activation events. Inspected dark mode mobile lesson and admin screenshots. Native activation was verified externally because the suite has no portable macOS focus assertion.
