# GYAuth Pulse — GYAuth Authentication App Demo

> **DEMO BUILD.** The official verification companion for GYAuth — shown here as a local-only, interactive product prototype. It is **not** a production authenticator, does not generate or store real TOTP secrets, and never contacts GYAuth or any authentication endpoint.

**Product name:** GYAuth Authentication App  
**Brand concept:** GYAuth Pulse  
**Version:** `1.0.0-demo.1`  
**Platform:** Android-first product direction, responsive web prototype sized for iOS and Android viewports (360–430 px phones, 768 px tablet, up to 1024 px review viewport; centred phone shell on wide desktops).  
**Status:** runnable locally, offline-capable PWA build; **debug-signed Demo APK built** at `artifacts/demo/GYAuth-Pulse-1.0.0-demo.1-debug.apk` — not a production release; see [APK-BUILD-AND-VERIFICATION.md](../../docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md).

---

## 1. Run it

Prerequisites: Node.js 20+ (verified with Node 24.22), npm, Google Chrome for the Playwright tests.

```powershell
cd GYAuth/mobile/gyauth-pulse
npm install
npm run dev          # http://127.0.0.1:5174
# or production-like static preview:
npm run build
npm run preview      # http://127.0.0.1:4174
```

`npm install` reads the committed `package-lock.json`. No server, PHP import, database, environment variable or secret is required for the demo.

### Test commands

```powershell
npm test                 # Vitest: reducer, demo code, i18n parity (11 tests)
npm run test:e2e         # Playwright + Chrome: 23 interaction groups
npm run test:responsive  # Playwright: 17 responsive/theme/a11y/PWA checks + screenshots
```

`test:e2e` starts `vite preview` on `127.0.0.1:4174` if it is not already running and uses system Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe` by default. Override with `CHROME_PATH` and `PULSE_URL` where needed. No credentials are stored in the project.

See [TEST-REPORT.md](../../docs/gyauth-authentication-app/TEST-REPORT.md) for actual results.

---

## 2. Why React + TypeScript + Vite?

GYAuth's existing website is a separate, private application with no mobile runtime or native project. Keeping the App in its own directory avoids coupling the public app build to that codebase and keeps the project independently maintainable.

**Chosen:** a static React 19 + TypeScript SPA built by Vite 8, packaged as a PWA with a tiny service worker.

- **Independent maintenance:** lives entirely under `mobile/gyauth-pulse`; the website does not need Node at runtime. `dist/` is plain static files wrapped by Capacitor for Android without coupling to backend routes.
- **Stateful demo interactions:** reducer-driven local state makes approval idempotency, preferences, reset/replay and request/device flows testable as pure functions.
- **Typed translation resources:** every locale has the same `Dictionary` type; `tsc --noEmit` catches missing keys before shipping.
- **Static + offline:** no API layer exists to accidentally call; all demo data and icons are bundled and a runtime cache lets the built PWA reload offline.
- **Original visual identity:** custom CSS tokens, SVG icon and service glyphs — no generic UI kit or authentication SDK.
- **Android path:** `capacitor.config.json` is included; Capacitor can wrap the same `dist/` in a debug WebView shell once Android build tools are available. It was not installed into the default dependency set because this environment has no JDK or Android SDK, and the prototype is already runnable without it.

Alternative considered: React Native/Expo. It would need Android/iOS native toolchains and adds a second UI implementation before the product flow is validated. The web prototype first proves the complete interaction and brand system; Capacitor keeps the transition to an Android demo build small.

---

## 3. Project map

```
GYAuth/mobile/gyauth-pulse/
├─ brand/app-icon.svg             Brand source artwork (abstract G + orbit + halo)
├─ public/icons/                  SVG + rendered 192/512/maskable/apple-touch PNGs
├─ public/manifest.webmanifest    PWA metadata, standalone display, icon entries
├─ public/sw.js                   Runtime cache for offline demo shell
├─ src/
│  ├─ main.tsx / App.tsx          Boot, shell, splash, tab routing, notifications sheet
│  ├─ styles.css                  Tokens (light/dark) + components + responsive rules
│  ├─ types.ts                    Shared demo types and action union
│  ├─ catalog.ts                  Fixed built-in sample services (fictional)
│  ├─ demoState.ts                Initial fixtures, reducer, localStorage load/save
│  ├─ demoCode.ts                 Deterministic public demo code + 30s countdown rules
│  ├─ i18n.ts                     English, 简体中文, Bahasa Melayu dictionaries
│  ├─ formatters.ts               Locale-aware date/relative-time helpers
│  ├─ hooks.ts                    One-second UI clock
│  ├─ components/                 Brand, icons, Sheet dialog, status badge, language select
│  ├─ pages/                      Welcome, Authenticator/AddAccountSheet, Requests,
│  │                              Activity, Devices, Settings, Help
│  └─ demoState.test.ts           Unit tests (Vitest)
├─ tests/e2e.mjs                  Playwright interaction suite
├─ tests/responsive.mjs           Responsive/dark/large-text/a11y/PWA suite + screenshots
├─ scripts/render-assets.mjs      Re-renders PNG icons from public/icons/icon.svg
├─ scripts/render-android-assets.mjs  Renders branded Android launcher/splash PNGs
├─ android/                       Capacitor 9 Android source project (branded launcher/splash, no INTERNET permission)
├─ artifacts/demo/                Debug-signed Demo APK + SHA-256 sidecar
├─ capacitor.config.json          Capacitor wrapper config (appName GYAuth Pulse Demo)
├─ THIRD_PARTY_NOTICES.md
├─ package.json / package-lock.json
└─ dist/                          Production build output from `npm run build`
```

Full page/inventory documentation: [PAGES-AND-INTERACTIONS.md](../../docs/gyauth-authentication-app/PAGES-AND-INTERACTIONS.md).  
Design variables and icon rationale: [DESIGN-SYSTEM.md](../../docs/gyauth-authentication-app/DESIGN-SYSTEM.md).

---

## 4. Demo data & persistence

- Data is **fictional and bundled**: four seeded accounts (`demo@alder.example`, `personal@northstar.example`, `studio@orbit.example`, `notes@lumen.example`), two pending requests, three processed requests, four activity rows, three linked devices and a fifth addable built-in sample.
- Storage key: `gyauth-pulse-demo-state-v1` in `localStorage`. Clearing site data removes the demo. Corrupt/missing state falls back to fresh fixtures. State shape is validated for version/arrays.
- No network requests exist in application code. The service worker only caches same-origin static assets; no third-party origin is contacted.
- No camera, microphone, geolocation or system notification API is requested. The "scan" screen is a simulated viewfinder and only accepts built-in samples. The manual form exposes only a fixed read-only placeholder key, never a free-form secret field.
- The notification bell opens a **simulated in-app notification inbox**; it does not use the OS notification API.
- **Demo codes** are derived from a public account id and the local 30-second clock window for visual realism only. They are **not TOTP**, use no secret, and are accepted by nothing. Every page shows a `Demo` badge and local-data notice.

### Demo lab

Settings → **Demo lab** exposes deterministic preview states used by the automated suites:

| Control | Effect |
|---|---|
| Data state: Normal / Empty / Loading / Load error | Changes Requests and Activity presentation only |
| Offline preview | Shows the offline banner; all local actions still work |
| Reset demo data | Confirmation dialog → restores original fixtures/preferences (stays in demo) |
| Replay welcome screen | Shows the splash + first-launch onboarding again |

---

## 5. Formal-release boundary (not delivered here)

This project does **not** implement real key generation, key import/export, secure storage, sync, real sign-in approvals, device binding or account recovery. It does not connect to GYAuth's OIDC, TOTP enrollment endpoints, account API or any production API. No fake download/store links are included.

Before any production claim, complete the checklist in [RELEASE-READINESS.md](../../docs/gyauth-authentication-app/RELEASE-READINESS.md): authentication architecture review, privacy/data-processing review, lost-device/recovery review, third-party TOTP compatibility verification, independent security testing and app-store review. None are marked complete.

## 6. Android APK

A portable JDK 21 + Android SDK 37/build-tools 37 were installed outside the repository; `gradlew assembleDebug` succeeded. The resulting **debug-signed Demo APK** is:

`artifacts/demo/GYAuth-Pulse-1.0.0-demo.1-debug.apk`

- SHA-256 `818af20e8fc29d4aa302fe000154029a879d7d76ed14f3fce45e578db6fbc3b4`
- label `GYAuth Pulse Demo`, id `com.gytech.gyauth.pulse.demo`, versionName `1.0.0-demo.1`, minSdk 26 / targetSdk 37
- APK v2 signature: **Android Debug** certificate (not a production signing key); no INTERNET permission
- `aapt2 dump badging` + `apksigner verify` passed; **no device/emulator launch test** was possible

This is an installable Demo build only, not a production release. Details and reproducible commands: [APK-BUILD-AND-VERIFICATION.md](../../docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md) and [BUILD-AND-APK.md](../../docs/gyauth-authentication-app/BUILD-AND-APK.md).
