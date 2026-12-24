---
# nfw-qhq6
title: Replace loading text with delayed screen skeletons
status: completed
type: feature
priority: normal
created_at: 2026-12-24T05:28:13Z
updated_at: 2026-12-24T05:40:57Z
---

Use skeleton loaders across screens, suppress indicators for short waits, and verify loading behavior and dark mode states.


- [x] Replace remaining loading text with shared delayed skeletons
- [x] Delay route and authentication skeletons by 200 ms
- [x] Verify browser timing, recovery, and dark mode states
- [x] Run all required checks and commit the completed change


- [x] Match table placeholders to rendered columns, surfaces, and responsive visibility
- [x] Keep pagination skeleton rows inside existing tables
- [x] Align route fallback layouts with tables, public pages, sign-in, and forms

## Summary of Changes

Replaced screen and section loading text with accessible skeletons behind a shared 200 ms delay. Retained Suspense and transition-based navigation. Table skeletons reuse the rendered table surfaces, column definitions, widths, and responsive visibility; pagination inserts skeleton rows directly into existing tables. Route fallbacks now distinguish tables, public pages, sign-in, profiles, forms, and lesson editors.

Verification: build, check, 116 unit tests, and the full 98-test E2E suite pass. Browser checks cover the delay threshold, short waits, recovery, responsive Manage Debates columns, and dark mode screenshots.
