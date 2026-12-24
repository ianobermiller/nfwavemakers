---
# nfw-es8l
title: Measure and improve Lighthouse scores
status: completed
type: task
priority: normal
created_at: 2026-12-24T06:00:32Z
updated_at: 2026-12-24T06:04:19Z
---

Measure production Lighthouse performance, accessibility, best practices, and SEO; implement measured improvements and verify before and after results.

## Summary of Changes

- Measured the public homepage with Lighthouse 13.9.1, including live production and local production-build audits.
- Improved local mobile accessibility from 90 to 100 and SEO from 83 to 100; retained performance and best practices at 100. Desktop after changes scores 100 in all four standard categories.
- Fixed public CTA/footer contrast and link identification, added meta description and real robots.txt, and set intrinsic logo dimensions.
- Documented reproducible audit commands and the distinction between local and deployed performance in docs/lighthouse.md.
- Verified build, static checks, 121 unit tests, and all 101 E2E tests. Captured desktop, mobile, and expanded navigation dark mode screenshots.
