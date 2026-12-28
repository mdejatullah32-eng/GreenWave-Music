# GreenWave Music V2.0

A mobile-first, no-account music player with local audio storage and online music discovery.

## Features
- Local audio import stored in IndexedDB (audio blobs remain on this device/browser).
- Online music search, trending discovery and streaming through the official Audius JavaScript SDK.
- No user login or profile required.
- Liked tracks, playlists, recently played history and JSON preferences backup.
- Shuffle, repeat, queue, seeking, volume and sleep timer.
- Equalizer presets using Web Audio API (browser support varies).
- LRC/TXT lyrics file loading and synchronized LRC line display.
- Responsive interface and installable PWA shell.

## Run
1. Open this repository in GitHub Pages or serve the folder over HTTPS/localhost.
2. Open the app and go to **Settings**.
3. Create a free Audius API key at https://api.audius.co and paste the API key in Settings.
4. Do not paste an Audius Bearer Token. The frontend only needs the API key.
5. Import audio files from your device to build your offline library.

## Important
- Online playback requires internet access and a working Audius API key.
- Online catalog availability and playback are controlled by Audius and each creator. This app does not bypass paywalls, geographic restrictions, or creator access gates.
- The app does not copy online music into offline storage.
- Local audio is stored in this browser's IndexedDB. Clearing browser/site data can delete it. Keep your original music files and export a settings backup regularly.
- For Android background playback, reliable notifications, persistent playback controls and native file access, package this PWA in a native Android wrapper and implement the appropriate Android media service. A browser tab alone cannot guarantee all native playback behavior.
- This is a project starter, not a guarantee of commercial music rights. Review Audius API terms and each creator's content terms before public or commercial distribution.

## Tech
HTML, CSS, JavaScript, IndexedDB, Web Audio API, Audius SDK, PWA service worker.
