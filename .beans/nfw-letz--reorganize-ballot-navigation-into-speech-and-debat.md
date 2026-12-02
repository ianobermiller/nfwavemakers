---
# nfw-letz
title: Reorganize ballot navigation into Speech and Debates
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:44:20Z
updated_at: 2026-12-02T04:47:51Z
---

Put Speech first with Speech Ballots and Judge a speech; keep Upcoming and Previous in Debates; rename the admin panel Manage Debates. Verify all required checks and capture dark mode screenshots.

## Summary of Changes

- Put Speech first and added its own page containing Speech Ballots and Judge a speech.
- Kept upcoming debates and debate ballot history together under Debates.
- Renamed the admin navigation entry Manage Debates.
- Kept Speech selected for speech forms and feedback, and return there after submission.
- Updated existing browser journeys and enabled mobile navigation coverage.

Validation: npm run build, npm run check, 111 unit tests, and the full 77-test E2E suite passed (one debate-loading test passed on retry). Inspected dark mode desktop and mobile screenshots for Speech, Debates, and Manage Debates.
