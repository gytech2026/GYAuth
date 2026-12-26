# Android Release Operations

This document organises the build environment and role ownership. It intentionally contains **no** passwords, private keys, recovery codes or production credentials, and requests none.

## Build environment (verified)

- Workspace: `D:\Storage Space\GYEcosystem\GYTech`.
- Portable JDK: `.dsh/android-build/jdk/jdk-21.0.13.1+2` (Temurin 21.0.13.1+2), outside repo.
- Android SDK: `.dsh/android-build/sdk` with platforms `android-36`, `android-37.0`; build-tools `36.0.0`, `37.0.0`; platform-tools.
- Gradle wrapper 9.8.2 in app `android/`; build workspace copy `.dsh/android-build/project`; caches under `.dsh/android-build/{gradle-home,tmp,android-user-home}`. All outside public repo.
- Build command used: `gradlew.bat --no-daemon assembleDebug` with `JAVA_HOME`, `ANDROID_HOME`/`ANDROID_SDK_ROOT`, temp/cache paths pointed at `.dsh/android-build/*` (workspace ACLs require this copy).
- Current app id `com.gytech.gyauth.app`; namespace same; app label `GYAuth Authentication App`; minSdk 26 / targetSdk 37 / compileSdk 37.
- Device link: `adb devices -l` → no devices. Emulator/system-images absent. No device acceptance has happened.

## Version policy

- Every public commit references one immutable version name + versionCode in `package.json`, `android/app/build.gradle`, and release notes/CHANGELOG.
- `1.0.0-preview.N`: interface preview builds only, debug-signed, never production. Increment versionCode and preview number for any UI/release change.
- `1.0.0-rc.N`: release candidate only after authentication implementation, independent security review, staging E2E and release-signing setup. Must use a separate applicationId/signing chain or explicit migration plan from preview id.
- `1.0.0` / production: only after signed release build, device acceptance, store/release approval and production authorization. Never move/retag a published preview as release.
- Git tag/release only for reviewed artifacts; APK checksum + build log must be recorded. Public GitHub remains app-only.
- Current preview artifact: `GYAuth-Authentication-App-1.0.0-preview.1-debug.apk`, versionCode 3, SHA-256 `832723c06ab63673e753c68aa90e86979a78fa6a6e69a97ad22b01927d1b9d1b`.

## Release signing ownership (role assignment, no secrets requested)

| Role | Owner | Responsibility |
|---|---|---|
| Product owner / release approver | **You (GYTech owner)** | Approves release candidate, version, distribution channel and production go/no-go. |
| Release manager | **To be nominated by you** (cannot be the same as signing custodian) | Runs clean build, records commit/tag/checksum/log, controls artifact distribution. |
| Signing custodian | **To be nominated by you**; must hold credentials in approved secure vault/Play App Signing | Generates/custodies release keystore or Play App Signing enrollment, controls key alias and passwords; never shares secrets in chat, repo, app or CI logs. Provides only public certificate fingerprint to release manager. |
| Independent security reviewer | **To be appointed by you** | Must be independent of implementer; signs architecture/code review and penetration-test closure. |

**No signing passwords, private keys or production credentials are requested in this round.** Before actual release signing, the owner arranges secure handoff directly to the signing custodian / approved CI secret store. No keystore, `.jks`, `.p12`, `key.properties` or signing password enters GitHub or this workspace's public repo. Separate release signing config will be injected only by the custodian's approved environment at build time. Release APK/AAB must be produced and checksum recorded then; current debug APK is not a substitute.

## Real-device acceptance arrangement (to schedule by owner)

| Role | Owner |
|---|---|
| Device lab coordinator | To be nominated by you |
| Android QA tester | To be nominated by you; independent of auth implementer where possible |

Needed equipment: physical Android phone(s), ideally one clean Android 13+ device and one older supported device (minSdk 26), each with camera, Play services/notification capability and test Google account; USB debugging/data cable; isolated staging Wi-Fi; test GYAuth staging accounts only. No production accounts or real user secrets.

Acceptance script (blocked until services exist):
1. Install signed candidate from clean state; verify version/package/signature fingerprint; confirm app id and no unexpected permissions.
2. Camera allow / deny / revoke-while-backgrounded; scan real GYAuth staging QR at valid, expired, already-used, malformed conditions; confirm explicit approval required; verify browser success/reject/expiry/timeout; no auto-login.
3. Real TOTP import via QR and manual key; offline code compared against RFC 6238 test vector/independent reference; clock skew, rollover, backup/restore, wrong key, duplicate account; secure storage/KeyStore + no plaintext export.
4. Push notification allow/deny/offline fallback; request approve/deny/expire/duplicate; device revoke and re-enroll; lost-device recovery; server activity matches app with timestamps and statuses.
5. Regression of Google Login, GYAuth Account, third-party TOTP acceptance and account recovery; rollback drill to server snapshot/feature flag.

Record per test: device model/OS/build, network, account id (test only), steps, expected/actual, screenshots/video/logs, pass/fail, severity. Only after all pass + independent review + owner release go/no-go may a release be published.
