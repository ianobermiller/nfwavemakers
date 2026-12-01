---
# nfw-yvwf
title: Make speech ballot ratings optional
status: completed
type: task
priority: normal
created_at: 2026-12-01T21:04:33Z
updated_at: 2026-12-01T21:07:44Z
---

Allow speech ballots to submit without 1–5 rubric ratings. Verify validation, build/check, and dark mode UI.

## Summary of Changes

Made 1–5 speech rubric ratings optional in client and PocketBase submission validation and labeled them optional in the form. Updated existing browser/API coverage for unrated and partially rated submissions.

Verified npm run build, npm run check, and all six speech E2E tests on desktop/mobile. Captured dark mode editor and submitted feedback screenshots.

Additional request: make speech time optional while continuing the authorized land.

Speech time is also optional in client/server validation and labeled Optional. Nonempty times still require minutes:seconds. Verified all ten speech E2E tests after rebasing onto peer-ballot changes, including submission without time or ratings; refreshed dark mode screenshots.
