---
# nfw-9lj7
title: Switch email sender to updates.nfwavemakers.com
status: completed
type: task
priority: normal
created_at: 2026-12-02T03:01:21Z
updated_at: 2026-12-02T03:09:00Z
---

Configure and verify updates.nfwavemakers.com in Resend and Cloudflare, update the application sender, and verify the resulting configuration.

## Summary of Changes

- Verified updates.nfwavemakers.com in Resend using DKIM TXT and DNS-only send/rsend CNAME records in Cloudflare.
- Confirmed the existing sending key permits all domains.
- Added and applied the sender migration to the live club PocketBase. Sender is NF Wavemakers <noreply@updates.nfwavemakers.com>; SMTP settings are preserved.
- Verified persisted settings, recorded migration, healthy club service (HTTP 200), and authenticated SMTP MAIL FROM (250 Accepted), without sending an email.
- Build and static checks passed; E2E: 116 passed, 9 skipped. A real PocketBase migration fixture confirmed the sender change preserves SMTP settings.
- Dark-mode screenshot: /private/tmp/nfw-email-domain/resend-verified.jpg.
- Live configuration is applied; repository migration awaits landing on bean/nfw-9lj7.
