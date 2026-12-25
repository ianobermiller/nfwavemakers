---
# nfw-qej0
title: Decompose About page into React components with Tailwind
status: completed
type: task
priority: normal
created_at: 2026-12-24T06:01:06Z
updated_at: 2026-12-25T20:21:39Z
---

Replace the About page raw HTML with small React components while keeping the existing Tailwind styling, content, routes, and appearance. The proposed StyleX migration was dropped after a maintenance-value review.

## Checklist

- [x] Restore the original Tailwind app, dependencies, and build configuration
- [x] Keep About sections, shared cards, FAQ items, typography, and links as React components
- [x] Remove migration-only application code and in-repository screenshot fixtures
- [x] Verify original screenshot parity and the required build, checks, unit, and full E2E suites
- [x] Commit the narrowed About-only change

## Summary of Changes

- Restored all non-About application files, dependencies, and build configuration to the original Tailwind version.
- Replaced raw HTML injection and delegated click handling with About React components and explicit routed links.
- Applied the original Tailwind utilities directly to component-owned elements, preserving light/dark and responsive behavior.
- Added focused browser coverage for FAQ spacing/markers, client navigation, browser Back, and external link attributes.
- Kept the full migration-era screenshot harness and baselines outside the PR; the final change retains only About code and focused tests.



### Validation progress

- Original screenshot baselines were preserved outside the PR. All 194 comparisons passed again against the cleaned-up Tailwind tree, with zero allowed pixel differences and no baseline updates.
- Build, static checks, and all 121 unit tests pass.


- Recorded the decision to keep Tailwind in docs/adr/0003-keep-tailwind-for-app-styling.md and linked it from README.md. The ADR distinguishes screenshot parity from architectural value and explains why component decomposition was retained.



### Final validation

- All 194 unchanged original screenshots match exactly across both themes and viewports.
- npm run build and npm run check pass; all 121 unit tests and all 107 full-suite E2E tests pass.
- Saved and inspected dark desktop/mobile proofs for every About section, open FAQs, and all 97 full-app dark-mode states outside the repository.
- Final scope contains the About React refactor, focused About browser tests, this bean, ADR-0003, and its README link. No StyleX dependencies, build changes, or unrelated application changes remain.
