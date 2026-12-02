---
# nfw-y7z0
title: Show passkey provider names
status: completed
type: feature
priority: normal
created_at: 2026-12-02T03:01:30Z
updated_at: 2026-12-02T03:05:39Z
---

Replace random passkey identifier labels with provider names derived from stored AAGUIDs, including an unknown-provider fallback. Verify backend, frontend, and dark mode states.

## Summary of Changes

Replaced random passkey ID labels with provider names derived from stored authenticator AAGUIDs. Bundled the public provider-name registry locally and added an Unknown provider fallback, including compatibility with older API responses. Existing saved credentials gain names without re-registration.

Verified npm run build, npm run check, go test ./..., and npm run test:e2e (116 passed, 9 skipped). Captured and inspected dark mode provider, fallback, confirmation, removal error, pending removal, removed, and unsupported-browser states on desktop and mobile.
