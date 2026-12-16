---
# nfw-she6
title: Announce January 12 club meeting
status: completed
type: task
priority: normal
created_at: 2026-12-16T02:49:04Z
updated_at: 2026-12-16T12:53:21Z
---

Reuse the dismissible club announcement to show that the next club is January 12, 2027. Update expiry and dismissal behavior, verify checks, and capture dark mode screenshots.

## Summary of Changes

Reused the dismissible club banner to announce Tuesday, January 12, 2027. Updated the meeting-day headline, Eastern-time expiry, and date-specific dismissal key. Updated date-boundary unit coverage.

Verified npm run build, npm run check, npm run test:unit (116 passed), and npm run test:e2e. Browser verification covered desktop/mobile layouts, remembered dismissal, independence from the old notice, the meeting-day headline, and expiry. Captured dark mode screenshots.

Updated the banner heading to "Merry Christmas!" at the user’s request, keeping the January 12 meeting note underneath. Reverified build, static checks, all unit tests, and full E2E suite; captured updated desktop and mobile dark mode screenshots.

Styled the Christmas banner with an evergreen background, cream serif greeting, gold stars, holly sprigs, subtle snow dots, and a candy-cane stripe. Kept the date together on narrow screens and maintained the accessible dismiss button and January 13 Eastern expiry.

Verified desktop, tablet, and 393px/320px mobile layouts in dark mode, with screenshots and persistent-dismissal check. Build, static checks, and 116 unit tests passed. Full E2E: 80 passed, one previously observed admin-table mobile flake failed; its isolated rerun passed.
