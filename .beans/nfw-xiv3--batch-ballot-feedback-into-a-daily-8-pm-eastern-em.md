---
# nfw-xiv3
title: Batch ballot feedback into a daily 8 PM Eastern email digest
status: completed
type: feature
priority: normal
created_at: 2026-12-16T01:26:43Z
updated_at: 2026-12-16T01:34:19Z
---

Send one daily feedback digest per email address at 8 PM America/New_York, including speech and debate links. Keep judging assignments and signup approvals immediate. Preserve durable retries and suppress stale feedback. Verify scheduling across DST, batching, concurrency, and SMTP retries.

## Summary of Changes

- Combine speech and debate feedback into one durable digest per email address at 8 PM America/New_York, accounting for daylight saving time.
- Keep judging assignments and signup approvals immediate. Carry feedback arriving after delivery into the next daily digest.
- Preserve queue leases and SMTP retries; suppress deleted feedback and archived recipients, and regroup changed email addresses.
- Add the digest schema migration, schema replay support, and real PocketBase/SMTP coverage for batching, cutoff timing, DST, concurrency, retries, and delayed queue recovery.
- Verified: npm run build, npm run check, 116 unit tests, and all 81 E2E/integration tests passed. Inspected dark mode email screenshots.
- Implementation complete in the isolated worktree; not landed or deployed.
