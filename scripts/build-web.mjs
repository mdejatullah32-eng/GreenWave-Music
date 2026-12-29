import { cp, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const files = [
  "index.html",
  "styles.css",
  "v3-home.css",
  "spotify-refresh.css",
  "manifest.webmanifest",
  "sw.js"
];
await rm("www", { recursive: true, force: true });
await mkdir("www/icons", { recursive: true });
for (const file of files) await cp(file, `www/${file}`);
await cp("icons", "www/icons", { recursive: true });
await build({
  entryPoints: ["app.js"],
  bundle: true,
  platform: "browser",
  format: "iife",
  target: ["es2020"],
  outfile: "www/app.js"
});
await cp("v3-home.js", "www/v3-home.js");
await cp("spotify-refresh.js", "www/spotify-refresh.js");
console.log("Prepared GreenWave web assets, Spotify-inspired interface and native media-session bridge in www/");
