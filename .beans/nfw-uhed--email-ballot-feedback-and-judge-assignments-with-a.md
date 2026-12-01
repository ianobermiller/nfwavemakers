---
# nfw-uhed
title: Email ballot feedback and judge assignments with authenticated direct links
status: completed
type: feature
priority: normal
created_at: 2026-12-01T18:51:05Z
updated_at: 2026-12-01T20:57:36Z
---

Send participants feedback links after ballot submission and newly assigned judges links to judge their round. Use durable delivery with retries and duplicate prevention. Verify actual email content and deep links through authentication in an isolated local PocketBase, including dark-mode screenshots.

## Verification

- [x] Add transactional notification outbox, SMTP delivery, retries, and duplicate prevention.
- [x] Verify feedback and assignment links through password, OTP, profile setup, approval, and desktop passkey sign-in.
- [x] Verify existing ballot and speech flows; correct stale standalone dashboard wording assertion.
- [x] Finish queue recovery/suppression tests and inspect final dark-mode screenshots.
- [x] Run final build and check; commit the completed change.

## Summary of Changes

Added a server-only, transactional PocketBase outbox and minute-by-minute SMTP delivery for newly assigned judges and submitted debate, standalone debate, and speech ballots. Emails include public frontend links, HTML-escaped details, and plain-text alternatives. Delivery retries SMTP failures with backoff, leases pending work across concurrent workers, suppresses removed assignments/deleted sources/archived recipients, and preserves completed deliveries to prevent repeat emails from ordinary edits.

Added local SMTP capture and browser tests proving links through password, OTP, profile setup, approval, desktop passkeys, expired sessions, and denied access. Verified failed-batch rollback, partial delivery retry, concurrent cron runs, and expired lease recovery. Corrected the public Application URL in setup docs and one stale standalone dashboard text assertion.

Validation: npm run build, npm run check, 99 unit tests, and desktop/mobile notification plus existing ballot/speech/standalone browser flows passed. Nine notification browser cases passed; the mobile virtual-passkey case is intentionally skipped. Dark screenshots are /tmp/nfw-uhed-*.png. No production deployment or live email was performed.

## Landing verification

The full pre-push suite exposed an optional passkey offer covering the profile-gate assertion, plus an existing lesson test targeting an admin back button that the app no longer renders. Dismiss the optional prompt through a Playwright locator handler and use browser Back for lesson navigation, then rerun the full push checks.

## Landing verification result

The complete push checks now pass: 108 browser tests passed, 9 intentionally skipped, plus types, lint, and knip. Notification tests dismiss the optional passkey offer with a locator handler and clean up their sample ballots and accounts, so later admin deletion tests see only their own fixtures. The existing lesson test uses browser Back because admin pages intentionally omit the member back button.
