# GYAuth Authentication App — Documentation Hub

**Product:** GYAuth Authentication App · **Brand:** GYAuth Pulse · **Version:** `1.0.0-demo.2`  
**Status:** local-only interactive Demo with a debug-signed Android APK; **not production-ready**.

This public repository is the official download and documentation home for the GYAuth Authentication App. The GYAuth website source, PHP dependencies and operational documentation are private and are not part of this repository.

| Document | Purpose |
|---|---|
| [Pages & interactions](PAGES-AND-INTERACTIONS.md) | Every app screen, seeded demo account/request/device, interaction and state |
| [Design system](DESIGN-SYSTEM.md) | Icon rationale, light/dark/status tokens, typography, components, accessibility |
| [Test report](TEST-REPORT.md) | Actual commands, counts, coverage and known limitations |
| [Build & APK guide](BUILD-AND-APK.md) | PWA and Android native build steps |
| [APK build & verification](APK-BUILD-AND-VERIFICATION.md) | Actual debug APK path, SHA-256, build toolchain, verification and limitations |
| [Release readiness](RELEASE-READINESS.md) | Formal production review checklist — all gates still open |
| [Production delivery audit — 2026-12-26](PRODUCTION-DELIVERY-AUDIT-2026-12-26.md) | Actual repo/tool/signing audit and concrete blockers; production delivery is blocked |
| [Mobile README](../../mobile/gyauth-pulse/README.md) | Source map, quick start, framework choice, demo data/persistence |
| [Screenshots](screenshots/) | App screenshots (light/dark/360/large text/locales) |

## Quick start

```powershell
cd mobile/gyauth-pulse
npm install
npm run dev            # http://127.0.0.1:5174
# production build / preview
npm run build
npm run preview        # http://127.0.0.1:4174
```

## APK

**A debug-signed Demo APK is available in this repository:**

`mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.2-debug.apk`  
SHA-256: `78a1ea1f7363d832498ecdc0cb772cb993243a7d745c06af6dfe9f85c41d0025`

It installs as **GYAuth Pulse Demo** (`com.gytech.gyauth.pulse.demo`, versionName `1.0.0-demo.2`), is v2-signed with the Android Debug certificate, has no INTERNET permission, and packages only the local demo. It is **not a production-signed release**, and no physical-device/emulator install test was possible. Details: [APK-BUILD-AND-VERIFICATION.md](APK-BUILD-AND-VERIFICATION.md).

## Status boundary

The app does not implement real TOTP secret storage/sync, real login approval, Scan to Sign In, device binding or recovery, and mandatory 2FA is not enabled. See [RELEASE-READINESS.md](RELEASE-READINESS.md) before treating any part of this project as a production release.
