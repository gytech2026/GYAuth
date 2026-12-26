# GYAuth Authentication App — Documentation

**Product:** GYAuth Authentication App · **Interface state:** preview · **Version:** `1.0.0-preview.1`  
**Status:** reusable product UI only; authentication services are not connected.

This public repository is the official app download and documentation home. Website source, database configuration, user data and signing material are private and are not included.

| Document | Purpose |
|---|---|
| [Pages and interactions](PAGES-AND-INTERACTIONS.md) | Preview screens, empty/unavailable states and removed demo features |
| [Design system](DESIGN-SYSTEM.md) | Brand mark, palette, typography, accessibility and reusable components |
| [Test report](TEST-REPORT.md) | Actual commands, counts, scope limits |
| [APK build record](APK-BUILD-AND-VERIFICATION.md) | Artifact path, checksum, version, signature facts |
| [Android release operations](ANDROID-RELEASE-OPERATIONS.md) | Portable toolchain, version policy, signing custodian and device acceptance roles |
| [Ownership and acceptance](OWNERSHIP-AND-ACCEPTANCE.md) | Accountable roles and conditions for real TOTP, Scan to Sign In, devices, activity |
| [Release readiness](RELEASE-READINESS.md) | Production gates still open |
| [Production delivery audit](PRODUCTION-DELIVERY-AUDIT-2026-12-26.md) | Audit evidence and production blockers |
| [Mobile source README](../../mobile/gyauth-pulse/README.md) | Source map and local commands |
| [Screenshots](screenshots/) | Current formal preview screenshots only |

## Preview APK

`mobile/gyauth-pulse/artifacts/preview/GYAuth-Authentication-App-1.0.0-preview.1-debug.apk`  
SHA-256: `832723c06ab63673e753c68aa90e86979a78fa6a6e69a97ad22b01927d1b9d1b`

Debug-signed preview only. Not a production release and not device-tested. Real account, code, approval or activity data does not exist in this build.

## What remains blocked

Real TOTP secret import/storage, real camera QR scanning and server-side sign-in approval, push requests, device binding/revocation/recovery, real activity and production release signing are not implemented. See [ownership and acceptance](OWNERSHIP-AND-ACCEPTANCE.md) and the [audit](PRODUCTION-DELIVERY-AUDIT-2026-12-26.md).
