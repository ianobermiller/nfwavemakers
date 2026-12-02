---
# nfw-ada2
title: Explore responsive tables for debates, ballots, and users
status: completed
type: task
priority: normal
created_at: 2026-12-02T03:14:37Z
updated_at: 2026-12-02T03:31:26Z
---

Replace card lists with responsive tables and verify desktop and mobile dark mode layouts.

## Summary of Changes

Replaced debate, ballot, speech ballot, and user card lists with responsive semantic tables across admin screens and dashboards. Removed list avatars and debate-side colors; debate matchups stay on one line, with ellipsis for long teams on narrow screens. Preserved menus, undo, pagination, and keyboard expansion.

Verified production build and code checks. Full desktop/mobile suite: 122 passed, 9 skipped. Focused table checks passed on desktop, mobile, and 320px widths. Dark-mode screenshots captured for the main lists, expanded feedback, stranded ballots, and judge/student dashboards.
