---
# nfw-qej0
title: Migrate all app styling to StyleX with screenshot parity
status: completed
type: task
priority: normal
created_at: 2026-12-24T06:01:06Z
updated_at: 2026-12-25T20:09:16Z
---

Replace Tailwind styling with StyleX throughout club and ballot screens. Capture deterministic before and after screenshots for every screen and key responsive/interactive state, preserve appearance, and pass build, check, unit and full E2E suites.

## Migration checklist

- [x] Capture and recheck deterministic desktop/mobile baselines in both themes for all routes and key states
- [x] Replace Tailwind utilities and shared class APIs with StyleX and typed style composition
- [x] Preserve rich-content typography, global reset, and older-browser CSS support
- [x] Resolve every screenshot difference and inspect dark-mode output
- [x] Pass build, check, unit tests, and full E2E suite
- [x] Document coverage and commit the completed migration


## Summary of Changes

- Migrated the entire React app to native StyleX composition; removed Tailwind, cnfast, and the custom style helper.
- Applied descriptive style names throughout, kept styles at file bottoms, consolidated safe shorthands, and introduced shared semantic light/dark color tokens.
- Decomposed About content into React components and preserved rich Markdown typography and older-browser CSS transforms.
- Verified 194 original-versus-migrated screenshots across desktop/mobile and both themes, including populated ballot screens, navigation, pickers, and dialogs. Retained 97 dark-mode renders in the review gallery.
- Build and static checks pass; all 121 unit tests and all 101 full-suite E2E tests pass.
- Added styling and visual regression documentation; committed the completed migration in this workspace.


## Adversarial review

- [x] Complete Terra adversarial review (Astra unavailable)
- [x] Fix all confirmed findings and validate regression coverage
- [x] Recheck visual parity and required suites, then commit fixes


### Review findings addressed

- Restored older-browser gradients and shadows without relying on @property registrations.
- Replaced generated translation variables with direct values and compatible transform fallbacks for dialogs and positioned controls.
- Added alpha-color fallbacks and converted semantic theme pairs to light-dark(), compiled for the existing browser targets.
- Made shared controls reject className and preserve dynamic StyleX variables when merging inline styles.
- Removed duplicate descendant rules, unused custom properties, and generated gradient scaffolding; reduced global CSS from 1,028 to 777 lines.
- Added targeted degraded-CSS browser coverage for hero contrast, semantic surfaces, shadows, and dialog positioning.


### Adversarial review verification

- Terra reviewed the migration and the fixes after Astra model access failed; all four confirmed findings are addressed.
- Build and static checks pass; 121 unit tests and 103 full-suite E2E tests pass, including the new degraded-CSS coverage in both themes.
- All 194 visual comparisons pass with unchanged original baselines and zero allowed pixel differences.
- Kept native root color-scheme behavior while compiling light-dark() into shared system-theme switches; this also preserves sticky-header avatar rasterization.
- Stabilized screenshot capture by waiting for header and Radix overlay geometry to settle across consecutive frames.
- Saved the updated gallery of all 97 dark-mode renders; no baseline images changed.


## Component-local styling follow-up

- [x] Move remaining About, schedule, spacing, divider, and table styling into StyleX
- [x] Apply StyleX typography to generated lesson markup and remove global descendant rules
- [x] Verify original screenshot parity and all required suites, then commit



### Component-local styling summary

- Moved all selected descendant rules into StyleX: About headings, paragraphs, program cards, FAQ answers and markers, fee spacing, schedules, shared table rows/cells, and skeleton spacing.
- Added LessonBody to apply native StyleX classes to Markdown and embedded raw HTML through the browser HTML parser, preserving existing markup without adding a dependency.
- Removed obsolete data styling hooks and 261 lines of global CSS; src/index.css is now 516 lines, down from 777.
- Added browser coverage for lesson typography in both themes and expanded fee FAQ typography/spacing on desktop and mobile; fixed the last fee item margin exposed by this coverage.
- Build and static checks pass; all 121 unit tests and all 109 full-suite E2E tests pass.
- Final visual run passed all 194 original screenshot comparisons together, with unchanged baselines and zero pixel tolerance. Earlier picker rasterization/positioning flakes passed on recheck.
- Saved and inspected 97 dark-mode app screenshots plus 12 additional loading, expanded-fee, and raw-HTML typography proofs.



## Independent value review

- [x] Have a subagent evaluate whether the component-local styling diff is worth keeping
- [x] Record the recommendation and concrete tradeoffs



### Independent value review outcome

- A read-only subagent reviewed 25297c6..c0e8100 and found no confirmed functional regressions.
- Keep the shared table primitives, semantic About typography components, and component-owned schedule/spacing styles: these give existing React elements clear styling owners.
- On maintenance alone, prefer a small scoped lesson stylesheet over LessonBody’s DOM parsing and class-injection loop. StyleX purity and a smaller global CSS file do not justify custom runtime machinery for Markdown typography.
- Recommendation: keep most of the diff, but simplify the lesson styling path. This review made no application changes; it records an architectural recommendation, not a demonstrated rendering or performance bug.
