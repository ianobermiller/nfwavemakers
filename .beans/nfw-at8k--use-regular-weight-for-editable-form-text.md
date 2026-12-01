---
# nfw-at8k
title: Use regular weight for editable form text
status: completed
type: bug
priority: normal
created_at: 2026-12-01T16:05:16Z
updated_at: 2026-12-01T16:07:54Z
---

Check bold text on the speech screen and shared form controls. Fix unintended bold editable text and verify affected states in dark mode.

## Summary of Changes

Set shared Input, Select, and Textarea controls to regular font weight so nested semibold labels do not make entered text bold. Added speech screen browser assertions for regular control text and semibold labels. Confirmed the new assertion fails with weight 600 before the fix and passes with weight 400 after it. Build, check, and all six desktop/mobile speech tests pass; dark mode screenshots captured for blank, validation, platform, and Duo states.
