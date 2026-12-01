---
# nfw-5k77
title: Diagnose production ballots page code loading failure
status: in-progress
type: bug
priority: normal
created_at: 2026-12-01T21:59:49Z
updated_at: 2026-12-01T22:07:04Z
---

Investigate the production ballots page showing Couldn’t load this page and report the confirmed cause.

## Summary of Changes

Diagnosed the production failure without changing app code. Chrome reports AdminDebateItem-69SNYiDe.js was served as text/html, rejecting the dashboard dynamic import and producing RouteModuleError. Try again and a subsequent reload reproduced the error. Independent public HTTP retrieval returned 200 application/javascript for both Dashboard-DeK_4K5a.js and AdminDebateItem-69SNYiDe.js, so the immediate failure is confirmed but whether the incorrect HTML response originates in browser cache or a CDN edge remains unresolved. Reported findings to the user; no deployment performed.

## Fix in progress

Confirmed the cached response in Chrome: at 21:57:49 UTC, AdminDebateItem-69SNYiDe.js received the previous deployment HTML (index-DUMCmewH.js), status 200, and Cache-Control public max-age=14400. The response was replayed from memory cache on reload. Fetching that path on the previous deployment reproduces the exact HTML. Bypassing the browser cache restored the dashboard, and normal reload now works.

- [x] Reproduce the cache poisoning in Chrome and against the previous deployment
- [x] Add failing hosting regressions and fix the emitted worker
- [x] Verify build, code checks, and actual local Cloudflare HTTP responses
- [ ] Complete full end-to-end verification
- [ ] Deploy and verify production headers and dashboard
- [ ] Commit the fix and final evidence
