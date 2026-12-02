---
# nfw-q064
title: Unify admin ballots table and filters
status: completed
type: feature
priority: normal
created_at: 2026-12-02T04:54:13Z
updated_at: 2026-12-02T05:09:49Z
---

Show admin ballots in one table with Speech/Debate toggles and a user filter; remove stranded grouping. Tracked at the repo root because workspace scripts require root tracker beans.

- [x] Replace grouping views with the unified table and filters.
- [x] Verify build, check, and unit tests.
- [x] Verify the full E2E suite and inspect dark-mode screenshots.

## Summary of Changes

Replaced admin ballot grouping tabs and the separate speech section with a single active table, Speech/Debate toggle buttons, and a user filter matching judges or speakers. Debate ballots share one paginated table regardless of debate linkage, with expandable feedback and delete/undo. Removed unused grouping APIs and updated browser coverage and page-title expectations.

Validation: build and check pass; all 111 unit tests pass; full E2E suite passes (76 passed, one existing admin-users test passed on retry). Inspected dark-mode desktop and mobile screenshots, including filters, feedback, empty results, retry, pagination, and undo.
