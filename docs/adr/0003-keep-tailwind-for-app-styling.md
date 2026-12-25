# ADR-0003: Keep Tailwind for App Styling

**Status:** Accepted

## Context

We evaluated a full migration from Tailwind to StyleX to make the app easier for
coding agents to maintain. The owner does not routinely read the implementation,
so the relevant benefit is reliable, inexpensive future changes.

The migration preserved appearance in 194 exact screenshot comparisons across
light/dark themes and desktop/mobile viewports. That established visual parity,
but did not establish a maintenance benefit. Its roughly 12,000 added lines were
largely utility strings expanded into style objects; line count alone was not
the reason to reject it.

The larger cost was the additional machinery: compiler integration, semantic
theme variables, style composition APIs, browser compatibility handling, and
runtime HTML parsing/class injection to apply StyleX to lesson Markdown. We had
not identified a recurring problem with Tailwind that justified those costs.
An independent review supported keeping the component decomposition while
preferring scoped CSS over the lesson HTML transformation.

## Decision

Keep Tailwind as the app's styling system. Drop the StyleX migration and its
supporting dependencies, configuration, and runtime styling machinery.

Retain the About page React decomposition. Sections, cards, FAQ disclosures,
typography, and navigation links have explicit React owners and use the existing
Tailwind utilities. Replace the raw HTML injection and delegated click handler
without changing content, navigation, responsiveness, or appearance.

Continue to use shared controls and components to manage repeated styling.
Scoped CSS remains appropriate for generated Markdown/HTML; moving every rule
into JavaScript is not a goal.

## Consequences

- Future agents work with the existing Tailwind pipeline and component patterns.
- Some long utility strings remain. Extract meaningful components when they
  improve ownership or reuse, rather than replacing the styling system to
  shorten JSX.
- Visual parity is necessary for a styling refactor, but is not evidence that
  the refactor is worth maintaining.
- Revisit this decision only for a concrete recurring problem, with a scoped
  comparison showing that the maintenance benefit outweighs migration and
  tooling costs.
