# GYAuth Authentication App — Formal Release Readiness Checklist

> **Status: NOT PRODUCTION READY.** The delivered build is a local-only, clearly marked Demo. No item below is complete unless explicitly marked otherwise. Do not describe the app as capable of production authentication or distribution.

## Blocking production reviews (all OPEN)

- [ ] **Authentication architecture review** — choose/verify production TOTP algorithms (RFC 6238 parameters, clock drift, replay, rate limiting), secure enrollment, attestation/key management, app integrity, authentication ceremony, backup/recovery, audit events. Current demo uses a deterministic public demo code, not TOTP.
- [ ] **Privacy & data-processing review** — data minimisation, legal basis, retention, consent, data subject rights, local storage/screenshot/clipboard privacy, analytics/crash policy (currently none), children/regional compliance, privacy policy and terms review, DPIA if required. Current stored data is fictional only.
- [ ] **Lost-device & account-recovery flow review** — recovery codes, re-enrollment, device revocation, identity verification before recovery, social-engineering resistance, support escalation, abuse cases. Current device removal edits local sample data only.
- [ ] **Third-party TOTP compatibility verification** — test enrollment and interoperability with Google Authenticator, Microsoft Authenticator and other compatible TOTP apps against the real GYAuth production implementation; verify QR payload, manual keys, time skew, 6-digit/30-second parameters, issuer/account labels, backup behaviour. Current comparison text is guidance only.
- [ ] **Independent security testing** — threat model, penetration test, secure code review, mobile runtime/WebView hardening, local-storage tampering, clipboard leakage, screen recording, deep-link/redirect handling, dependency/software supply-chain audit, no debuggable release, certificate/signing custody. None scheduled/performed here.
- [ ] **App-store release review** — Google Play (Android-first target) data-safety declaration, privacy policy URL, store listing/screenshots, content rating, target API level, signing, staged rollout, incident response; future iOS App Store privacy labels/ATT as applicable. No store listing or production release exists.

## Engineering work intentionally not delivered in the demo

- [ ] Real TOTP secret generation/provisioning URI parsing, secure OS keystore/Keystore-backed encryption, import/export and encrypted sync (never implemented here; no real key is generated or stored).
- [ ] Real camera QR scanning; current viewfinder is a simulation and camera never opens.
- [ ] Real GYAuth account/session integration, sign-in approval transport, push notification infrastructure, device binding/enrollment API, recovery API. All demo actions are local reducer changes only.
- [ ] Biometric app lock / device-passcode gate, screenshot protection, anti-tamper/root detection decisions, accessibility hardware QA (VoiceOver/TalkBack), final legal copy.
- [ ] Native Android project generation, Gradle debug/release builds, emulator/device testing, adaptive/notification/launcher icon verification, app bundle signing. Environment lacked JDK/Android SDK; no APK built.
- [ ] iOS native wrapper/build and App Store assets.
- [ ] Final production localization review (English/Chinese/Malay copy is draft-quality for the demo; production strings need product/legal review).

## Demo-ready capabilities (verified locally)

- Original GYAuth Pulse brand mark, light/dark/system themes, three locale dictionaries, responsive phone layout, PWA manifest + offline shell.
- Local-only accounts, requests, activity, devices, preferences, idempotent approve/deny/expire actions, add/search/favorite/sort/rename/delete, device rename/remove, reset/replay and Demo Lab states.
- Local-only **Scan to Sign In** demo: simulated camera permission/denied/settings path, bundled valid/expired/invalid/already-used QR samples, explicit service/account/browser/device/location confirmation, approve/reject recorded in Activity, already-handled guard. This is **not** a production QR login protocol.
- Native bottom sheet focus/trap/Escape/restore, accessible names, reduced motion, large text, 360–1024 px no-overflow checks, zero permission API calls in instrumented E2E.

*This checklist tracks readiness honestly; completed demo capabilities above are not substitutes for the unchecked production work.*
