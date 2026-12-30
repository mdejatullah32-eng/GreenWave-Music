# Ten Music · Native Android
Clean Kotlin Android rebuild. The legacy app remains preserved on `main`.

## Included
- Native Kotlin app, no WebView shell.
- AndroidX Media3 ExoPlayer and MediaSessionService.
- Audius trending/search and streaming.
- Supabase email/password sign-up and sign-in.
- Local audio document picker.
- GitHub Actions debug APK build.

## Build
Open Actions on branch `ten-music-native-clean`, run **Build Ten Music Android APK**, then download `Ten-Music-Android-debug` after a successful run.

## Requirements
Android API 26+, JDK 17, Gradle 8.13, Android SDK 36.

## Security and rights
Only the Supabase publishable key is included. Never embed service-role or secret keys. Music discovery/streaming follows Audius API and creator permissions. Offline saving will be enabled only for tracks whose creators allow downloads.

## Remaining
Verify the build; test on Android 11; add persistent offline downloads, playlists, likes, profiles and sync; audit RLS; add protected release signing.
