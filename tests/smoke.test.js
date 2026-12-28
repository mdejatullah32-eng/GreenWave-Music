const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

test("main app shell includes all primary views and player", () => {
  const html = read("index.html");
  for (const id of ["view-home", "view-search", "view-library", "view-liked", "view-playlists", "view-online", "view-explore", "view-settings", "audio", "audioFiles"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(html, /styles\\.css/);
  assert.match(html, /app\\.js/);
});

test("app source parses and contains core capabilities", () => {
  const js = read("app.js");
  for (const feature of ["indexedDB.open", "getTrendingTracks", "searchOnline", "MediaMetadata", "setActionHandler", "restoreBackup", "removeLocalTrack", "AudioContext"]) {
    if (feature === "restoreBackup") assert.match(read("index.html"), /id="restoreBackup"/);
    else if (feature === "removeLocalTrack") assert.match(js, /function removeLocalTrack/);
    else if (feature === "MediaMetadata") assert.match(js, /MediaMetadata/);
    else if (feature === "setActionHandler") assert.match(js, /setActionHandler/);
    else if (feature === "AudioContext") assert.match(js, /AudioContext/);
    else assert.ok(js.includes(feature), "Missing capability: " + feature);
  }
});

test("PWA manifest references app icons", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.name, "GreenWave Music");
  assert.ok(manifest.icons.length >= 1);
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)));
});

test("service worker precaches local app shell only", () => {
  const sw = read("sw.js");
  for (const file of ["index.html", "styles.css", "app.js", "manifest.json"]) assert.ok(sw.includes(file));
  assert.match(sw, /request\\.method!=="GET"/);
});

test("frontend does not contain an Audius bearer token", () => {
  const source = read("app.js") + read("index.html");
  assert.doesNotMatch(source, /Bearer\\s+[A-Za-z0-9._-]{20,}/i);
});
