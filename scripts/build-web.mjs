import { cp, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";

const files = ["index.html", "styles.css", "manifest.webmanifest", "sw.js"];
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
console.log("Prepared GreenWave V4 web assets and bundled native media-session bridge in www/");
