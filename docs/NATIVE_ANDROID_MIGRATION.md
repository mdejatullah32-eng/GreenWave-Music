# GreenWave Music: Native Android Migration

## Goal

Move Android playback and the Android-facing application shell from the current Capacitor WebView toward a native Kotlin Android application while preserving the existing web experience until the native replacement is proven.

The current production app is a Capacitor 6 WebView. It is not yet a Kotlin/Jetpack Compose application. This migration is deliberately incremental.

## Non-negotiable product requirements

- Preserve the GreenWave Music identity and dark green visual language.
- Keep online streaming internet-dependent.
- Keep downloaded tracks playable offline.
- Preserve Audius discovery/search and track artwork where the provider supplies it.
- Keep playlists, liked tracks, search, downloads, and the full-screen player.
- Support Android background playback, lock-screen controls, headset controls, and notification controls.
- Do not remove the existing app until the native replacement passes build and playback checks.

## Target Android stack

- Kotlin for Android application and platform integration.
- Jetpack Compose and Material 3 for the native interface.
- AndroidX Media3 ExoPlayer for streaming and downloaded audio playback.
- Media3 MediaSessionService for background playback and system media controls.
- Room for durable local library metadata; app-private files for downloaded audio/artwork.
- Existing Audius service as the initial online catalogue source. Backend/auth changes are out of scope until the current app's data contract is mapped.

## Migration stages

### Stage 0: Safety and inventory
- Work on native-android-migration, not main.
- Record the current Capacitor architecture and build process.
- Inventory existing screens, storage formats, API calls, and playback behaviours before replacing anything.

### Stage 1: Native Android foundation
- Add a reproducible Gradle/Kotlin Android project.
- Add Media3 playback and MediaSessionService.
- Add a small, testable bridge between the existing web UI and native playback while the UI migration is underway.
- Verify foreground-service declarations and Android 11 compatibility.

### Stage 2: Native interface
- Implement the home, search, library, playlist, and full-screen player surfaces in Compose.
- Match the approved GreenWave layouts and interaction rules.
- Keep accessibility, small-screen layout, and low-memory performance in scope.

### Stage 3: Data and offline library
- Map existing Audius track records and IndexedDB downloads.
- Migrate or safely re-download local files; never silently discard existing downloads.
- Persist likes, playlists, and metadata with a versioned migration.

### Stage 4: Validation and release
- Build debug APKs in GitHub Actions.
- Test online playback, offline playback, artwork, seek, queue, background playback, notification controls, and process recreation.
- Only consider replacing the current app after the native build passes the checklist.

## Current build facts

- Capacitor dependencies are version 6.x.
- The current Android project is generated in CI by npx cap add android.
- scripts/patch-android.mjs currently patches app version, manifest permissions, and launcher icon resources.
- The current project uses a Java Capacitor MainActivity template; Kotlin/Compose and Media3 are not yet configured.
- The existing media-session JavaScript plugin does not, by itself, prove that a custom native Media3 playback service exists.

## Acceptance checklist

- [ ] Kotlin Android project compiles in GitHub Actions.
- [ ] Media3 service can start, play, pause, seek, and stop a test stream.
- [ ] Notification and lock-screen transport controls work while the app is backgrounded.
- [ ] Audio continues appropriately when the screen turns off.
- [ ] Downloaded audio plays without network access.
- [ ] Existing app remains buildable until feature parity is reached.
- [ ] Android 11 / API 30 device smoke test passes.
