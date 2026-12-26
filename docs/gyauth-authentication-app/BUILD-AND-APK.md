# Build Guide

From `mobile/gyauth-pulse`:

```bash
npm ci
npm test
npm run build
npm run preview       # http://127.0.0.1:4174 (keep running for responsive suite)
npm run test:e2e
npm run test:responsive
```

Android debug preview build requires JDK 21 and Android SDK platform 37/build-tools 37:

```bash
npx cap sync android
cd android
./gradlew --no-daemon assembleDebug
```

The debug preview artifact is copied to `artifacts/preview/` with SHA-256 sidecar. See [APK-BUILD-AND-VERIFICATION.md](APK-BUILD-AND-VERIFICATION.md) and [ANDROID-RELEASE-OPERATIONS.md](ANDROID-RELEASE-OPERATIONS.md). No release key/password is requested; never commit signing material. Release-signed APK/AAB does not exist yet.