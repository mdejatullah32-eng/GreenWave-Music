# GreenWave Music V4.0

GreenWave Music is an online-first music player with Audius streaming and creator-enabled offline downloads. Downloaded audio and its cover art are saved on this device for offline listening. No GreenWave login is required.

## Build an Android APK from your phone

This repository includes a Capacitor Android wrapper and a GitHub Actions workflow that builds an installable **debug APK** in the cloud. You do not need a computer or Android Studio.

1. Open this repository on GitHub.
2. Tap **Actions**.
3. Select **Build GreenWave Android APK**.
4. Tap **Run workflow**, select the `main` branch, then confirm.
5. Wait for the run to finish successfully.
6. Open that run and find **Artifacts**.
7. Download `GreenWave-Music-Android-debug`, extract the ZIP, and install `app-debug.apk`.
8. If Android asks, allow installation from the browser or file manager you used.

The workflow creates the Android project, packages the current app files, builds the APK, and retains the artifact for 14 days.

## Local build

Requirements: Node.js 20+, Java 21, Android SDK and compatible build tools.

```sh
npm install
npm run build:web
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

APK output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## Android scope and limitations

- The Android app is a Capacitor WebView wrapper around the HTML/CSS/JavaScript player.
- Audius streaming requires an internet connection. Tracks can be downloaded only when the creator allows downloads; downloaded audio and cached cover art are stored in IndexedDB for offline playback.
- Embedded artwork extraction is supported when readable artwork metadata is present in an imported audio file.
- Online discovery and streaming use Audius. Streaming requires internet; creator-enabled downloads can be played offline. Read-only requests may work without a key; an optional public API key may improve request limits.
- No GreenWave account is required.
- This workflow creates a **debug APK**, not a signed Play Store release.
- Background playback and lock-screen controls depend on Android allowing the media session, notification and battery behavior. Test on the target phone.
- Android scoped-storage integration and a dedicated foreground playback service are not separately implemented. Keep original audio files backed up because clearing app data removes local IndexedDB audio.

## Audius key safety

Only a public API key belongs in Settings. Never add an API secret or bearer token to frontend code or this repository.

## Quality checks

```sh
npm run check
npm test
npm run build:web
```

## Rights

This app is a player and discovery interface, not a grant of music rights. Follow Audius terms, creator permissions and applicable law.


## CI validation

The Android workflow runs JavaScript syntax checks and the automated Node.js test suite before generating the Android debug APK.
