---
# nfw-ada2
title: Explore responsive tables for debates, ballots, and users
status: completed
type: task
priority: normal
created_at: 2026-12-02T03:14:37Z
updated_at: 2026-12-02T04:49:42Z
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

### Filtered user lists and rebase integration

Rebased onto current main, preserving account creation dates and the Team Policy-only missing-partner rule. Role labels appear only in the mixed Pending and Archived views. Students show their category without the redundant Student badge; Parents/Admins omit the details column unless a status needs attention. Email/date remain on one line with truncation to keep mobile action menus visible.

Integrated the layout test with isolated fixtures and removed duplicate passkey dismissal that could wait on an already-closed prompt. Updated legacy card selectors to table rows. Added coverage and dark-mode screenshots for all five user views on desktop/mobile. Build and code checks passed; full suite: 130 passed, 9 skipped. Landing remains paused for review.

Pending tables reserve enough action-column width to keep Approve buttons readable. Rechecked build, code checks, and full suite: 130 passed, 9 skipped.

### Created column

Moved creation dates out of the email line into a dedicated Created column in every user view. Dates wrap within their column on mobile, and names wrap at word boundaries. Kept the localized date, machine-readable datetime, and full timestamp tooltip.

Build and code checks passed. Full suite: 130 passed, 9 skipped. Final focused user/layout checks: 8 passed across desktop and mobile. Refreshed screenshots for all five tabs. Still unlanded for review.

### Partner placement and hierarchy

Moved debate partner information from the name/email cell beneath the student category. Categories use stronger semibold text; partner details use muted italic text. Preserved the rule that only Team Policy students show a missing-partner message, while existing partner assignments remain visible. Updated visual fixtures to show a linked partnership.

Build and code checks passed; full suite: 130 passed, 9 skipped. Final desktop/mobile partner screenshots passed. Still unlanded for review.

### Partner copy and column priority

Removed partner italics and the Partner: prefix. Assigned partners display their name; unset partners read No Partner. Moved Created after Category/Type as the last data column, keeping actions at the far right. Updated assertions for the new order and copy.

Build and code checks passed; full suite: 130 passed, 9 skipped. Dark-mode screenshots refreshed for all user tabs on desktop and mobile. Still unlanded for review.

Landing integration: rebased onto the latest main, preserving newer speaker-guide test coverage and signup notification work. Adapted table assertions to the newer tagged test format and opted responsive table checks into the mobile project.
