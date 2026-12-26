# GYAuth Pulse — Test Report

**Date:** 2026-12-26 · **Environment:** Windows, Node 24.22, Google Chrome (Playwright core 1.66.1).
**Scope:** local App verification. The GYAuth website source and its tests are private and are not part of this public repository.

| Suite | Command | Result | Evidence |
|---|---|---|---|
| Unit / logic — Vitest | `cd mobile/gyauth-pulse && npm test` | **12/12 passed** | console + `src/demoState.test.ts` |
| Browser interactions — Playwright | `npm run test:e2e` | **28/28 groups passed**, 0 runtime/console errors | `mobile/gyauth-pulse/test-results/e2e-results.json` |
| Responsive / dark / large text / a11y / PWA offline | `npm run test:responsive` | **20/20 passed**, 0 runtime errors | `mobile/gyauth-pulse/test-results/responsive-results.json` |

---

## 1. Vitest — demo logic and resources

`src/demoState.test.ts` (11 tests):

- Fresh state is onboarded=false with 4 fictional accounts, 2 pending requests, 3 processed, 4 activity entries; every email uses `.example`.
- `START_DEMO` persists through local storage reload; corrupt storage falls back safely.
- Only built-in samples can be added; unknown ids and duplicates are ignored; demo keys are visibly `DEMO-*` placeholders.
- Favorite toggle, rename trim/normalisation/empty rejection, delete; other samples unaffected.
- Demo code is deterministic within a 30 s window, changes in the next window, always six digits; grouping `123 456`.
- Approve resolves exactly once; second approve/deny is a no-op and does not add a second activity event.
- Deny stores its reason; simulate-expire works; `TICK` expires overdue pending requests only once.
- Device rename, remove non-current device, current device cannot be removed.
- Theme/language/text size/motion/notification/scenario/offline preferences all update persisted state.
- Reset restores fixtures and keeps onboarded=true; Replay welcome sets onboarded=false.
- All three dictionaries have identical key sets; Chinese/Malay strings differ from English; interpolation resolves `{service}`.

## 2. Playwright interaction suite — 28 groups

Actual run output: **28/28 passed, runtime errors=0**. Covered:

1. First launch shows branded splash then Demo welcome with official/third-party distinction.
2. Welcome language selector switches English → 简体中文 → Bahasa Melayu → English.
3. Welcome setup guide opens Help with five steps and other-TOTP comparison.
4. Start demo enters Authenticator; instrumented browser confirms **zero** calls to camera/notification/geolocation permission APIs.
5. Six-digit demo codes, countdown, clipboard copy feedback (clipboard contents match code).
6. Search, no-results and clear-search states.
7. Favorite toggle and all three sorts.
8. Manual add only accepts built-in samples, read-only placeholder key, duplicate blocked.
9. Rename and delete confirmation update only local demo accounts.
10. Simulated QR scan adds the sample back; camera access remains off.
11. Remove all accounts → Authentication empty state → add sample again via UI.
12. Requests pending/processed tabs, detail fields, number matching and notification bell → notification item → detail.
13. Deny reason radio, unknown-request explanation, account security settings link (href/target) and Processed state.
14. Simulated expiry → outcome, processed and pending empty "You're all caught up".
15. Approve confirmation says no real session will be approved; outcome approved and processed.
16. Activity grouping and filter Approved/Denied/Expired; detail sheet + denial reason; clear back to All.
17. Theme Light/Dark/System; language switch to zh-CN and ms and back.
18. Reduce motion switch and large text document state.
19. Demo notification preference saved; offline banner toggles.
20. Demo lab: load error → Try again; loading → Back to normal; empty → Back to normal; normal.
21. Linked devices: detail, rename, remove confirmation, current device remove disabled/explained, back to Settings.
22. Help & About: Switching phones / Lost device / Can't verify / Other apps / About; real official website href; no download/store links; version.
23. Privacy sheet, licenses sheet, reset confirmation + toast, replay welcome.
24. Scan to Sign In entry is separate from adding an account; first-use camera explanation; deny → settings → allow path reaches simulated scanner with four samples.
25. Invalid, expired and already-used sign-in QR samples show distinct guidance and allow rescanning.
26. Valid QR opens a separate confirmation page with target service, account, browser, device, approximate location and requested time; no auto-approval occurs.
27. Approve sign in records an Approved Activity entry; rescanning the same valid demo QR is reported as Already handled.
28. Reject records a Denied Activity entry without approving.

Accessible-name scan is performed on Authenticator and Request detail; all interactive controls without visible text have aria-label/labels.

## 3. Playwright responsive/visual/accessibility/PWA suite — 20 checks

Actual run output: **20/20 passed, runtime errors=0**.

| Check | Result |
|---|---|
| Welcome 390×844 no overflow; accessible controls | PASS |
| Authenticator 390 light no overflow / accessible names | PASS |
| Scan permission explainer 390 fits / labelled | PASS |
| Scan to Sign In simulated scanner 390 fits / labelled | PASS |
| Scan to Sign In confirmation 390 fits / labelled | PASS |
| Add-account sheet 390 fits / labelled | PASS |
| Requests 390 no overflow / accessible names | PASS |
| Request detail 390 no overflow / accessible names | PASS |
| Activity 390 no overflow / accessible names | PASS |
| Settings 390 light no overflow / accessible names | PASS |
| Devices 390 no overflow / accessible names | PASS |
| Help 390 no overflow / accessible names | PASS |
| Dark theme Authenticator no overflow / accessible names | PASS |
| 360×800 all four main tabs fit; accessible names | PASS |
| 430×932 all four main tabs fit; accessible names | PASS |
| 768×1024 all four main tabs fit; accessible names | PASS |
| 1024×768 all four main tabs fit; accessible names | PASS |
| 360 + Malay + large text + 36-char account label: main tabs fit | PASS |
| 360 + Simplified Chinese + system dark preference: fits, Chinese content renders | PASS |
| PWA manifest 200, all icons 200 with real bytes; service worker controls page; **actual browser offline reload** succeeds via cache | PASS |

Screenshots from this suite are saved in `docs/gyauth-authentication-app/screenshots/` (19 app screenshots). They were captured at 390×844, 360×800, 768×1024 and 1440×900 as named.

## 4. Build result

`npm run build` → `tsc --noEmit` clean; Vite 8.4.6 production build:

- `dist/index.html` 0.82 kB
- `dist/assets/index-*.css` 53.60 kB (gzip 11.15 kB)
- `dist/assets/index-*.js` 359.76 kB (gzip 104.52 kB)
- PWA assets copied: manifest, sw.js, SVG + 4 PNG icons.

**Android build update:** a portable JDK 21 + Android SDK 37/build-tools 37 were later installed outside the repository. `gradlew assembleDebug` succeeded and produced a debug-signed Demo APK:

- Path: `mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.2-debug.apk`
- SHA-256: `78a1ea1f7363d832498ecdc0cb772cb993243a7d745c06af6dfe9f85c41d0025`
- `aapt2 dump badging`: `com.gytech.gyauth.pulse.demo`, versionName `1.0.0-demo.2`, label `GYAuth Pulse Demo`, minSdk 26 / targetSdk 37, no INTERNET permission.
- `apksigner verify`: v2 **Verifies**, one Android Debug signer (not a release key).
- Build verification details: [APK-BUILD-AND-VERIFICATION.md](APK-BUILD-AND-VERIFICATION.md).

This is an installable **debug Demo** artifact only; no release-signed APK/AAB was produced, and no physical device/emulator runtime test was possible.

## 5. Not covered / limitations

- No real TOTP provisioning, camera QR scanning, push notifications, keychain/Keystore, biometric lock, device sync, real account approval or recovery is implemented (by design in this demo).
- Automated accessibility checks cover accessible names, keyboard access, focus rings, reduced motion, large-text no-overflow, contrast token design; they do not replace a formal WCAG audit or VoiceOver/TalkBack manual session.
- The debug APK was statically verified with Android build tools, but no physical-device/emulator install test or app-store review was possible.
