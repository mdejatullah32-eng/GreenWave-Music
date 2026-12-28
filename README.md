# GreenWave Music V2.1

A mobile-first, local-first music player with on-device audio storage and open-catalog discovery through Audius. No GreenWave account or login is required.

## Features
- Import local audio files into IndexedDB for playback on this browser/device.
- Audius trending discovery, track search and online streaming. Read-only discovery can work without an API key; an optional public API key raises request limits.
- No user account, profile, or login.
- Liked songs, playlists, recently played history, queue, shuffle and repeat.
- Seek bar, volume, sleep timer and equalizer presets using Web Audio API.
- Load LRC/TXT lyrics, with synchronized LRC line display.
- Browser Media Session integration for supported lock-screen/headset playback controls and metadata.
- Export and restore JSON preferences backup. Audio files are deliberately excluded from this small backup.
- Responsive mobile/desktop interface, installable PWA shell, service-worker caching and app icon.
- GitHub Actions syntax/smoke-test workflow and GitHub Pages deployment workflow.

## Run locally
Serve this folder from HTTPS or localhost. Opening the HTML as a file:// URL is not a supported deployment because IndexedDB, service workers and PWA install require a secure context in modern browsers.

## Deploy with GitHub Pages
1. In the repository, open Settings → Pages.
2. Set the build/deployment source to GitHub Actions.
3. Push to main or manually run the Deploy GreenWave to GitHub Pages workflow.
4. Open the published Pages URL. The app shell is cached for subsequent visits.

## Audius
- Online search and streaming use the official Audius JavaScript SDK.
- A public API key is optional for read-only use, but recommended for higher request limits.
- Store only the public API key in Settings. Never put an Audius Bearer Token or API secret in frontend code.
- Track availability, streaming permissions and rights are determined by Audius and the respective creators. The app does not bypass paywalls, geographic restrictions or creator access controls.

## Local data and backup
- Imported audio blobs live in this browser's IndexedDB on this device/profile.
- Clearing browser/site data can permanently delete local audio. Keep original audio files elsewhere.
- JSON backup exports liked IDs, playlists and recently played IDs. It does not include imported audio blobs or guarantee restoration of unavailable online catalog entries.
- Use Settings → Restore backup to restore a GreenWave V2 JSON preferences backup.

## Android playback boundary
The PWA uses the browser Media Session API where supported. This can expose metadata and playback actions to compatible Android browser/installed-PWA controls, but it is not a substitute for a native Android media service. Guaranteed background playback, Android notification controls, audio focus handling, Bluetooth routing, scoped-storage integration and a production APK require a native Android wrapper/service and device testing. These native deliverables are not included in this HTML/CSS/JS repository yet.

## Quality checks
- npm run check checks JavaScript syntax with Node.js 20+.
- npm test runs the repository smoke tests.
- GitHub Actions runs both checks for pushes and pull requests to main.

## Technology
HTML, CSS, JavaScript, IndexedDB, Web Audio API, Media Session API, Audius SDK, PWA service worker and GitHub Actions.

## Rights and distribution
This project is a player and discovery interface, not a grant of music rights. Review Audius platform terms, each creator's terms and applicable local law before public or commercial distribution.