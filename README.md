<p align="center">
  <img src="mobile/gyauth-pulse/public/icons/icon-192.png" width="112" height="112" alt="GYAuth Authentication App icon" />
</p>

<h1 align="center">GYAuth Authentication App</h1>
<p align="center"><strong>A calm, private companion for GYAuth verification.</strong><br/>Product-interface preview · Android debug build · not connected to authentication services</p>

<p align="center">
  <img alt="Status: preview interface" src="https://img.shields.io/badge/status-preview%20interface-f59e0b" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Android%20first-0a6eae" />
  <img alt="Stack" src="https://img.shields.io/badge/React%2019-TypeScript%20%C2%B7%20Vite%208-168bcb" />
  <img alt="Version" src="https://img.shields.io/badge/version-1.0.0--preview.1-127a57" />
</p>

> [!IMPORTANT]
> **This is a preview interface, not a working authenticator.** Real TOTP codes, Scan to Sign In, login requests, push notifications, linked devices, activity and account recovery are **not connected**. The interface says so where those features would appear. No fictional accounts, simulated approvals, fake success messages or Demo lab are included. The APK is debug-signed and is not a production release.

This public repository is the official download and documentation home for the **GYAuth Authentication App** only. The GYAuth website source is private and is not included here.

## Preview download

[`GYAuth-Authentication-App-1.0.0-preview.1-debug.apk`](mobile/gyauth-pulse/artifacts/preview/GYAuth-Authentication-App-1.0.0-preview.1-debug.apk) — 8,726,204 bytes

- SHA-256: `832723c06ab63673e753c68aa90e86979a78fa6a6e69a97ad22b01927d1b9d1b`
- Package: `com.gytech.gyauth.app` · label: **GYAuth Authentication App**
- versionCode `3` · versionName `1.0.0-preview.1` · minSdk 26 / targetSdk 37
- Android Debug certificate, v2 signature verified; no INTERNET, CAMERA or notification permission
- Not installed or run on a physical device/emulator. Not a release candidate for authentication use.

## What this preview provides

| Area | State in this build |
|---|---|
| Brand | GYAuth Pulse abstract G / interleaved orbit mark, deep-sea blue and ice highlights; formal product name **GYAuth Authentication App** |
| Languages | English, 简体中文, Bahasa Melayu — full interface copy |
| Navigation | Authenticator · Login requests · Activity · Settings |
| Authenticator shell | Reusable account-list region in a clean empty state; **Add account — unavailable** is disabled with a factual explanation; no seeded accounts or sample codes |
| Scan to Sign In | Removed from the interface; no camera flow, fake QR samples or simulated approval exists |
| Login requests | Clear **not connected** state; no request records, approve or reject controls |
| Activity | Clear **not connected** state; no local records are presented as account history |
| Linked devices | Reachable from Settings; not-connected state explains that binding, rename, revocation and recovery are unavailable; no fictional devices |
| Settings | Working theme (System/Light/Dark), language, reduce motion and large text; notification preferences clearly unavailable with no simulated switches |
| Help & about | Setup status, availability statement, other-authenticator compatibility and official website link; no store or APK link inside the app |
| Privacy | In-app preview privacy statement: no account connection, analytics or account-data transmission; only interface preferences stay on device |
| Demo lab / simulated success | Removed together with old demo pages, fixtures and reducers |

### Screens

<table>
  <tr>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/01-authenticator-preview-390.png" width="240" alt="Authenticator preview empty state"><br/><sub><strong>Authenticator</strong> · honest empty state</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/04-settings-preview-390.png" width="240" alt="Settings preview"><br/><sub><strong>Settings</strong> · theme, language, accessibility</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/05-help-preview-390.png" width="240" alt="Help and about"><br/><sub><strong>Help &amp; about</strong> · status and other authenticators</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/07-authenticator-dark-390.png" width="240" alt="Authenticator dark theme"><br/><sub><strong>Dark theme</strong></sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/09-authenticator-chinese-large-360.png" width="240" alt="Chinese large text at 360 px"><br/><sub><strong>360 px · large text · 简体中文</strong></sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/02-requests-preview-390.png" width="240" alt="Login requests unavailable"><br/><sub><strong>Login requests</strong> · not connected</sub></td>
  </tr>
</table>

## Verification

Last run on 2026-12-26 against this working tree:

- **Vitest:** 6/6 passed — empty initial state, legacy demo storage ignored, preference-only persistence, reducer rejects auth actions, trilingual key parity.
- **Playwright interaction:** 9/9 passed — clean launch, no fake content, unavailable states, theme/language/accessibility persistence, devices/help/privacy copy, only official website link, no runtime errors.
- **Responsive / accessibility / PWA:** 10/10 passed — 320/360/390/1024 px, dark theme, Chinese and Malay large text, accessible names, service-worker offline reload.
- **Production build:** `tsc --noEmit` clean; Vite production build succeeded.
- **Android:** `assembleDebug` BUILD SUCCESSFUL; `aapt2` confirms app id `com.gytech.gyauth.app`, versionCode 3 / `1.0.0-preview.1`, label and no INTERNET/CAMERA permission; `apksigner verify` v2 valid with Android Debug signer.
- Not verified: real Android runtime; any real TOTP/scan/push/device/activity/recovery path (not implemented). See [test report](docs/gyauth-authentication-app/TEST-REPORT.md).

## Build

```bash
cd mobile/gyauth-pulse
npm ci
npm test
npm run build
npm run preview       # http://127.0.0.1:4174
npm run test:e2e
npm run test:responsive
```

Android debug build requires JDK 21 and Android SDK platform 37/build-tools 37:

```bash
cd mobile/gyauth-pulse
npx cap sync android
cd android
./gradlew assembleDebug
```

See [Android build & APK record](docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md) and [Android release operations](docs/gyauth-authentication-app/ANDROID-RELEASE-OPERATIONS.md). No release key or password is requested or stored here.

## Documentation

| Document | Purpose |
|---|---|
| [Documentation hub](docs/gyauth-authentication-app/README.md) | All app docs |
| [Pages and interactions](docs/gyauth-authentication-app/PAGES-AND-INTERACTIONS.md) | Every preview screen and unavailable state |
| [Test report](docs/gyauth-authentication-app/TEST-REPORT.md) | Commands, results, coverage limits |
| [APK build record](docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md) | Preview artifact metadata, checksum, signature facts |
| [Release operations](docs/gyauth-authentication-app/ANDROID-RELEASE-OPERATIONS.md) | Build environment, version policy, signing/device roles |
| [Ownership & acceptance](docs/gyauth-authentication-app/OWNERSHIP-AND-ACCEPTANCE.md) | Accountable roles and conditions for TOTP, Scan, devices, activity |
| [Release readiness](docs/gyauth-authentication-app/RELEASE-READINESS.md) | Production gates still open |
| [Production delivery audit](docs/gyauth-authentication-app/PRODUCTION-DELIVERY-AUDIT-2026-12-26.md) | Evidence why production delivery is blocked |
| [Design system](docs/gyauth-authentication-app/DESIGN-SYSTEM.md) | Brand and reusable design tokens |

## Boundaries and contributing

The public repository remains app-only: no website source, database configuration, user data, signing material or production credentials. Authentication implementation and production integration must be owned by an experienced authentication developer and independently reviewed; this preview does not claim that review.

See [SECURITY.md](SECURITY.md), [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and [LICENSE](LICENSE). Third-party components: [THIRD_PARTY_NOTICES.md](mobile/gyauth-pulse/THIRD_PARTY_NOTICES.md).
