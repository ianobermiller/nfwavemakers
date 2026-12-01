# Ballot card design exploration (nfw-etdc)

Question: How should speech and debate ballot cards share a visual language?

Run `npx vite --port 0` from this workspace, then open `/prototypes/ballot-cards.html` on the printed local URL. The floating switcher and left/right arrow keys select `?variant=A`, `B`, `C`, or `all`.

This is a throwaway, read-only HTML design board using illustrative content and the existing dark slate palette. It is outside the Vite production entry graph; no production cards or data flows change. A standalone comparison allows both card types to be evaluated side by side without auth or a particular dashboard role.

- A: Compact, date-first hierarchy close to the existing debate card. Recommended for continuity and density.
- B: Participant-first hierarchy, with date and judge in a footer.
- C: Separate date rail, with title leading the remaining content.

Refinement: the user prefers A’s prominent date and B’s stronger speaker emphasis. A now combines those preferences: bold date header, larger speaker avatars and names, speech title beneath, and a small judge-only footer. B and C remain available for comparison. Decision: awaiting review of the combined direction. Once selected, implement the chosen direction using the real React card components and remove this comparison board.

Verified in Chromium at desktop and mobile widths: three variants render; button switching updates the URL; keyboard navigation wraps; mobile layout fits the viewport. Dark-mode screenshots are in `/tmp/ballot-card-designs/`.
