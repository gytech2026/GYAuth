# GYAuth Authentication App — Mobile Source

**Version:** `1.0.0-preview.1` · **State:** reusable formal product interface preview; authentication services are not connected.

## Structure

- `src/App.tsx` — formal shell: Authenticator empty account list, Login requests unavailable, Activity unavailable, Settings, Devices/Help panels, Privacy/Licenses sheets.
- `src/formalText.ts` — full English / 简体中文 / Bahasa Melayu interface copy for formal screens.
- `src/demoState.ts` — new preview storage key; only theme/language/reduced-motion/text-size persisted. Legacy demo key ignored; auth arrays always empty.
- `src/demoState.test.ts` — state boundary and trilingual key parity tests.
- `tests/e2e.mjs` — browser interaction tests (formal UI, no fake content, preferences, unavailable pages).
- `tests/responsive.mjs` — 390/360/320/1024 layouts, dark, Chinese/Malay large text, a11y names, offline PWA reload.
- `android/` — Capacitor 9 project, app id `com.gytech.gyauth.app`, label **GYAuth Authentication App**.
- `artifacts/preview/` — debug-signed preview APK + SHA-256.
- Brand, design tokens and older translation resource remain reusable; retired demo pages/engine were removed from `src`.

## Commands

```bash
npm ci
npm test
npm run build
npm run preview
# second terminal
npm run test:e2e
npm run test:responsive
```

## Boundaries

No real TOTP/RFC 6238, camera scanner, server scan-login, requests, push, devices, activity or recovery is implemented. Do not add fictional seeds or simulated success to formal screens. Production integration requires named experienced auth owner, independent review, staging and release gates (see ../../docs/gyauth-authentication-app/OWNERSHIP-AND-ACCEPTANCE.md). Public repo is app-only (no website/PHP/DB config/signing material).