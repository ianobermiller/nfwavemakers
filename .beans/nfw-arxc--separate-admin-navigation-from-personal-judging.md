---
# nfw-arxc
title: Separate admin navigation from personal judging
status: completed
type: feature
priority: normal
created_at: 2026-12-01T14:44:42Z
updated_at: 2026-12-01T16:02:30Z
---

Promote Debates, Ballots, and Users into persistent admin-only navigation; keep personal judging separate. Verify build, checks, and dark mode screenshots.

## Summary of Changes

Added persistent admin-only Debates, Ballots, and Users navigation with active sections. Admins use the section navigation without back-arrow links; other roles retain their back links. Removed management cards and the admin upcoming-debate list from personal judging. Preserved admin route authorization and hid navigation from judges and students.

Verified npm run build, npm run check, and six Playwright desktop/mobile cases against throwaway PocketBase. Captured dark mode screenshots for personal judging, all three admin sections, debate forms, judges, and students.

Dashboard layout refinement: keep Your Debates visible even without assignments, group missing-debate help inside that section, remove the isolated divider and oversized empty spacing, and show explicit submitted-history empty copy. Build, check, and all six desktop/mobile browser checks pass; dark mode screenshots cover collapsed and expanded help for judges and admins.
