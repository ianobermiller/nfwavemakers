---
# nfw-fhpm
title: Match user picker avatar and input sizing
status: completed
type: bug
priority: normal
created_at: 2026-12-02T04:15:05Z
updated_at: 2026-12-02T04:19:45Z
---

Reduce avatar sizing in user pickers so selected values align with standard form inputs. Verify build, checks, end-to-end suite, and dark mode screenshots.

## Summary of Changes

Kept the selected avatar at 32px with tighter spacing: 6px from the input edge and 6px before the name. The input remains 48px tall, matching standard form inputs. Verified desktop and mobile dark mode screenshots and measured heights in the running app. Build and static checks passed; end-to-end suite plus temporary visual checks passed (128 passed, 9 skipped). Removed the temporary visual checks after capture.
