---
# nfw-5h0r
title: Skip passkey setup prompt for accounts with saved passkeys
status: completed
type: bug
priority: normal
created_at: 2026-12-02T02:59:22Z
updated_at: 2026-12-02T03:07:03Z
---

OTP sign-in offers “Sign in faster next time” even when the account already has a passkey.

- [ ] Reproduce with an existing passkey
- [x] Check saved passkeys before offering setup
- [x] Verify checks and dark mode screenshots

## Summary of Changes

The prompt checked browser support without checking saved account passkeys. It now waits for listPasskeys and opens only for an empty list; lookup failures skip the optional prompt.

Added a real OTP/WebAuthn browser regression covering no passkey, an existing passkey, and failed lookup on desktop and mobile. Confirmed failure before the fix. Build and check pass. Full browser suite: 116 passed, 9 skipped, 2 passed on retry; after waiting for dashboard readiness, the new regression passed both projects without retries. Dark mode screenshots captured and inspected in /tmp/nfw-5h0r-*.png.

Landing verification exposed a remount race when consuming an empty-list offer before dismissal. Keep that offer pending until dismissal, preserving the original lifecycle; consume only skipped offers during the check.
