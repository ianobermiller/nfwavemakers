---
# nfw-she6
title: Announce January 12 club meeting
status: completed
type: task
priority: normal
created_at: 2026-12-16T02:49:04Z
updated_at: 2026-12-16T12:48:18Z
---

Reuse the dismissible club announcement to show that the next club is January 12, 2027. Update expiry and dismissal behavior, verify checks, and capture dark mode screenshots.

## Summary of Changes

Reused the dismissible club banner to announce Tuesday, January 12, 2027. Updated the meeting-day headline, Eastern-time expiry, and date-specific dismissal key. Updated date-boundary unit coverage.

Verified npm run build, npm run check, npm run test:unit (116 passed), and npm run test:e2e. Browser verification covered desktop/mobile layouts, remembered dismissal, independence from the old notice, the meeting-day headline, and expiry. Captured dark mode screenshots.

Updated the banner heading to "Merry Christmas!" at the user’s request, keeping the January 12 meeting note underneath. Reverified build, static checks, all unit tests, and full E2E suite; captured updated desktop and mobile dark mode screenshots.
