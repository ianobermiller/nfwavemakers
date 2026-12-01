---
# nfw-cwq7
title: Make optional field hints visually secondary through a shared component
status: completed
type: task
priority: normal
created_at: 2026-12-01T17:58:35Z
updated_at: 2026-12-01T18:00:38Z
---

Introduce a shared field label component that gives optional hints secondary typography, migrate matching labels, and verify dark mode screenshots plus build and check.

## Summary of Changes

Added FieldLabel with a semibold title and smaller, normal-weight muted hints. Its optional prop renders Optional consistently. Migrated speech title, speech time, and rank to the component.

Verified npm run build, npm run check, and the speech draft/submission/feedback browser flow on desktop and mobile (2 passed). Inspected dark-mode screenshots for both viewports.
