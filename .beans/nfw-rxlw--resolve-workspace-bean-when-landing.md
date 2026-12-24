---
# nfw-rxlw
title: Resolve workspace bean when landing
status: completed
type: bug
priority: normal
created_at: 2026-12-24T06:03:43Z
updated_at: 2026-12-24T06:11:23Z
---

Fix the landing script to locate beans created only in their workspace tracker without a manual Beans override. Add regression coverage and run required verification.

Also allow ahead or divergent local main when creating a workspace, preserving local and remote history and updating workflow docs.

## Summary of Changes

- Landing resolves the bean from the workspace tracker, explicitly overriding inherited tracker paths; cleanup retries can use main after the workspace is removed.
- Workspace creation permits ahead or divergent local main with a notice and preserves local and remote history. Behind-only main still fast-forwards.
- Updated workflow documentation and regression coverage for workspace-only beans, tracker overrides, cleanup retries, and ahead/divergent main.
- Verified: build, check, all 127 unit tests, and all 101 E2E tests passed.
