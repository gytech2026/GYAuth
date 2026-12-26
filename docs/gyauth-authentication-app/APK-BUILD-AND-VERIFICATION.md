# APK Build & Verification — Formal Interface Preview 1

**Important:** this is a **debug-signed product-interface preview**, not a release candidate for authentication use. It contains only the honest empty/unavailable interface; no real TOTP, scan-to-sign-in, requests, devices, activity or recovery.

| Field | Value |
|---|---|
| Artifact | `mobile/gyauth-pulse/artifacts/preview/GYAuth-Authentication-App-1.0.0-preview.1-debug.apk` |
| Size | 8,726,204 bytes (~8.73 MB) |
| SHA-256 | `832723c06ab63673e753c68aa90e86979a78fa6a6e69a97ad22b01927d1b9d1b` |
| Sidecar | `GYAuth-Authentication-App-1.0.0-preview.1-debug.apk.sha256` |
| Package | `com.gytech.gyauth.app` |
| Application label | `GYAuth Authentication App` |
| versionCode / versionName | `3` / `1.0.0-preview.1` |
| minSdk / targetSdk | 26 / 37 |
| Permissions | No INTERNET, CAMERA or notification permission; only AndroidX internal dynamic-receiver permission |
| Manifest | `allowBackup=false` |
| Signing | v2 verified; `CN=Android Debug`, cert SHA-256 `f207763e3790f57e22ed30ee1aff19a5e81cb6dbfc9fbabbe293e74c194a6b60` (debug only) |
| Build command | `gradlew.bat --no-daemon assembleDebug` (Gradle 9.8.2, Temurin JDK 21, Android SDK platform/build-tools 37) |
| Build result | BUILD SUCCESSFUL, 62 tasks, log `.dsh/android-build/gradle-build-preview1.log` outside repo |

## Install for interface review

```bash
sha256sum -c GYAuth-Authentication-App-1.0.0-preview.1-debug.apk.sha256
adb install -r GYAuth-Authentication-App-1.0.0-preview.1-debug.apk
```

**Not run on a device:** `adb devices -l` was empty and no emulator/system images were installed. Only static Android build-tool verification was possible.

## Release status

No release-signed APK/AAB exists. No release keystore/password is requested, stored or committed. Production use is blocked on authentication implementation, independent review, release signing custodian, staging E2E and device acceptance. See [ANDROID-RELEASE-OPERATIONS.md](ANDROID-RELEASE-OPERATIONS.md) and [OWNERSHIP-AND-ACCEPTANCE.md](OWNERSHIP-AND-ACCEPTANCE.md).
