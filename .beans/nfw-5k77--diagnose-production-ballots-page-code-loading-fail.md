---
# nfw-5k77
title: Diagnose production ballots page code loading failure
status: completed
type: bug
priority: normal
created_at: 2026-12-01T21:59:49Z
updated_at: 2026-12-01T22:01:37Z
---

Investigate the production ballots page showing Couldn’t load this page and report the confirmed cause.

## Summary of Changes

Diagnosed the production failure without changing app code. Chrome reports AdminDebateItem-69SNYiDe.js was served as text/html, rejecting the dashboard dynamic import and producing RouteModuleError. Try again and a subsequent reload reproduced the error. Independent public HTTP retrieval returned 200 application/javascript for both Dashboard-DeK_4K5a.js and AdminDebateItem-69SNYiDe.js, so the immediate failure is confirmed but whether the incorrect HTML response originates in browser cache or a CDN edge remains unresolved. Reported findings to the user; no deployment performed.
