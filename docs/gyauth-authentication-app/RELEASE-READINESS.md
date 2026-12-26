# Release Readiness

**Current state: preview interface only — production release NOT ready.**

This preview removes fictional accounts, simulated approvals, sample QR flows and Demo lab. It contains a reusable formal interface shell, branding, three languages, appearance/accessibility preferences, unavailable states and honest privacy/help copy.

Open production gates (all still open):

- [ ] Named experienced authentication implementation owner and independent security reviewer
- [ ] Real RFC 6238 TOTP import/secure storage/offline code acceptance
- [ ] Real camera Scan to Sign In with server transaction binding, device keys, explicit approval, expiry/replay protection
- [ ] Real push requests, linked devices, revocation, recovery, server activity
- [ ] Privacy/retention/legal approval, threat model, independent security review and pen-test closure
- [ ] Isolated staging E2E incl. Google Login, GYAuth Account, third-party TOTP and recovery regression
- [ ] Release signing custodian, release-signed APK/AAB, physical-device acceptance
- [ ] Approved rollback/feature-flag plan and explicit production deployment authorization

See [OWNERSHIP-AND-ACCEPTANCE.md](OWNERSHIP-AND-ACCEPTANCE.md), [ANDROID-RELEASE-OPERATIONS.md](ANDROID-RELEASE-OPERATIONS.md) and [PRODUCTION-DELIVERY-AUDIT-2026-12-26.md](PRODUCTION-DELIVERY-AUDIT-2026-12-26.md).