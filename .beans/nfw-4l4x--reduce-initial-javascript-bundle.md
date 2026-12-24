---
# nfw-4l4x
title: Reduce initial JavaScript bundle
status: completed
type: task
priority: normal
created_at: 2026-12-24T05:54:12Z
updated_at: 2026-12-24T05:58:46Z
---

Replace cnfast with a shared cn helper; defer passkey UI and validation; isolate dashboard history cache invalidation; measure before and after bundles and verify behavior.

- [x] Replace cnfast with shared cn helper.
- [x] Defer passkey prompt and keep validation out of public entry.
- [x] Isolate dashboard history cache invalidation.
- [x] Verify build, checks, unit tests, E2E, and compare bundle sizes.


## Summary of Changes

- Replaced all 24 cnfast imports with the shared src/lib/cn.ts helper backed by clsx and tailwind-merge; removed cnfast from dependencies.
- Added a lightweight PasskeyOffer wrapper that loads the existing Radix prompt only for signed-in users with a pending offer. Moved offer scheduling/storage out of the prompt module.
- Separated OTP storage cleanup from Zod parsing so AuthProvider does not eagerly import validation.
- Extracted the dashboard history maps, session generation, and clearing into a module with type-only dependencies. Preserved eager cache clearing and generation invalidation for pending loads and same-user reauthentication.
- Added class override and cache invalidation unit coverage; extended the public-entry E2E test to assert the passkey prompt chunk is deferred.

### Bundle measurements

Fresh production builds before and after, using the same workspace and dependency lock except the requested class-helper replacement. Baseline: 0e8d3b9. Sizes are decimal kB; gzip uses Node gzipSync per emitted file. Initial includes the entry and all transitively static imports and CSS, excluding HTML, images, API responses, and transport headers.

| Asset | Before bytes | After bytes | Before gzip bytes | After gzip bytes |
| --- | ---: | ---: | ---: | ---: |
| Initial JavaScript | 392499 | 276847 | 120589 | 86296 |
| Global CSS | 90290 | 90290 | 15197 | 15197 |
| Initial JavaScript + CSS | 482789 | 367137 | 135786 | 101493 |
| All JavaScript chunks, including deferred routes | 696932 | 698086 | 229471 | 231005 |

Initial JavaScript gzip decreased 28.4%; initial JS + CSS gzip decreased 25.3%. All-route JavaScript gzip increased 1534 bytes (0.7%); the primary gain is deferring work until the relevant feature is needed. CSS is byte-identical.

### Verification

- npm run build: passed.
- npm run check (TypeScript, lint, knip): passed.
- npm run test:unit: 121 passed; focused new unit tests also passed after final test-only cleanup.
- Full E2E_SCREENSHOTS=1 npm run test:e2e: 101 passed, including integration/mobile projects and passkey registration, OTP offers, existing-passkey suppression, and failed lookup behavior.
- Additional in-memory Vite module-graph audit: initial graph contains no cnfast, Zod, Radix dialog, PasskeyPrompt, passkeys data module, useDashboardHistory, or useAdminBallotQuery.
- git diff --check: passed.
- Reviewed dark mode screenshots: /tmp/nfw-4l4x-home.png and /tmp/nfw-4l4x-passkey.png.

The previously landed footer commits were pushed to origin/main as explicitly authorized. This implementation is committed on bean/nfw-4l4x and has not been landed.
