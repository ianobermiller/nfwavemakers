---
# nfw-etdc
title: Explore three consistent speech and debate ballot card designs
status: completed
type: task
priority: normal
created_at: 2026-12-01T21:44:32Z
updated_at: 2026-12-01T22:07:10Z
---

Create a throwaway dark-mode comparison of three speech/debate ballot card designs. Capture screenshots for selection; do not change production cards.

## Summary of Changes

Created a throwaway dark-mode design board with three consistent speech/debate card pairs: compact/date-first, participant-first, and a separate date rail. Added URL-based switching and keyboard cycling, and documented the pending design selection in prototypes/NOTES.md. Production cards are unchanged. Captured and visually inspected desktop and mobile screenshots; verified switching and mobile width. Build, type, lint, and unused-code checks pass.

Required end-to-end run completed: 110 passed, 9 skipped, 2 flaky dashboard preload tests passed on retry. No failing tests remain.

## Refinement from design feedback

Combined option 1’s prominent date with option 2’s larger speaker names and avatars. Moved the speech title below the speaker and placed the judge in a smaller muted footer without an avatar. Applied the same hierarchy to both card types. Updated the comparison board and notes; captured and inspected desktop and mobile screenshots. Build and code checks pass.

Refinement verification complete: required build and code checks passed; end-to-end suite finished with 112 passed and 9 skipped.
