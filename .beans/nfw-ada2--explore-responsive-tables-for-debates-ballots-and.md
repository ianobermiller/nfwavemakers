---
# nfw-ada2
title: Explore responsive tables for debates, ballots, and users
status: completed
type: task
priority: normal
created_at: 2026-12-02T03:14:37Z
updated_at: 2026-12-02T04:15:06Z
---

Replace card lists with responsive tables and verify desktop and mobile dark mode layouts.

## Summary of Changes

Replaced debate, ballot, speech ballot, and user card lists with responsive semantic tables across admin screens and dashboards. Removed list avatars and debate-side colors; debate matchups stay on one line, with ellipsis for long teams on narrow screens. Preserved menus, undo, pagination, and keyboard expansion.

Verified production build and code checks. Full desktop/mobile suite: 122 passed, 9 skipped. Focused table checks passed on desktop, mobile, and 320px widths. Dark-mode screenshots captured for the main lists, expanded feedback, stranded ballots, and judge/student dashboards.

### Judge submission indicators

Removed the Status column from debate and speech ballot tables. Each judge now has an accessible submitted check or pending clock, also shown in mobile metadata, student feedback, and stranded ballot rows. Added a read-only PocketBase metadata view and migration so statuses exclude drafts and soft-deleted ballots without fetching private feedback. A missing metadata view shows unavailable rather than an incorrect pending status.

Verified mixed judges, draft/deleted ballots, live status changes, and anonymous access denial. Build and code checks passed; full end-to-end suite: 122 passed, 9 skipped. Final focused desktop/mobile screenshot checks passed. Migration included, not deployed.

### Icon placement

Moved judge submission icons before names throughout the shared component. Build and code checks passed; end-to-end suite: 122 passed, 9 skipped. Refreshed dark-mode desktop and mobile screenshots.

### Debate and speech row hierarchy

Removed event labels from debate rows. Speech rows now lead with the student name, followed by the title and event. Split speech Date and Judge into columns with shared widths and breakpoints matching debate tables; mobile keeps metadata beneath the student. Verified actual column alignment on desktop and tablet, plus mobile and 320px overflow checks.

Build and code checks passed. Full suite completed with 120 passed, 2 passed on retry, and 9 skipped. Final focused desktop/mobile checks passed and dark-mode screenshots were refreshed.
