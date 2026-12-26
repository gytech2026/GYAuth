# Production Delivery Audit — 2026-12-26

**Decision:** production delivery is **BLOCKED**. The repository currently contains a tested, debug-signed **Demo preview**; it is not a production authentication product. No production configuration, account, database or website code was changed during this audit.

## Baseline inspected

| Check | Actual result |
|---|---|
| Public GitHub baseline | `main` at `e3fae6de1b9c6fe2eac0c305a46c34021b441dfa` — *Add Scan to Sign In demo flow and rebuild debug APK* |
| Public tracked files | 177 files; app-only tree. `htdocs/` is not present (removed from the public repository by owner request) |
| Private website workspace | `GYAuth/htdocs` exists locally with private PHP site source (`src/`, `vendor/`, tests, migrations) — not version-controlled in the public GitHub repo |
| App version | `1.0.0-demo.2` (versionCode 2), debug-signed Android Debug certificate |
| Stored APK | `mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.2-debug.apk`; 8,739,772 bytes; SHA-256 `78a1ea1f7363d832498ecdc0cb772cb993243a7d745c06af6dfe9f85c41d0025` |
| App networking / device APIs | App source uses only local demo storage; no `fetch`, `XMLHttpRequest`, `navigator.mediaDevices`, `getUserMedia` or `BarcodeDetector`; Android manifest has no camera, notification or INTERNET permission |
| Production site reachability | `https://gyauth.great-site.net/login` returned HTTP 200 via Playwright Chrome (redirect to `?i=1`). Reachability is not login acceptance. |
| Android transfers | `adb devices -l` returned **no devices**; Android SDK has no emulator or system-images installed |
| Release signing | `android/app/build.gradle` has a release build type but no signing config; only an Android Debug keystore exists outside the repo; no release keystore/JKS in workspace; `GYAUTH_RELEASE_KEYSTORE`, store/key password env vars unset |
| Push configuration | no `google-services.json` / Firebase project credentials; generated Gradle warns push notifications are not configured |

## Acceptance matrix — actual state

| Requirement | Status | Evidence / reason |
|---|---|---|
| Authenticator: import real TOTP QR or manual secret; offline real codes; manage/favourite/sort/delete | **Blocked / not implemented** | App uses bundled fictional accounts, deterministic demo codes and disabled/keyless add flows. No RFC 6238 TOTP in the app, no QR/secret import, no Android Keystore storage. Existing `TotpService` belongs to the private PHP website and is not wired to the app. |
| Scan to Sign In: website QR; real camera; explicit app approval; website sees real result; no auto-login | **Blocked / not implemented** | Current `Scan to Sign In` is explicitly a simulated test-sample flow using four hard-coded QR samples; no real camera permission/API, no QR payload, no server transaction, no browser polling/callback, no device key or replay protection. |
| Login Requests: linked devices receive real requests; approve/deny/expire/replay correct | **Blocked / not implemented** | Requests/notifications are bundled fixtures in local `useReducer` state; no app API, push delivery, server record or idempotent backend transition. |
| Devices: view/rename/revoke linked devices; lost-device recovery | **Blocked / not implemented** | Devices are fictional local state only; no server identity, binding, revocation or recovery endpoint. Existing website account recovery is separate and not tested for app integration. |
| Activity: real account/result records | **Blocked / not implemented** | Activity is derived from local demo events; one new local `SCAN_DECISION` event only. Not server audit data. |
| Settings: English/简体中文/Bahasa Melayu; themes; notification prefs; accessibility/reduced motion | **Demo implemented and tested** | Three dictionaries and theme/a11y prefs work locally. Server-backed notification preference and real push permission states are not implemented. |
| GYAuth website: official app first; real download/setup; keep Google/Microsoft/other TOTP authenticators | **Partially present as website promo; not production-app integrated** | Private website earlier received an additive recommendation panel with no fake download link and other-authenticator list; current audit did not modify production. No real app download artifact has been release-signed or approved for production, so a real production download link cannot be added. |
| Existing Google Login / GYAuth Account / third-party TOTP / recovery preserved | **Not verified for production delivery** | No production auth changes were made in this audit. Historical local PHPUnit/UI baselines are not a fresh independent verification of live login or recovery. Existing flows must be regression-tested against a staging clone before any production change. |
| Demo/QA tests | **Passing for demo only** | Last recorded at commit `e3fae6d`: Vitest 12/12, Playwright interaction 28/28 (0 runtime errors), responsive/a11y/PWA 20/20. These do not cover real camera, TOTP, push, device binding, backend or production login. |
| Release candidate APK installation on a physical Android device | **Blocked** | No attached Android device or emulator/system image; cannot test camera, offline codes, notifications, device transfer or revocation. Debug-signed Demo APK is not a release candidate. |
| Release-signed APK/AAB with version, SHA-256, build record, install notes | **Blocked** | No release signing key/custody/password approval. Only `assembleDebug` is configured and recorded. Signing a demo as "release" would misrepresent readiness. |
| Deployment/rollback/privacy/recovery/settings production docs | **Blocked** | Production privacy/legal text, data retention/processor details, account-recovery procedure, staged deploy/rollback plan and incident contacts need owner/security/legal approval. This audit lists prerequisites but does not invent policy approval. |

## Concrete gaps that must be closed before production

1. **Authentication architecture and implementation.** Design and implement standard RFC 6238 TOTP in the app or a reviewed native plugin: real `otpauth://` QR parsing/import, manual base32 validation, time-step/skew handling, secure random generation, encrypted secret storage via Android Keystore, backup/export policy, rate limits and wipe on device revocation. Current app must not be pointed at production.
2. **Scan-to-Sign-In protocol.** A reviewed server model is required: browser creates high-entropy request/token with CSRF/session binding, expiry (single-use, short TTL), polling/return URL checks; app scans via CameraX/ML Kit or equivalent, obtains device-bound key (Android Keystore/attestation as appropriate), signs an explicit approve/deny decision with nonce/challenge binding; server validates signature, replay, expiry, state and rate limits; browser polls/receives result and creates normal session only after approval. Deny and expiry must be explicit; duplicate scans must not transition state twice.
3. **Device identity and push.** Backend device enrollment/binding, signing-key registration, revocation list, lost-device recovery (recovery codes/admin-assisted recovery with audit), FCM project config (`google-services.json` outside public repo), push token lifecycle, notification permission handling and fallback polling.
4. **Real API integration.** Versioned staging endpoints for enrollment, challenge/approval, requests, activity, devices, preferences and recovery; server-side audit and authorization; app must remove Demo Lab and fictional samples in the production build and handle network/offline/error states truthfully.
5. **Independent review and security testing.** Named authentication architect/owner plus independent reviewer; threat model, code review, dependency/license review, penetration test, secrets/key handling review and remediation sign-off before production. No such reviewer approval exists in this session.
6. **Staging E2E and production rollout authorization.** Isolated staging database/test accounts, full browser↔app success/reject/expire/replay/recovery matrix, regression of Google Login, GYAuth Account, third-party TOTP and recovery, then explicit production deployment authorization and approved rollback/feature-flag plan.
7. **Release signing.** Owner-provided release keystore/custody or Play App Signing setup, secure passwords/CI secret handling, release build and AAB if store publishing, install/update tests and checksum record. Never commit signing material.
8. **Device test lab.** Physical Android device(s) or working emulator with camera/Play services for permission, real QR scanning, offline TOTP, notification, revoke/re-enroll and recovery acceptance; currently none attached.
9. **Private website version control.** Because the public GitHub repo is app-only by owner request, website integration changes must be kept in a private repo/path with access control. `htdocs` is not in the public repository and must not be re-added there.

## What was and was not changed this audit

- **Changed:** this audit document only; no app runtime code, no auth flow, no signing material, no production config/database/deployment.
- **Did not:** generate a release key, upload/unquarantine APK to production, connect app to GYAuth accounts, flip mandatory 2FA, or claim login acceptance from HTTP 200.
- **Owner actions needed:** appoint/review authentication owner and independent reviewer; supply or authorize release signing; provide physical Android device/emulator; provide private staging environment and Firebase config; approve privacy/recovery/rollback documentation; explicitly authorize staging work and later production rollout after review.

