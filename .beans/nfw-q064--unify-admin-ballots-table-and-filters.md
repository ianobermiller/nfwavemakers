---
# nfw-q064
title: Unify admin ballots table and filters
status: completed
type: feature
priority: normal
created_at: 2026-12-02T04:54:13Z
updated_at: 2026-12-02T13:41:12Z
---

Show admin ballots in one table with Speech/Debate toggles and a user filter; remove stranded grouping. Tracked at the repo root because workspace scripts require root tracker beans.

- [x] Replace grouping views with the unified table and filters.
- [x] Verify build, check, and unit tests.
- [x] Verify the full E2E suite and inspect dark-mode screenshots.

## Summary of Changes

Replaced admin ballot grouping tabs and the separate speech section with a single active table, Speech/Debate toggle buttons, and a user filter matching judges or speakers. Debate ballots share one paginated table regardless of debate linkage, with expandable feedback and delete/undo. Removed unused grouping APIs and updated browser coverage and page-title expectations.

Validation: build and check pass; all 111 unit tests pass; full E2E suite passes (76 passed, one existing admin-users test passed on retry). Inspected dark-mode desktop and mobile screenshots, including filters, feedback, empty results, retry, pagination, and undo.

## Toggle layout correction

- [x] Match toggle and filter heights and alignment; keep button bounds stable when switching.
- [x] Verify the layout and capture corrected dark-mode screenshots.

### Toggle correction summary

Both toggle states now use sized button variants with equal-width grid cells. The toggle group and filter are explicitly 48px tall, and the filter label has no bottom margin. Browser geometry assertions reproduced the original 44px/48px mismatch and now pass on desktop and mobile, including unchanged button bounds when switching in both directions. Inspected close-up dark-mode screenshots of both selected states. Build, check, 111 unit tests, and all 77 E2E tests pass.

### Filter label refinement

Removed the visible User label while preserving its screen-reader label. Toggle and filter alignment remains verified. Build, check, all 111 unit tests, and all 77 E2E tests pass; inspected updated dark-mode screenshots of both toggle states.
