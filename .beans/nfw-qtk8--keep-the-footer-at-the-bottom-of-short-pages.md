---
# nfw-qtk8
title: Keep the footer at the bottom of short pages
status: completed
type: bug
priority: normal
created_at: 2026-12-24T05:48:03Z
updated_at: 2026-12-24T05:49:41Z
---

Use a full-height page layout so the footer sits at the viewport bottom on short pages and follows content on long pages.

## Summary of Changes

Made SiteLayout a full-height flex column and allowed main content to fill spare space, keeping the footer at the viewport bottom on short pages and after content on long pages.

Verified desktop and mobile short/long page geometry and reviewed dark mode screenshots. npm run build, npm run check, all 119 unit tests, and all 101 E2E tests passed.
