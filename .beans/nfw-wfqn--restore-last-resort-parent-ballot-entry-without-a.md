---
# nfw-wfqn
title: Restore last-resort parent ballot entry without a debate
status: completed
type: feature
priority: normal
created_at: 2026-11-30T17:38:48Z
updated_at: 2026-11-30T17:54:42Z
---

Restore standalone parent ballot entry with subdued last-resort guidance. Verify saving, build/check, and dark-mode screenshots.

## Summary of Changes

Restored parent/admin ballot entry without a debate behind a collapsed dashboard disclosure, with admin-first and last-resort guidance. Reused scoring, autosave, local recovery, and submission; kept speaker ordering explicit and excluded duplicate student selections. Added a migration allowing approved verified parents/admins to create standalone ballots while preserving update protections and student restrictions.

Verified npm run build, npm run check, all 99 unit tests, and 8 desktop/mobile browser tests against disposable PocketBase, including four-speaker draft reload, submission/history, a fresh subsequent ballot, assigned-debate locking, and student API denial. Captured dark-mode screenshots for collapsed/expanded dashboard, standalone empty/ready/read-only forms, submission history, and assigned debates. Backend migration must ship with the frontend.

Follow-up: render standalone submitted cards with the same team, avatar, judge, event, date, and winner presentation as debate cards, using ballot speaker evaluations.

Submitted-card follow-up complete: standalone ballots now use the shared debate card presentation with speaker teams in speaking order, avatars, judge, submission date, event, and winner. History loads speaker evaluations in a single batch only for cards missing a debate; linked debate cards still avoid evaluation requests. Removed the minimal date/result-only fallback. Verified build/check, standalone reload and four-speaker submission on desktop/mobile, and dashboard pagination/preloading: 14 browser tests passed, 2 intentionally skipped. Updated dark-mode submitted-card screenshots.
