# Ownership and Acceptance — Production Workstreams

**Accountable role assignments are intentionally role-based. Named people for the starred roles must be appointed by the GYTech product owner; this assistant is not an authentication engineer or independent security reviewer and is not assigned implementation ownership.**

## Role assignments

| Role | Assignment | Authority / independence |
|---|---|---|
| Product owner | **You (GYTech owner)** | Product scope, privacy/rollback approval, production go/no-go, appoints people. |
| Authentication implementation owner* | To be appointed by you; experienced auth developer | Designs/implements real TOTP, scan login, devices, activity; writes tests and threat model inputs. |
| Independent security reviewer* | To be appointed by you; must not report to or be the implementer | Threat model review, code/design review, pen-test and remediation sign-off; can block release. |
| Device/QR backend owner* | Can be same experienced developer as above only with reviewer independence | Server sessions, token entropy/TTL, replay protection, device keys/attestation as appropriate, FCM. |
| Release manager & signing custodian | Release manager & signing custodian as in [ANDROID-RELEASE-OPERATIONS.md](ANDROID-RELEASE-OPERATIONS.md) | Build/tag/checksum; secret custody. |

`*` = named owner required before that workstream starts production implementation.

## Required acceptance conditions by workstream

### 1. Real TOTP (Authenticator)

**Owner:** Authentication implementation owner. **Independent reviewer:** Security reviewer. **QA:** Device tester.

Acceptance:
- Import `otpauth://totp` QR and manual base32 secret with issuer/account/digits/period/algorithm validation; reject malformed, duplicates with explicit handling; no demo/sample keys or placeholder secrets.
- RFC 6238 HOTP/TOTP verified against official vectors; offline generation in airplane mode; correct 30s rollover and documented skew; six/eight digits, SHA1/SHA256/SHA512 supported where advertised.
- Secrets stored in Android Keystore-backed protected storage/native secure storage; never localStorage, logs, analytics, crash reports, backups or screenshots; backup/export/rooted-device policy reviewed; delete/wipe verified.
- Reusable account list: labels, issuers, favourites, sort, rename, delete; long labels and large text.
- Threat model incl. secret exfiltration, screen capture, clipboard, cloud backup, device loss; security review signed.

### 2. Scan to Sign In

**Owner:** Device/QR backend owner with auth implementation owner. **Reviewer:** independent security reviewer. **QA:** device tester + browser tester.

Acceptance:
- Website login/staging page creates high-entropy, single-use, short-TTL request bound to browser session + CSRF and callback origin; polls only own request; no approval implies no session.
- App requests real camera permission with clear purpose; denial leaves TOTP/settings/help fully usable; camera opens only on scanner, releases on leave/background; real CameraX/ML Kit/ZXing integration (no simulated samples).
- QR encodes only opaque request id/challenge, no secrets. App displays target service, account hint, device/browser/location/time from trusted server data; user explicitly approves or rejects. No automatic approval.
- Device-bound key (Android Keystore; attestation where required) signs decision over challenge/nonce/expiry/decision; server validates signature, binding, expiry, replay, state; duplicate/expired/tampered/revoked cases accurate.
- Browser receives real result and establishes session only on approve; deny/timeout/cancel states accurate; rate limits/audit logs; logout/cancel on browser clears request.
- Independent review + staging E2E matrix + production authorization and rollback plan. **Current preview has no such flow.**

### 3. Devices

**Owner:** Device/QR backend owner. **Reviewer:** security reviewer. **QA:** device tester.

Acceptance:
- Server-side device enrollment/identity tied to account and key; list real devices with last-seen/current indicator from server; rename, revoke, confirm revoke, immediate key/session invalidation and offline behavior; lost-device recovery via approved recovery-code/admin flow (re-enroll after revoke, audit trail); no fictional devices/local-only state.
- Revocation and recovery tested on real devices incl. lost/stolen scenario; security review signed.

### 4. Activity

**Owner:** Backend owner. **Reviewer:** security reviewer + privacy/legal. **QA:** browser + device tester.

Acceptance:
- Server-recorded append-only/audited activity (approved/denied/expired/login/enrollment/revoke/recovery) with actor, app/device, approximate location only if policy approved, timestamps, result; API authz/account scoping; no local demo events.
- App displays server truth with filters/detail and handles pagination/offline/caching/staleness explicitly; records retained/redacted per approved privacy policy; user deletion/export rights considered.
- Reconciliation test: app actions ↔ server audit ↔ browser outcome match exactly; duplicate/idempotency verified.

### 5. Settings / product interface (this round)

**Owner:** UI maintainer (this round: product interface refactor only). **Status:** interface implemented for brand/language/theme/reduce-motion/large text; preview only. Notification preferences/real push remain unavailable and are required acceptance for Devices/Requests once backend + FCM configured.

## Gates before any production connection

1. Named implementation owner + independent security reviewer appointed and documented.
2. Threat model/architecture review; code review; dependency review; pen-test and remediation closure.
3. Isolated staging environment + test accounts; full E2E acceptance incl. real TOTP vectors, real camera QR, approve/deny/expire/replay, device revoke/recovery, Google Login/GYAuth Account/third-party TOTP/recovery regression.
4. Release signing custodian + signed release APK/AAB + device acceptance.
5. Privacy notice/retention/recovery and rollback/feature-flag plan approved by owner; explicit production authorization.

Until all gates close: **do not connect preview to production accounts; do not enable production auth changes; do not label preview debug APK as release.**
