# Antennaut for desktop and Android

[Antennaut](https://antennaut.com) is a free SDR and ham radio app: 299 apps, 251 modes in 35 categories, a logbook,
maps, propagation and tools, on a core written in Rust and compiled to WebAssembly. It runs in Chrome or Edge, and the
installers here wrap the same app as a desktop or Android app.

**[Download the latest release](https://github.com/EduardoMoraton/antennaut/releases/latest)**

| System | File | First run |
|---|---|---|
| Windows | `Antennaut-…-win-x64.exe` | Windows SmartScreen may warn about an unknown publisher: **More info → Run anyway**. |
| macOS (Apple Silicon and Intel) | `Antennaut-…-mac-arm64.dmg` / `…-mac-x64.dmg` | The app isn't notarised: right-click it → **Open**, or **System Settings → Privacy & Security → Open Anyway**. If macOS says it is damaged, run `xattr -cr /Applications/Antennaut.app`. |
| Linux | `Antennaut-…-linux-x86_64.AppImage` | `chmod +x` it and run it. |
| Android | `Antennaut-…-android.apk` | Allow installs from your browser or file manager when Android asks. |

## What these are

Thin shells around antennaut.com: the site already works offline after the first run, so a release of the site updates
these too. The desktop app adds what a browser gets from Chrome's own dialogs (a list to pick a USB, serial, HID or
Bluetooth device, and the microphone) and gives permissions to antennaut.com only; links to other sites open in your
browser. The Android app is a Trusted Web Activity: Chrome shows antennaut.com full screen, so WebUSB (an RTL-SDR on an
OTG cable), the microphone and Bluetooth work as they do in Chrome.

The app's own code opens at 1.0. This repository holds only the shells and the build.

## Building

A pushed tag (`v0.7.0`) runs `.github/workflows/release.yml`, which builds every file on GitHub's machines and
attaches it to the release.

- `desktop/`: Electron. `npm install`, `npm start` to try it, `npm run dist` to build for the system you are on.
- `android/`: `twa-manifest.json` for [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap). The APK is
  signed with the owner's key, stored as the `ANDROID_KEYSTORE` (base64) and `ANDROID_KEYSTORE_PASSWORD` secrets; without
  them the release has no APK.
