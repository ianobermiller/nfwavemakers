---
# nfw-q064
title: Unify admin ballots table and filters
status: completed
type: feature
priority: normal
created_at: 2026-12-02T04:54:13Z
updated_at: 2026-12-02T13:54:13Z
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

## Shared segmented control

- [x] Extract the Speech/Debate appearance into a shared control and migrate both admin toggles.
- [x] Preserve keyboard selection, verify desktop/mobile behavior, and inspect dark screenshots.

### Shared control summary

Added a generic SegmentedControl that owns the Speech/Debate appearance, equal-sized options, radio semantics, and roving keyboard focus. Migrated both admin toggles and deleted UserListToggle. Aligned users search height with the control. Updated browser coverage for radio semantics and arrow/Home/End selection, and inspected dark screenshots for all five user states and both ballot states on desktop/mobile. Build and check pass, all 111 unit tests pass, and all 77 E2E tests pass.

## Ballot actions menu and local preview

- [x] Move ballot deletion into an ellipsis menu and verify delete/undo.
- [x] Run required checks, inspect dark screenshots, and leave a workspace dev server running.

### Ballot menu summary

Moved Delete into a Radix popover menu behind each ballot row's ellipsis button. Narrowed the actions column and verified menu visibility, Escape/focus return, delete, and undo on desktop/mobile. Inspected dark-mode menu screenshots. Build, check, all 111 unit tests, and all 77 E2E tests pass. Workspace Vite server is running at http://127.0.0.1:5174/admin-ballots and responds HTTP 200; it uses the usual PocketBase backend.

## Common searchable user selector correction

- [x] Reuse the common picker for the ballot user filter and give the shared component a user-oriented name.
- [x] Record the reuse rule, prove search regression coverage, and verify the running preview.

### Searchable user picker and row presentation summary

Renamed the common StudentPicker to UserPicker, migrated all callers, and replaced the ballot filter's native Select with it. Preserved student-specific copy while adding All users clearing and avatars to the filter. Corrected duplicate accessible option names. Recorded the mandatory common searchable picker rule in AGENTS.md. The search regression fails on the previous native dropdown and passes for matching, no results, selection, and clearing on desktop/mobile.

Reused a shared vertical KebabIcon across admin menus and centered the ballot trigger icon; browser checks verify both axes. Debate rows now use the established abbreviated team formatter with periods and a vs separator, verified with four participants grouped by side.

Build/check, all 111 unit tests, and all 77 E2E tests pass. Inspected dark screenshots of search results, no results, selected users, team rows, and the menu. Preview remains running at http://127.0.0.1:5174/admin-ballots; UserPicker module responds HTTP 200.
