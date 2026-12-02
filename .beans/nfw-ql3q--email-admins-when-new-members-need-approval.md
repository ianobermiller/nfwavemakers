---
# nfw-ql3q
title: Email admins when new members need approval
status: completed
type: feature
priority: normal
created_at: 2026-12-02T04:31:31Z
updated_at: 2026-12-02T04:37:20Z
---

Notify active club admins when a new member signs up and needs approval, with a link to review the account. Reuse reliable email delivery and verify signup, recipient eligibility, deduplication, and retries.

Notifications are queued when a verified student/parent completes their profile and awaits approval. Reuse the outbox, deduplicate by member and admin, and recheck source and recipient eligibility at delivery.

## Summary of Changes

Added signup notifications to the durable email outbox. Verified students and parents with a completed profile trigger one notification per active, approved, verified admin. Emails include the member name, email, role, and Manage Users link. Delivery retries SMTP failures and suppresses stale approvals, archived/deleted signups, and former admins.

Validation: npm run build, npm run check, 111 unit tests, and the full 74-test E2E suite passed. Real PocketBase/SMTP tests cover both signup completion orders, recipient eligibility, deduplication, retries, HTML escaping, and the email-to-approval journey. Dark mode email/review/approved screenshots captured.
