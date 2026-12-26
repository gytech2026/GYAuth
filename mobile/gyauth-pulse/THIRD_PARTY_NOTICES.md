# Third-party notices — GYAuth Pulse Demo

GYAuth Pulse Demo is an official-branded **local-only interactive prototype**. It is built with open-source software; this file records the components that are bundled in `dist/` or used to build/test the demo. No third-party authentication SDK, analytics SDK, crash reporter, push service or network client is included.

## Bundled runtime components

| Component | Version | License | Project |
|---|---:|---|---|
| React | 19.3.1 | MIT | https://github.com/facebook/react |
| React DOM | 19.3.1 | MIT | https://github.com/facebook/react |
| Scheduler (React dependency) | 0.28.0 | MIT | https://github.com/facebook/react |
| @capacitor/core | 9.2.1 | MIT | https://github.com/ionic-team/capacitor |
| @capacitor/android | 9.2.1 | MIT | https://github.com/ionic-team/capacitor |

### MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Build and test tooling (not shipped to users)

| Component | Version | License | Project |
|---|---:|---|---|
| Vite | 8.4.6 | MIT | https://github.com/vitejs/vite |
| Vitest | 4.1.12 | MIT | https://github.com/vitest-dev/vitest |
| TypeScript | 5.9.3 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| Playwright core | 1.66.1 | Apache-2.0 | https://github.com/microsoft/playwright |
| @vitejs/plugin-react | 6.4.0 | MIT | https://github.com/vitejs/vite-plugin-react |
| @capacitor/cli | 9.2.1 | MIT | https://github.com/ionic-team/capacitor |

The exact resolved versions are recorded in `package-lock.json`. Tool licenses are available in their respective `node_modules/*/LICENSE` files after `npm install`. Fonts are the platform system font stack; the demo bundles no web fonts or third-party images. The GYAuth Pulse icon, interface and service glyphs are original SVG/CSS artwork created for this demo.

The generated `android/` project uses Android Gradle Plugin, Gradle and AndroidX/AndroidX SplashScreen libraries under their respective licenses (Apache-2.0/MIT and Android SDK terms). Those libraries are resolved by Gradle at build time; see the generated Gradle dependency reports. The Capacitor Android wrapper includes the MIT-licensed `androidx.webkit` integration referenced in `node_modules/@capacitor/android/capacitor/build.gradle`.
