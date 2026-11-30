---
# nfw-wfqn
title: Restore last-resort parent ballot entry without a debate
status: completed
type: feature
priority: normal
created_at: 2026-11-30T17:38:48Z
updated_at: 2026-11-30T17:45:21Z
---

Restore standalone parent ballot entry with subdued last-resort guidance. Verify saving, build/check, and dark-mode screenshots.

## Summary of Changes

Restored parent/admin ballot entry without a debate behind a collapsed dashboard disclosure, with admin-first and last-resort guidance. Reused scoring, autosave, local recovery, and submission; kept speaker ordering explicit and excluded duplicate student selections. Added a migration allowing approved verified parents/admins to create standalone ballots while preserving update protections and student restrictions.

Verified npm run build, npm run check, all 99 unit tests, and 8 desktop/mobile browser tests against disposable PocketBase, including four-speaker draft reload, submission/history, a fresh subsequent ballot, assigned-debate locking, and student API denial. Captured dark-mode screenshots for collapsed/expanded dashboard, standalone empty/ready/read-only forms, submission history, and assigned debates. Backend migration must ship with the frontend.
