---
# nfw-ccav
title: Speed up E2E with Flashwright defaults and cached setup
status: in-progress
type: task
priority: normal
created_at: 2026-12-02T04:16:09Z
updated_at: 2026-12-02T04:40:48Z
---

Compare current test infrastructure and recorded benchmark with Flashwright documentation; recommend further experiments without changing suite behavior.

## Summary of Changes

Reviewed runner configuration, isolated database fixtures, global setup, autosave tests, screenshot calls, prior benchmark report, and upstream Flashwright documentation. Recommended measuring optional explicit screenshot capture, worker counts, controlled browser clocks for timer behavior, animation waits, and setup caching. Distinguished existing recorded measurements from hypotheses; no application or test configuration changed.

## Implementation

- [ ] Enable Flashwright speed defaults and optional review screenshots.
- [x] Use controlled time for debounce tests and cache build/template inputs.
- [ ] Benchmark worker counts and complete checks plus dark screenshots.

## Five-second target

- [ ] Profile the reduced suite critical path and eliminate repeated fixture/startup work.
- [ ] Compare the resulting full suite against the same reduced baseline and aim for roughly five seconds without dropping coverage.
