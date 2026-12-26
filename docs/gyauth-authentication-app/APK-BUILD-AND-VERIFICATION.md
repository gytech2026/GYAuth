# GYAuth Pulse — Android Debug APK Build Record

**Date:** 2026-12-26 (Asia/Kuala_Lumpur)
**Result:** an **installable, debug-signed Demo APK** was built successfully from the GYAuth Pulse demo.

> **Important status:** this is a debug-signed build for local/internal Demo installation and testing. It is **not a production-signed release**, not an AAB, and not approved for public distribution. The app remains a local-only Demo without real TOTP, real sign-in approval, real device binding or recovery. See [PRODUCTION-RELEASE-BLOCKERS.md](PRODUCTION-RELEASE-BLOCKERS.md).

## Actual artifact

| Field | Value |
|---|---|
| Actual file | `GYAuth/mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.1-debug.apk` |
| Size | 8,733,220 bytes (~8.73 MB) |
| SHA-256 | `818af20e8fc29d4aa302fe000154029a879d7d76ed14f3fce45e578db6fbc3b4` |
| SHA-256 sidecar | `GYAuth-Pulse-1.0.0-demo.1-debug.apk.sha256` in the same folder |
| Package / applicationId | `com.gytech.gyauth.pulse.demo` |
| Display label | **GYAuth Pulse Demo** |
| versionCode / versionName | `1` / `1.0.0-demo.1` |
| minSdk / targetSdk / compileSdk | `26` / `37` / `37` |
| Signing | APK Signature Scheme v2 valid; certificate `C=US, O=Android, CN=Android Debug` (fingerprint SHA-256 `f207763e3790f57e22ed30ee1aff19a5e81cb6dbfc9fbabbe293e74c194a6b60`) |
| Permissions | No `android.permission.INTERNET`; only the AndroidX-generated `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. Camera/location/notification runtime permissions are not requested. |
| Backups | `android:allowBackup="false"` |
| Launcher/splash | Branded GYAuth Pulse icon in all densities + adaptive background `#071A2B`, branded splash images; no default Capacitor launcher art remains. |

## Why debug signing only

No official release keystore exists in this workspace, and signing material must not be committed. Android's standard debug key was generated outside the repository by the local toolchain and used automatically by `assembleDebug`. Replacing it with a production release key, secure key custody, Play App Signing and a release pipeline is a separate release-engineering gate.

## What was installed for the build

The prior environment lacked Java/Android tools. Portable copies were installed **outside the repository** under `.dsh/android-build/` (not committed):

- Temurin OpenJDK `21.0.13.1+2` LTS (x64 Windows)
- Android command-line tools `commandlinetools-win-13114758_latest`
- Android SDK platforms `android-36`, `android-37.0`
- Android build-tools `36.0.0`, `37.0.0` and platform-tools `37.0.3`
- Gradle `9.8.2` via the generated wrapper

The generated project lives in `GYAuth/mobile/gyauth-pulse/android/` (Capacitor 9.2.1 template); Capacitor packages were added to `package.json`/`package-lock.json`.

## Reproducible build commands (with JDK + Android SDK available)

From `GYAuth/mobile/gyauth-pulse` on a normal machine with JDK 21+ and Android SDK platform 37/build-tools 37:

```powershell
npm install
npm run build
npx cap sync android
cd android
.\gradlew.bat --no-daemon assembleDebug
```

APK output from that build:

`android/app/build/outputs/apk/debug/app-debug.apk`

In this workspace, child Java processes could not reliably create lock/temp files directly under the original project path/AppData. The successful build therefore ran from a writable copy at `.dsh/android-build/project` with environment variables:

```powershell
$env:JAVA_HOME = '<workspace>\.dsh\android-build\jdk\jdk-21.0.13.1+2'
$env:ANDROID_HOME = '<workspace>\.dsh\android-build\sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:ANDROID_USER_HOME = '<workspace>\.dsh\android-build\android-user-home'
$env:GRADLE_USER_HOME = '<workspace>\.dsh\android-build\gradle-home'
$env:TEMP = '<workspace>\.dsh\android-build\tmp'; $env:TMP = $env:TEMP
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"
```

and copied the generated `GYAuth/mobile/gyauth-pulse/android` source into `.dsh/android-build/project` for Gradle. The source copy under `mobile/gyauth-pulse/android` is the canonical project; `.dsh/android-build` is local tooling/evidence only and is never committed.

## Verification actually performed

- `gradlew.bat --no-daemon assembleDebug` → **BUILD SUCCESSFUL**, 62 tasks (final rebuild: 13 executed, 49 up-to-date).
- `aapt2 dump badging` → package `com.gytech.gyauth.pulse.demo`, versionName `1.0.0-demo.1`, targetSdk 37, application-label `GYAuth Pulse Demo`, **no INTERNET permission**.
- `apksigner verify --verbose --print-certs` → **Verifies**; v2 scheme true; one `Android Debug` signer.
- SHA-256 checksum recorded and copied beside artifact.
- Branded launcher/adaptive icon PNGs and 11 branded splash PNGs generated; source icon is the same GYAuth Pulse mark used by the PWA.

## Not verified / not done

- **No physical Android device or emulator was available to install/launch the APK.** No runtime UI smoke test inside Android WebView, no Play Console internal test, no crash/ANR test on device.
- No release build, AAB, Play Store listing, production signing, key rotation or store review.
- Production authentication (`Scan to Sign In`, real TOTP in app, login requests, device binding, mandatory 2FA) is **not implemented** in this build. The APK packages the existing local Demo only.
