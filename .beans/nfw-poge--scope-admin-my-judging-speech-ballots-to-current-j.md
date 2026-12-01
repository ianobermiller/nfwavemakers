---
# nfw-poge
title: Scope admin My Judging speech ballots to current judge
status: completed
type: bug
priority: normal
created_at: 2026-12-01T21:16:46Z
updated_at: 2026-12-01T21:22:26Z
---

On My Judging, admins should see only speech ballots they judged. Admin Ballots should show every speech ballot. Verify build, checks, end-to-end tests, and dark mode screenshots.

## Summary of Changes

- Filter admin My Judging speech ballots by the signed-in judge in the PocketBase query, with a separate live cache key.
- Show every speech ballot, including drafts, beneath the debate ballots on admin Ballots.
- Add desktop and mobile coverage for personal versus all-judge visibility and opening another judge’s feedback.
- Update the student feedback test to target its specific region.
- Verified npm run build, npm run check, and npm run test:e2e (114 passed, 9 skipped). Inspected dark mode screenshots on desktop and mobile.
