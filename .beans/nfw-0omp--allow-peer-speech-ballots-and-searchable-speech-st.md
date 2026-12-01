---
# nfw-0omp
title: Allow peer speech ballots and searchable speech student selection
status: completed
type: feature
priority: normal
created_at: 2026-12-01T20:55:29Z
updated_at: 2026-12-01T20:59:19Z
---

Allow students to submit speech ballots for peers and reuse the searchable user picker in the speech form. Verify authorization, form behavior, build/check, and dark mode screenshots.

## Summary of Changes

- Enabled students to create, save, submit, and manage their own speech ballot drafts through the dashboard and API rules.
- Reused the searchable StudentPicker for solo and Duo speech forms; excluded self and duplicate Duo selections.
- Added backend validation against self-judging and a reversible API-rule migration.
- Verified npm run build, npm run check, and all 10 speech tests on desktop/mobile. Inspected dark mode dashboard, search, Duo, and feedback screenshots in /private/tmp/nfw-0omp-*.png.
