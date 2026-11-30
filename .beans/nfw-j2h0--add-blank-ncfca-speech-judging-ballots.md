---
# nfw-j2h0
title: Add blank NCFCA speech judging ballots
status: completed
type: feature
priority: normal
created_at: 2026-11-30T17:39:57Z
updated_at: 2026-11-30T17:54:31Z
---

Allow parents and judges to open a blank speech ballot without a scheduled speech. Use official NCFCA event categories, rubrics, and judging guidance. Support saving, submission, and student feedback access.

- [x] Inspect ballot architecture and verify NCFCA sources
- [x] Implement standalone speech ballots and access rules
- [x] Verify build, check, behavior, and dark mode screenshots
- [x] Complete bean and commit changes

## Summary of Changes

Added a blank speech ballot entry point for parents and admins, all ten NCFCA 2026–27 events grouped into their three categories, event-specific five-criterion rubrics and guidance with official source links, Duo student selection, time and script metadata, optional practice rank, browser recovery, server drafts, final submission, and student/admin feedback history. Added a dedicated speech_ballots collection with membership/ownership rules, submitted-only student access, immutable submissions, and server validation.

Verification: npm run check and npm run build pass. Six speech browser/API tests pass across desktop and mobile. Seven existing dashboard-history and ballot-loading tests pass. Dark mode screenshots cover blank form, saved scoring form, interpretation scoring, validation, history, and student feedback; mobile layout was also reviewed.

Sources: https://ncfca.org/resources/ballots-samples-all-events/ and https://ncfca.org/judge/speech/judge-prep/ (verified November 30, 2026).

Deployment requires the new PocketBase migration and speech_ballots.pb.js hook alongside the frontend.

## Subtitle refinement

- [x] Put both time/rank subtitles directly below their labels and above the controls, with smaller, dimmer, regular-weight text.
- [x] Verify checks and dark mode screenshots.

Subtitle refinement verified: build and check pass; all six speech desktop/mobile tests pass. Reviewed dark mode screenshot with both subtitles above their controls and dimmer than the main labels.
