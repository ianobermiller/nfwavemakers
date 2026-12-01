---
# nfw-7qd5
title: Disambiguate Debate Ballots from speech feedback
status: completed
type: task
priority: normal
created_at: 2026-12-01T14:56:02Z
updated_at: 2026-12-01T15:01:00Z
---

Rename My Feedback to Debate Ballots and audit app labels for consistent debate/speech terminology. Verify build, checks, and dark mode screenshots.

## Summary of Changes

Renamed My Feedback and judge history to Debate Ballots, made admin browsing All Debate Ballots, and standardized Speech Ballots. Disambiguated debate creation, submission, detail titles, empty states, and accessibility labels. Updated existing test selectors and history verification script.

Validation: npm run build and npm run check pass. Desktop/mobile dashboard and speech tests pass (12); admin browser tests pass (6, 4 intentional skips); debate/editor/routing tests pass (50, 1 skip, 1 retry). Serial history/loading/standalone rerun passes (14, 2 intentional skips), including the two mobile flows that needed retries under parallel load. Dark mode screenshots captured for student/judge/admin dashboards, empty states, admin tabs, debate forms and details, and speech feedback.
