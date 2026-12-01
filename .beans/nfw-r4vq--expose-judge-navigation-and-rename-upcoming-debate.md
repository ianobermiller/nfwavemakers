---
# nfw-r4vq
title: Expose judge navigation and rename upcoming debates
status: completed
type: task
priority: normal
created_at: 2026-12-01T23:25:01Z
updated_at: 2026-12-01T23:28:04Z
---

Rename judges’ Your Debates to Upcoming Debates and expose Judge Speech and Judge Debate as top-level navigation for non-admins. Tracked here because the repository workspace scripts require a root bean.

## Summary of Changes

- Renamed the assigned-debates heading to Upcoming Debates.
- Exposed Judge Debate and Judge Speech in ballot navigation for signed-in members; management links remain admin-only.
- Marked Judge Speech active in the speech editor and allowed navigation to wrap on phones.
- Verified build, check, and the full browser suite: 113 passed, 9 skipped, 1 autosave test passed on retry.
- Captured dark-mode desktop and mobile screenshots for admin, student, and judge navigation.
