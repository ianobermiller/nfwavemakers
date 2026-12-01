---
# nfw-5k77
title: Diagnose production ballots page code loading failure
status: completed
type: bug
priority: normal
created_at: 2026-12-01T21:59:49Z
updated_at: 2026-12-01T22:09:36Z
---

Fix the production ballots page showing Couldn’t load this page.

- [x] Reproduce the failure and identify the cached HTML response
- [x] Add failing hosting regression tests before fixing the worker
- [x] Verify build, code checks, and local Cloudflare HTTP behavior
- [x] Run the full end-to-end suite
- [x] Deploy and verify production headers and the dashboard in Chrome

## Cause

At 21:57:49 UTC on December 1, Chrome received the previous deployment HTML (index-DUMCmewH.js) at /assets/AdminDebateItem-69SNYiDe.js. Cloudflare Pages returned its SPA fallback with status 200 and Cache-Control public max-age=14400. Chrome cached that HTML as the script for four hours, causing MIME errors through ordinary reloads. Fetching that asset from the previous deployment 4324919c reproduces the same HTML. Bypassing the poisoned cache restored the dashboard, including subsequent ordinary reloads.

## Summary of Changes

The emitted Pages worker returns an uncached plain-text 404 when an asset path receives HTML. All HTML routes and error responses get Cache-Control no-store. Existing JavaScript retains its cache headers. Five regression tests exercise the emitted deployment worker, and pages:deploy now runs them before uploading.

Validation: npm run build and npm run check passed. Full E2E: 114 passed, 9 skipped. Cloudflare local runtime confirmed routing and headers. Production deployment c5eff1cd verified: /dashboard is 200 text/html with no-store; /assets/nfw-5k77-missing.js is 404 text/plain with no-store; the real AdminDebateItem script is 200 application/javascript. Chrome rendered the dashboard after deployment. Dark-mode screenshot: /private/tmp/nfw-5k77-dashboard-fixed.jpg.

Deployment: https://c5eff1cd.nfwavemakers.pages.dev (production branch main, source commit 2e94217). Source fix remains on bean/nfw-5k77 for landing through the repository workflow.
