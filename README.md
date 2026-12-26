<p align="center">
  <img src="mobile/gyauth-pulse/public/icons/icon-192.png" width="112" height="112" alt="GYAuth Pulse app icon" />
</p>

<h1 align="center">GYAuth Pulse</h1>
<p align="center"><strong>The official verification companion for GYAuth.</strong><br/>GYAuth Authentication App · interactive prototype & Android debug build</p>

<p align="center">
  <img alt="Status: Demo preview" src="https://img.shields.io/badge/status-demo%20preview-f59e0b" />
  <img alt="Platform" src="https://img.shields.io/badge/platform-Android%20first-0a6eae" />
  <img alt="Stack" src="https://img.shields.io/badge/React%2019-TypeScript%20%C2%B7%20Vite%208-168bcb" />
  <img alt="Wrapper" src="https://img.shields.io/badge/Capacitor-9.2.1-38bdf8" />
  <img alt="Tests" src="https://img.shields.io/badge/automated%20tests-60%20passing-127a57" />
</p>

<p align="center">
  <a href="#-download--install"><strong>Download the Demo APK</strong></a> ·
  <a href="#-screens">Screens</a> ·
  <a href="#-what-is-working-today">Features</a> ·
  <a href="#-testing--verification">Verification</a> ·
  <a href="docs/gyauth-authentication-app/README.md">Documentation</a>
</p>

---

> [!IMPORTANT]
> **Demo preview — not a production authenticator.** This repository is the public home for the **GYAuth Authentication App** download and documentation only. The GYAuth website source is private and is not included here. The app uses fictional sample data and deterministic display codes, not real TOTP secrets, and does **not** approve real sign-ins. The included APK is an internal, **debug-signed Demo build**, not a release-signed or store-ready application.

## ✨ About GYAuth Pulse

GYAuth Pulse is the official companion app concept for GYAuth accounts: calm, private and fast. It brings verification codes, sign-in request decisions, activity and linked-device controls into one focused mobile experience — with an original identity inspired by **deep-sea blues, ice highlights and an orbiting abstract G**.

## 📱 Download & install

**Built artifact:** [`GYAuth-Pulse-1.0.0-demo.2-debug.apk`](mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.2-debug.apk) — 8.74 MB · debug-signed · Android 8.0+ (minSdk 26, targetSdk 37) · **no INTERNET permission**

```bash
# Optional checksum verification
sha256sum -c GYAuth-Pulse-1.0.0-demo.2-debug.apk.sha256

# Install on an Android device with USB debugging enabled
adb install -r GYAuth-Pulse-1.0.0-demo.2-debug.apk
```

- SHA-256: `78a1ea1f7363d832498ecdc0cb772cb993243a7d745c06af6dfe9f85c41d0025`
- Package: `com.gytech.gyauth.pulse.demo` · Label: **GYAuth Pulse Demo**
- Build verification: `aapt2 dump badging` + `apksigner verify` passed. No physical-device/emulator install test was available — see [APK Build & Verification](docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md).

**Run the PWA directly instead:**

```bash
cd mobile/gyauth-pulse
npm install
npm run dev          # http://127.0.0.1:5174
# or
npm run build && npm run preview   # http://127.0.0.1:4174
```

The production build is offline-capable after one load: a service worker caches only same-origin static assets. No backend or credentials are required for the demo.

## 🖼 Screens

<table>
  <tr>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/02-authenticator-light-390.png" width="240" alt="Authenticator light theme"><br/><sub><strong>Authenticator</strong> · large demo codes & countdown</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/04-request-detail-390.png" width="240" alt="Sign-in request detail"><br/><sub><strong>Request detail</strong> · number matching & context</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/11-authenticator-dark-390.png" width="240" alt="Authenticator dark theme"><br/><sub><strong>Dark theme</strong> · deep-sea / ice palette</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/03-requests-390.png" width="240" alt="Requests list"><br/><sub><strong>Requests</strong> · pending / processed</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/05-activity-390.png" width="240" alt="Activity history"><br/><sub><strong>Activity</strong> · grouped decisions</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/07-devices-390.png" width="240" alt="Linked devices"><br/><sub><strong>Devices</strong> · demo linked devices</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/06-settings-light-390.png" width="240" alt="Settings"><br/><sub><strong>Settings</strong> · theme, language, accessibility</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/09-help-setup-390.png" width="240" alt="Setup guide"><br/><sub><strong>Help & About</strong> · setup guide</sub></td>
    <td align="center"><img src="docs/gyauth-authentication-app/screenshots/16-authenticator-360-chinese-system-dark.png" width="240" alt="Chinese system dark mode"><br/><sub><strong>360 px · dark · 简体中文</strong></sub></td>
  </tr>
</table>

<details>
<summary><strong>More captures — onboarding, Scan to Sign In, add-account, other-authenticator options, large text</strong></summary>
<br/>

| Scan permission | Simulated scanner | Confirm sign-in |
|---|---|---|
| <img src="docs/gyauth-authentication-app/screenshots/02a-scan-permission-390.png" width="210" alt="Scan permission explanation"> | <img src="docs/gyauth-authentication-app/screenshots/02b-scan-scanner-390.png" width="210" alt="Scan to Sign In simulated scanner"> | <img src="docs/gyauth-authentication-app/screenshots/02c-scan-confirm-390.png" width="210" alt="Scan to Sign In confirmation"> |

| Welcome / onboarding | Add demo account | Other TOTP apps | 360 px large text |
|---|---|---|---|
| <img src="docs/gyauth-authentication-app/screenshots/01-welcome-390.png" width="210" alt="Welcome"> | <img src="docs/gyauth-authentication-app/screenshots/08-add-account-demo-390.png" width="210" alt="Add demo account"> | <img src="docs/gyauth-authentication-app/screenshots/10-help-other-authenticators-390.png" width="210" alt="Other authenticators"> | <img src="docs/gyauth-authentication-app/screenshots/15-authenticator-360-malay-large-text-long-label.png" width="210" alt="Malay large text"> |

</details>

## ✅ What is working today

| Area | Included demo capability |
|---|---|
| **Onboarding** | Brand splash animation, Demo disclosure, official vs third-party explanation, language selector, Start demo, Setup guide |
| **Authenticator** | Four seeded fictional accounts + one addable sample; six-digit clock-driven **demo** code · countdown ring · clipboard copy with feedback · search · favorites · three sorts · rename · delete confirmation · empty & no-result states |
| **Scan to Sign In** | Distinct Authenticator entry; first-use camera explanation; simulated denial → settings → allow path; built-in valid/expired/invalid/already-used QR samples; separate confirmation with service, account, browser, device, location and time; explicit **Approve sign in** / **Reject**; approved/denied result recorded in Activity; never opens the real camera |
| **Add account** | Simulated QR scan (camera never opens) and manual entry limited to built-in fake samples with read-only placeholder key |
| **Requests** | Pending/Processed tabs; simulated notification inbox; request detail with fictional app/device/browser/time/location; number matching; explicit approve confirmation; deny with reason; unknown-request guidance; simulated expiry; idempotent actions |
| **Activity** | Date-grouped history; All/Approved/Denied/Expired filters; detail sheet; empty, filter-empty, loading and error states |
| **Devices** | Current/non-current fictional devices; detail; rename; remove confirmation; current-device protection; new-phone and lost-device help |
| **Settings** | Light / Dark / System themes; English / 简体中文 / Bahasa Melayu; reduce motion; large text; demo notification preferences; local privacy & license sheets; Demo Lab state simulator |
| **Help & About** | Five-step setup guide, other TOTP authenticator comparison, switching phones, lost device, can't verify, version, official website, "coming soon" status |

**Not included (by design / blocked on production review):** real TOTP secrets or secure keystore sync, Scan to Sign In protocol, real login approvals/notifications, device binding, account recovery, mandatory 2FA rollout, release-signed APK/AAB, App Store/Play listing. See [Release Readiness](docs/gyauth-authentication-app/RELEASE-READINESS.md).

## 🎨 Brand & design system

<p align="center">
  <img src="mobile/gyauth-pulse/public/icons/icon-512.png" width="144" height="144" alt="GYAuth Pulse icon" />
</p>

- **Icon:** original abstract **G** drawn as a broken thick ice-blue orbit, intersected by a thin orbital halo and satellite point, on a deep-sea rounded square. No shield, padlock or fingerprint cliché.
- **Palette:** deep-sea `#071a2b → #0c243a`; ice `#7ce2ff`; restrained blue gradient CTAs; status tokens for success, waiting, denied, expired and error.
- **Typography:** system sans stack; tabular monospace for codes and IDs; rem-scaled hierarchy.
- **Accessibility:** native buttons/links/inputs, aria labels, keyboard focus rings, focus-trapped bottom sheets with Escape/restore, `prefers-reduced-motion`, in-app reduce-motion and large text, status never by color alone.
- Full tokens, component rules and icon rationale: [Design System](docs/gyauth-authentication-app/DESIGN-SYSTEM.md).

## 🏗 Architecture

```mermaid
flowchart TD
  subgraph App["GYAuth Pulse — static PWA / Android WebView"]
    UI["React 19 + TypeScript pages<br/>Welcome · Authenticator · Requests · Activity · Devices · Settings · Help"]
    State["Local demo store<br/>useReducer + localStorage"]
    Data["Bundled fictional fixtures<br/>accounts · requests · activity · devices"]
    UI --> State --> Data
    SW["Service worker / runtime cache"] --> UI
  end

  App -. "No network / no real credentials" .- External["GYAuth service — private website source, not in this repository"]
```

**No production auth path is connected to the Demo App.** No third-party analytics, crash reporting, auth SDK or remote code is bundled. The GYAuth website code, PHP dependencies and private operational documentation are intentionally not part of this repository.

## 🧪 Testing & verification

<table>
<tr><th>Suite</th><th>Command</th><th>Result</th></tr>
<tr><td>Unit / reducer / i18n (Vitest)</td><td><code>npm test</code></td><td><strong>12 / 12 passed</strong></td></tr>
<tr><td>Browser interaction groups (Playwright + Chrome)</td><td><code>npm run test:e2e</code></td><td><strong>28 / 28 passed</strong> · 0 runtime errors</td></tr>
<tr><td>Responsive · dark · large text · accessibility · PWA offline</td><td><code>npm run test:responsive</code></td><td><strong>20 / 20 passed</strong> · true offline reload verified</td></tr>
<tr><td>Android APK build</td><td><code>gradlew assembleDebug</code></td><td><strong>BUILD SUCCESSFUL</strong> · v2 signature valid · no INTERNET permission</td></tr>
</table>

- Coverage includes onboarding/relaunch, search/no-results, add via simulated QR and manual built-in samples, Scan to Sign In permission/scanner/confirmation/approval/rejection/invalid/expired/already-used paths, rename/delete, copy, all request decisions, idempotency, notification→detail, activity filters, themes, three languages, reduce-motion, large text, 360–1024 px, service-worker offline reload and no permission API calls.
- **Not verified:** physical Android device/emulator run of the APK; formal WCAG audit; independent security testing. The APK was statically verified only.
- Full evidence: [TEST-REPORT.md](docs/gyauth-authentication-app/TEST-REPORT.md) · [APK Build & Verification](docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md).

## 📁 Repository layout

```text
.
├── README.md                         ← this page (official download + docs)
├── SECURITY.md                       disclosure & secret-handling policy
├── CONTRIBUTING.md                   contribution and review rules
├── CHANGELOG.md                      demo release history
├── LICENSE                           proprietary / all rights reserved
├── .github/                          issue & pull request templates
├── docs/gyauth-authentication-app/   design, pages, tests, build, release gates, screenshots
└── mobile/gyauth-pulse/              GYAuth Authentication App demo
    ├── src/                          React components, pages, i18n, demo store
    ├── public/                       PWA manifest, service worker, icons
    ├── android/                      Capacitor 9 Android source project
    ├── artifacts/demo/               debug-signed APK + SHA-256
    ├── tests/                        Playwright suites
    └── README.md
```

## 🛠 Build from source

### Mobile web / PWA

```bash
cd mobile/gyauth-pulse
npm ci
npm test
npm run build          # dist/ static PWA
npm run preview        # http://127.0.0.1:4174
```

### Android (debug Demo)

Requires JDK 21 and Android SDK platform 37 + build-tools 37. From `mobile/gyauth-pulse`:

```bash
npm install
npm run build
npx cap sync android
cd android
./gradlew --no-daemon assembleDebug
```

On Windows use `gradlew.bat`. Output: `android/app/build/outputs/apk/debug/app-debug.apk`. The built demo artifact is copied to `artifacts/demo/` with a SHA-256 sidecar.

## 📚 Documentation

| Document | What it covers |
|---|---|
| [Documentation hub](docs/gyauth-authentication-app/README.md) | Entry point to all app docs |
| [Pages & interactions](docs/gyauth-authentication-app/PAGES-AND-INTERACTIONS.md) | Every screen, seeded data and interaction state |
| [Design system](docs/gyauth-authentication-app/DESIGN-SYSTEM.md) | Brand, tokens, typography, accessibility, component rules |
| [Test report](docs/gyauth-authentication-app/TEST-REPORT.md) | Actual suite counts, coverage, known limitations |
| [Build & APK guide](docs/gyauth-authentication-app/BUILD-AND-APK.md) | PWA and native build commands |
| [APK build & verification](docs/gyauth-authentication-app/APK-BUILD-AND-VERIFICATION.md) | Actual artifact, checksum, signing and limitations |
| [Release readiness](docs/gyauth-authentication-app/RELEASE-READINESS.md) | Formal production review checklist — all gates open |

## 🚀 Path to production

This repository is deliberately honest about its boundary. Production launch requires:

- [ ] Authentication architecture review: real TOTP/RFC 6238, secure enrolment, anti-replay/rate limiting, Android Keystore-backed secret storage, sync/export policy.
- [ ] Scan to Sign In protocol: browser↔phone transaction binding, device keys/attestation, expiry/replay protection, explicit approval, cancellation and audit logging.
- [ ] Real login requests/notifications, device binding/revocation, account recovery and lost-device workflows.
- [ ] Privacy & data-processing review, retention/consent/legal basis.
- [ ] Third-party TOTP compatibility verification against GYAuth.
- [ ] Independent security test / penetration test and remediation sign-off.
- [ ] Mandatory-2FA rollout plan: enrolment grace period, recovery codes, admin recovery, service-account exceptions, comms, rollback.
- [ ] Official release key custody, release signing/AAB, device/emulator QA, Play Store listing & review.

Nothing above is claimed complete.

## 🤝 Contributing & security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening changes; never include real TOTP secrets, recovery codes, credentials or production logs in issues/PRs.
- Report vulnerabilities privately per [SECURITY.md](SECURITY.md). Do not open public issues for security problems.
- Use fictional sample data in every demo/test.

## License

Copyright © 2026 GYTech / gytech2026. All rights reserved. See [LICENSE](LICENSE). Third-party components remain under their own licenses — see [THIRD_PARTY_NOTICES.md](mobile/gyauth-pulse/THIRD_PARTY_NOTICES.md).

<p align="center"><sub>Built with care for calm, private sign-ins. GYAuth Pulse is a demo preview; production trust must be earned through review, not claimed in a README.</sub></p>
