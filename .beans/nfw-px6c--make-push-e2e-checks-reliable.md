---
# nfw-px6c
title: Make push E2E checks reliable
status: completed
type: bug
priority: high
created_at: 2026-12-01T12:59:22Z
updated_at: 2026-12-01T13:04:17Z
---

Reproduce and fix the E2E failures blocking push.

- [x] Reproduce failing push checks and identify causes
- [x] Fix synchronization and isolation at the failing seams
- [ ] Verify E2E, build, check, and dark mode screenshots
- [x] Prepare verified fix for integration and push

## Diagnosis

Saved main-checkout failures expected 401 but received 404 from /api/passkey/list on both browsers. Freshly built workspace passes all 99 active tests. Copying the old main-checkout binary into the workspace reproduces the exact failure without retries. local-pocketbase.mjs skips compilation whenever the ignored binary exists.

## Implementation

Always invoke make build unless POCKETBASE_BIN is explicitly supplied. Use a unique OS temporary database directory per runner, link real hooks/migrations, and remove the directory on exit. Keep first-attempt failure traces and screenshots, with dark mode as the test default.

## Verification

- Original stale-binary passkey failure reproduced with retries disabled; same test passes after runner rebuild.
- Build and check pass.
- Real concurrent-runner probe confirms independent databases and removal of both directories on SIGTERM.

## Summary of Changes

Fixed the actual push blocker: the E2E runner now rebuilds the custom PocketBase instead of silently serving stale routes. Each run receives a fresh isolated database and cleans it up on exit. Playwright retains traces and screenshots from the first failing attempt and defaults to dark mode.

Validation: all 99 active E2E tests pass with retries disabled (8 existing skips); build and check pass. The stale binary reproduces the old 401/404 failure before the fix, and is rebuilt successfully afterward. A separate forced failure confirms trace.zip and screenshot artifacts are retained. Concurrent runner probe confirms database isolation and shutdown cleanup. Dark desktop/mobile passkey screenshots captured and inspected.
