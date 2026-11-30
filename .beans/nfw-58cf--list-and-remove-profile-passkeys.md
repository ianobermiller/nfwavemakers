---
# nfw-58cf
title: List and remove profile passkeys
status: completed
type: feature
priority: normal
created_at: 2026-11-30T11:58:08Z
updated_at: 2026-11-30T12:03:57Z
---

Show saved passkeys in Profile and allow the signed-in user to remove individual credentials. Verify access isolation, profile states, build/check, and dark mode screenshots.

## Summary of Changes

- Added authenticated passkey list/removal endpoints exposing only credential summaries and restricting removal to the signed-in account.
- Profile now lists saved passkeys with dates and identifiers, confirms removal inline, refreshes after registration, and handles loading, empty, retry, and unsupported-browser states.
- Added desktop/mobile integration coverage using real WebAuthn virtual authenticators and a disposable PocketBase, including ownership isolation and removal from login options.
- Verified npm run build, npm run check, go test ./..., custom PocketBase build, and both Playwright projects. Dark mode screenshots captured for all affected states in /tmp/nfw-58cf-*.png.
- Deployment requires the updated custom PocketBase binary alongside the frontend.
