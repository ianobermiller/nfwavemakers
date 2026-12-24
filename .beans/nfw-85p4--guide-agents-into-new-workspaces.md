---
# nfw-85p4
title: Guide agents into new workspaces
status: completed
type: task
priority: normal
created_at: 2026-12-24T06:09:49Z
updated_at: 2026-12-24T06:11:27Z
---

Make workspace creation output and instructions tell any agent to move its working directory or attach its session to the new workspace before continuing.

## Summary of Changes

Updated workspace creation output for new and existing workspaces with an absolute path, a shell-quoted cd command, and agent-agnostic guidance to change working directory or attach the session before continuing. Updated AGENTS.md and the issue tracker guide to match.

Validation: npm run build, npm run check, npm run test:unit (123 passed), and npm run test:e2e (101 passed).
