# Changelog

All notable changes to the GYAuth Pulse demo app are recorded here. This project remains a demo preview; see the release-readiness checklist for production gates.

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
