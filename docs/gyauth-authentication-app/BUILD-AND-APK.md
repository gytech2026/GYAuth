# Build & Android APK Guide

> **Update 2026-12-26:** A portable JDK/SDK was later installed outside the repository and an **installable debug-signed Demo APK** was built and verified. See [APK-BUILD-AND-VERIFICATION.md](APK-BUILD-AND-VERIFICATION.md) for the artifact path, SHA-256 and limitations. The original blocker notes below describe the earlier environment and the production release gates that still apply (no release signing/device testing).

## 1. Web/PWA demo build (works in this environment)

Requirements: Node.js 20+ and npm. Run from `GYAuth/mobile/gyauth-pulse`:

```powershell
npm install
npm run build          # tsc --noEmit && vite build → dist/
npm run preview        # http://127.0.0.1:4174
```

The built `dist/` is a self-contained static PWA. It can be served from any static host at an origin root. For this task it is only run locally; nothing was published or deployed. The production build registers `public/sw.js` to cache same-origin assets, so after one online load the demo can reload offline (verified in `npm run test:responsive`). The demo app does not need a network for its functional data even in dev.

Icon assets can be regenerated from the SVG source using:

```powershell
node scripts/render-assets.mjs   # uses installed playwright-core + system Chrome; writes public/icons/*.png
```

## 2. Android debug APK status

### Earlier environment result (superseded for debug Demo): no JDK/SDK was installed

The original build attempt could not proceed. A later portable JDK/SDK installation produced a debug-signed APK; see the link at the top. **No production-signed release APK/AAB exists**, and no device/emulator install test was possible.

### Why it could not be produced here

Checked in this Windows environment:

| Requirement | Observed state |
|---|---|
| `java` / `javac` | not found on PATH |
| `gradle` | not found on PATH |
| `adb` / `sdkmanager` / `avdmanager` | not found on PATH |
| `ANDROID_HOME` / `ANDROID_SDK_ROOT` | empty |
| `JAVA_HOME` | empty |
| Standard Android SDK / Android Studio folders | absent (`C:\Users\LIM GUAN YOU\AppData\Local\Android\Sdk`, `C:\Program Files\Android\...`) |

No JDK or Android SDK/emulator is installed; no signing material is present (and none was requested or created). Installing a full Android toolchain is outside the safe, deterministic work for this task and not needed to validate the web prototype. Therefore no native project was generated and no APK was assembled.

### Exact reproducible Capacitor path

`capacitor.config.json` is included and the generated Android project is committed under `mobile/gyauth-pulse/android/`:

```json
{
  "appId": "com.gytech.gyauth.pulse.demo",
  "appName": "GYAuth Pulse Demo",
  "webDir": "dist",
  "server": { "androidScheme": "https" }
}
```

The app name intentionally includes **Demo**, and the id intentionally includes `.demo`; a release build must use its own reviewed identity, signing and privacy disclosures — never this debug identity.

On a machine with:

- a current JDK (install and set `JAVA_HOME`; check `java -version` works),
- Android Studio or Android command-line tools, with an SDK platform/build-tools/licence accepted and `ANDROID_HOME` set,
- Node 20+ and npm,

run from `GYAuth/mobile/gyauth-pulse`:

```powershell
npm install
npm install @capacitor/core @capacitor/android
npm install --save-dev @capacitor/cli
npx cap doctor                 # verify local Android/JDK prerequisites first
npm run build
npx cap add android            # generates ./android (only needed once)
npx cap sync android
cd android
.\gradlew.bat assembleDebug    # macOS/Linux: ./gradlew assembleDebug
```

Expected debug output path (the actual built artifact was copied to `mobile/gyauth-pulse/artifacts/demo/GYAuth-Pulse-1.0.0-demo.1-debug.apk`):

`GYAuth/mobile/gyauth-pulse/android/app/build/outputs/apk/debug/app-debug.apk`

Notes for that future build:

- Use `.\gradlew.bat --no-daemon assembleDebug` in constrained CI if needed.
- This would be a **debug, internal demo APK** only; do not call it production-ready or publish it. No release keystore, Play Store upload, signing config or formal release is part of this task.
- Capacitor wraps the same static `dist/` in a WebView; it does not change the app's local-only nature. Do not add network permissions/plugins as part of the Demo wrapper.
- The `android/` source folder is checked in; build outputs, `.gradle/` caches, local SDK paths and signing material are ignored. Treat the native project as under review; it is not evidence of security testing.
- Current npm registry versions at the time of writing are Capacitor CLI/Android `9.2.1`; if Capacitor's Android requirements have advanced, run `npx cap doctor` and follow the reported JDK/SDK requirement.

If a native binary is required immediately, use the local PWA in a Chrome Android device via `npm run preview` reachable on the LAN/port-forward (one online load, then offline-capable), or open `dist/` via an internal static server. That is still the local demo, not an installed production authenticator.

## 3. Test commands

```powershell
cd GYAuth/mobile/gyauth-pulse
npm test
npm run test:e2e
npm run test:responsive
```

See [TEST-REPORT.md](TEST-REPORT.md) for results and limitations.
