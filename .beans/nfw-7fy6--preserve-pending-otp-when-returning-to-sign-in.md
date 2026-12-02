---
# nfw-7fy6
title: Preserve pending OTP when returning to sign-in
status: completed
type: bug
priority: high
created_at: 2026-12-02T02:58:31Z
updated_at: 2026-12-02T03:02:55Z
---

Sending an OTP and returning to the form resets it to email entry. Previous related fix: ballots-8lle.

- [ ] Reproduce return/reload state loss
- [x] Fix pending OTP lifecycle and add regression coverage
- [x] Run required checks and capture dark mode screenshots

## Diagnosis

The old focus-refetch fix in ballots-8lle targeted Better Auth/Convex, which the app no longer uses. Current Auth stores the OTP identifier and panel only in component state. Browser navigation/reload deterministically resets verification to email entry; focus alone does not reproduce the reset.

Pending email and OTP identifier now live in tab-scoped sessionStorage and restore on mount. The form uses a panel union that requires the email and OTP identifier in verification mode. Valid authentication clears pending state through AuthProvider, and changing email explicitly clears it. Passwords and entered codes are not persisted. Server-side OTP expiry remains authoritative.

## Summary of Changes

Persist the pending OTP identifier and normalized email in tab-scoped sessionStorage and restore the verification panel after navigation or reload. Clear it when authenticated or when switching email/sign-in method. Verification state is a discriminated union so the code step cannot exist without its OTP identifier.

Regression test failed before the fix at return navigation. Real PocketBase/SMTP end-to-end coverage now passes on desktop and mobile, including using the original emailed code after reload, cleanup after sign-in, and explicit abandonment across reloads. Dark screenshots: /tmp/nfw-7fy6-restored-{chromium,mobile}.png and /tmp/nfw-7fy6-reset-{chromium,mobile}.png.

Validation: npm run build and npm run check passed. npm run test:e2e exited successfully: 119 passed, 9 skipped, 1 flaky (unrelated public About navigation progressbar check, passed on retry). Local preview: http://localhost:5173/ballots. Not landed or deployed.
