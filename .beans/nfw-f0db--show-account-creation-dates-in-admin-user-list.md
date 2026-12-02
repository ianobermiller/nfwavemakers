---
# nfw-f0db
title: Show account creation dates in admin user list
status: completed
type: feature
priority: normal
created_at: 2026-12-02T03:02:55Z
updated_at: 2026-12-02T03:09:45Z
---

Confirm stored user creation timestamps and display them in the admin list. Verify checks and capture dark mode screenshots.

## Summary of Changes

Exposed the existing PocketBase user creation timestamp and displayed it beneath each email in all five admin user tabs. Dates use the browser locale, with full local date and time on hover and an unavailable label for missing timestamps.

Verified npm run build, npm run check, and npm run test:e2e (118 passed, 9 skipped). Added desktop and mobile browser coverage against real local PocketBase records and captured dark mode screenshots for every tab.
