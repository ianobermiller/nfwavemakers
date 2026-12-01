---
# nfw-etdc
title: Explore three consistent speech and debate ballot card designs
status: completed
type: task
priority: normal
created_at: 2026-12-01T21:44:32Z
updated_at: 2026-12-01T23:29:00Z
---

Create a throwaway dark-mode comparison of three speech/debate ballot card designs. Capture screenshots for selection; do not change production cards.

## Summary of Changes

Created a throwaway dark-mode design board with three consistent speech/debate card pairs: compact/date-first, participant-first, and a separate date rail. Added URL-based switching and keyboard cycling, and documented the pending design selection in prototypes/NOTES.md. Production cards are unchanged. Captured and visually inspected desktop and mobile screenshots; verified switching and mobile width. Build, type, lint, and unused-code checks pass.

Required end-to-end run completed: 110 passed, 9 skipped, 2 flaky dashboard preload tests passed on retry. No failing tests remain.

## Refinement from design feedback

Combined option 1’s prominent date with option 2’s larger speaker names and avatars. Moved the speech title below the speaker and placed the judge in a smaller muted footer without an avatar. Applied the same hierarchy to both card types. Updated the comparison board and notes; captured and inspected desktop and mobile screenshots. Build and code checks pass.

Refinement verification complete: required build and code checks passed; end-to-end suite finished with 112 passed and 9 skipped.

## Implementation

User selected the combined date-first and speaker-emphasized design and authorized applying it to the real speech and debate cards. Replace the throwaway prototype with the production implementation and capture real-app screenshots.

## Summary of Changes — Production implementation

Applied the selected design to the real speech and debate cards through a shared BallotCardDetails component: prominent date, larger speaker names and avatars, title below speakers, and a muted judge footer. Submitted ballots have matching status badges; speech drafts retain their Draft status. Debate results, action menus, expansion controls, and navigation remain available. Speech speaker photos now use the existing expanded user records without additional data requests. Removed the superseded prototype board. Captured and visually inspected real dashboard screenshots in dark mode at desktop and mobile widths, covering submitted speech, Duo draft, empty draft, and submitted debate cards. Verified that the speech card opens its submitted feedback.

Production verification complete: final npm run build and npm run check passed. Full end-to-end run passed with 114 tests and 9 skipped (including two temporary desktop/mobile capture scenarios, removed after screenshots). Screenshots: /tmp/ballot-card-designs/speech-chromium.png, debate-chromium.png, implemented-mobile.png. Implementation is committed in the bean workspace and has not been landed.

## Avatar size refinement

Reduced the shared speech/debate speaker avatars from 32px to 20px and reduced their stack overlap from 8px to 4px. Kept speaker names prominent. Captured real dark-mode speech and debate card screenshots at desktop and mobile widths; build and code checks pass.

Avatar refinement verification complete: build and code checks passed; full end-to-end suite finished with 113 passed, 9 skipped, and 3 passing on retry. Inspected dark-mode desktop/mobile screenshots for both card types. Removed the temporary capture scenario.

## Judge typography refinement

Separated the Judge/Judges label from the names in the shared card footer. The label retains its muted treatment; names now use medium weight and stronger slate contrast in light and dark themes. Verified dark-mode screenshots for speech and debate cards at desktop/mobile widths. Build and code checks pass.

Judge typography verification complete: build and code checks passed; end-to-end suite finished with 116 passed and 9 skipped. Removed the temporary capture scenario. Screenshots: /tmp/ballot-card-designs/judge-speech-chromium.png and judge-debate-chromium.png, with matching mobile captures.
