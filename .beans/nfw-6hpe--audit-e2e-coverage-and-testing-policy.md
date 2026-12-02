---
# nfw-6hpe
title: Audit E2E coverage and testing policy
status: completed
type: task
priority: normal
created_at: 2026-12-02T04:14:29Z
updated_at: 2026-12-02T04:15:46Z
---

Review E2E coverage, duplication, existing lower-level tests, and verification rules. Recommend consolidation and a concrete testing policy based on repository evidence.

## Summary of Changes

Audited Playwright configuration, 19 E2E specs, real PocketBase fixtures, existing unit tests, and landing requirements. Playwright lists 135 configured cases before runtime skips. All 99 unit tests passed. No application, test, or policy files changed.

Recommend removing the body-visible routing smoke check and redundant mobile auth check; consolidating dashboard-to-feedback journeys while preserving direct-link coverage; moving API-only authorization and notification delivery cases to a once-per-suite real PocketBase integration project; and retaining browser coverage for authentication, submission, realtime, loading/recovery, and responsive interaction. Prefer unit coverage for pure logic. Add unit tests to the automated landing gate, keep full E2E at landing initially, and scope screenshots to visual changes.

Full E2E was not run for this audit. Test listing succeeded with explicit mail ports after a sandbox port restriction.
