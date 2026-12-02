---
# nfw-w951
title: Show site build timestamp in footer
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:35:20Z
updated_at: 2026-12-02T04:37:36Z
---

Add a friendly Site built timestamp captured at build time to the site footer. Verify checks and dark mode screenshots.

## Summary of Changes

- Added a build-time timestamp to the shared footer labeled “Site built”, formatted in the visitor’s local timezone.
- Scoped the account creation date E2E assertion to main content so the footer timestamp does not collide.
- Verified production build, static checks, all 111 unit tests, and all 72 E2E tests.
- Inspected desktop and mobile dark mode screenshots and confirmed timestamps remain unchanged after reload.
