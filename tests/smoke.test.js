const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

test("main app shell includes all primary views and player", () => {
  const html = read("index.html");
  for (const id of ["view-home", "view-search", "view-library", "view-liked", "view-playlists", "view-online", "view-explore", "view-settings", "audio", "downloadsOnly"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing app view or control: " + id);
  }
  assert.ok(html.includes("styles.css"));
  assert.ok(html.includes("app.js"));
  assert.ok(html.includes("v3-home.css"));
  assert.ok(html.includes("v3-home.js"));
});

test("app source parses and contains core capabilities", () => {
  const js = read("app.js");
  for (const feature of ["indexedDB.open", "getTrendingTracks", "searchOnline", "MediaMetadata", "setActionHandler", "restoreBackup", "removeLocalTrack", "AudioContext"]) {
    if (feature === "restoreBackup") assert.ok(read("index.html").includes('id="restoreBackup"'));
    else if (feature === "removeLocalTrack") assert.ok(js.includes("function removeLocalTrack"));
    else assert.ok(js.includes(feature), "Missing capability: " + feature);
  }
});

test("PWA manifest references app icons", () => {
  const manifest = JSON.parse(read("manifest.webmanifest"));
  assert.equal(manifest.name, "GreenWave Music");
  assert.ok(manifest.icons.length >= 1);
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)));
});

test("service worker precaches local app shell only", () => {
  const sw = read("sw.js");
  for (const file of ["index.html", "styles.css", "app.js", "manifest.webmanifest"]) assert.ok(sw.includes(file));
  assert.ok(sw.includes('request.method!=="GET"'));
});

test("frontend does not contain an Audius bearer token", () => {
  const source = read("app.js") + read("index.html");
  assert.doesNotMatch(source, /Bearer\\s+[A-Za-z0-9._-]{20,}/i);
});

test("V4 home assets are included in web and Android builds", () => {
  const build = read("scripts/build-web.mjs");
  const sw = read("sw.js");
  assert.ok(build.includes('"v3-home.css"'));
  assert.ok(build.includes('cp("v3-home.js", "www/v3-home.js")'));
  assert.ok(sw.includes('"./v3-home.css"'));
  assert.ok(sw.includes('"./v3-home.js"'));
});

test("Android Kotlin Media3 playback supports local offline tracks", () => {
  const native = read("scripts/patch-native-android.mjs");
  const app = read("app.js");
  for (const method of ["getLocalTrackUri", "beginLocalTrackUpload", "writeLocalTrackChunk", "finishLocalTrackUpload", "deleteLocalTrack", "clearLocalTracks"]) {
    assert.ok(native.includes("fun " + method), "Missing native bridge method: " + method);
  }
  for (const feature of ["MediaSessionService", "ExoPlayer", "GreenWavePlaybackPlugin", "FOREGROUND_SERVICE_MEDIA_PLAYBACK"]) {
    assert.ok(native.includes(feature), "Missing Android playback feature: " + feature);
  }
  assert.ok(app.includes("async function nativeLocalTrackUrl"));
  assert.ok(app.includes("NativePlayback.writeLocalTrackChunk"));
  assert.ok(app.includes("NativePlayback.play({url:source"));
});

test("Native playback failures retain a WebView audio fallback", () => {
  const app = read("app.js");
  assert.ok(app.includes("Native playback unavailable; using WebView audio"));
  assert.ok(app.includes("audio.src=url(t)"));
  assert.ok(app.includes("audio.src=await onlineStream(t)"));
});
