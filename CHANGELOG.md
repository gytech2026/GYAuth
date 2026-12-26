# Changelog

All notable changes to the GYAuth Pulse demo app are recorded here. This project remains a demo preview; see the release-readiness checklist for production gates.

## [1.0.0-preview.1] — 2026-12-26

### Changed

- Formal product interface: product name **GYAuth Authentication App**, app id `com.gytech.gyauth.app`, versionCode 3.
- Removed Demo lab, fictional accounts/requests/devices/activity, simulated success copy, Welcome demo flow and the whole simulated Scan to Sign In page/engine from the public app.
- Authenticator account list is a reusable clean empty state; Add account is explicitly disabled/unavailable. Login requests, Activity, Devices, notifications and recovery clearly state not connected.
- Settings keeps working theme, English/简体中文/Bahasa Melayu, reduce motion and large text; notification preferences are clearly unavailable with no simulated switches.
- New preview storage namespace ignores legacy demo data; only local interface preferences persist.
- Debug preview APK rebuilt as `GYAuth-Authentication-App-1.0.0-preview.1-debug.apk`; docs, screenshots, tests and release role/acceptance documentation refreshed.

### Boundary

- Real TOTP, Scan to Sign In, push/requests, linked devices, server activity and recovery remain unimplemented. Not production-ready; independent review, release signing and device acceptance still required.

## [1.0.0-demo.2] — 2026-12-26

### Added

- Separate **Scan to Sign In** demo flow from the Authenticator home: first-use camera explanation, deny → simulated Settings → allow path, simulated scanner with valid / expired / invalid / already-used built-in QR samples, and a dedicated confirmation page showing target service, account, browser, device, approximate location and requested time.
- Explicit approve/reject actions recorded once in Activity; a processed demo QR reports Already handled; no auto-approval and no real camera access.
- Android versionCode 2 / versionName `1.0.0-demo.2` debug APK with new SHA-256.

### Changed

- Unit tests 12/12, Playwright interaction groups 28/28, responsive/accessibility/PWA checks 20/20.
- README, docs, screenshots and app metadata updated for Scan to Sign In.

### Boundary

- Still a local Demo. Scan to Sign In samples are fictional bundled data; no production login, real QR transaction, device key, real TOTP secrets or mandatory 2FA is implemented.

## [1.0.0-demo.1] — 2026-12-26

### Added

- GYAuth Pulse React 19 + TypeScript + Vite 8 mobile prototype with original deep-sea/ice brand system.
- Authenticator demo: fictional accounts, deterministic demo codes, countdown, copy, search, favorites, sorts, rename, delete, built-in-only add flows.
- Requests demo: pending/processed states, number matching, approve/deny/reason, expired state, simulated notifications, idempotent local actions.
- Activity, linked devices, settings, help & onboarding; English / 简体中文 / Bahasa Melayu resources; light/dark/system themes; reduced motion and large text.
- PWA manifest, service worker offline cache, generated icon assets and installable debug Demo APK.
- Capacitor 9.2.1 Android source project with branded launcher/adaptive/splash assets, `GYAuth Pulse Demo` label and no INTERNET permission.
- Automated verification: 11 Vitest checks, 23 Playwright interaction groups, 17 responsive/a11y/PWA checks; debug APK static verification with `aapt2` and `apksigner`.

### Changed

- Public README and project documentation polished for a professional app-focused repository overview.
- Android manifest: `allowBackup=false`, unnecessary `INTERNET` permission removed for local-only demo.

### Not included / production gates open

- Real TOTP implementation, Scan to Sign In protocol, device binding, login approvals, recovery, mandatory 2FA rollout, production signing release APK/AAB and app-store publication are not implemented.
