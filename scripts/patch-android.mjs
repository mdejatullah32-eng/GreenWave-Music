import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = "android/app/src/main";
const gradlePath = "android/app/build.gradle";
let gradle = await readFile(gradlePath, "utf8");
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 43").replace(/versionName\s+"[^"]+"/, 'versionName "4.3.0"');
await writeFile(gradlePath, gradle);
const manifest = root + "/AndroidManifest.xml";
let xml = await readFile(manifest, "utf8");
for (const permission of ["android.permission.FOREGROUND_SERVICE", "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK", "android.permission.WAKE_LOCK", "android.permission.POST_NOTIFICATIONS"]) {
  const tag = '<uses-permission android:name="' + permission + '"/>';
  if (!xml.includes(permission)) xml = xml.replace("<application", tag + "<application");
}
xml = xml.replace(/<application\b([^>]*)>/, (_, attrs) => {
  const clean = attrs.replace(/\sandroid:icon="[^"]*"/, "").replace(/\sandroid:roundIcon="[^"]*"/, "");
  return '<application' + clean + ' android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round">';
});
await writeFile(manifest, xml);
for (const dir of ["res/drawable", "res/mipmap-anydpi-v26", "res/values"]) {
  await mkdir(root + "/" + dir, { recursive: true });
}
const foreground = '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#07130D" android:pathData="M0,0h108v108h-108z"/><path android:fillColor="#20E77C" android:pathData="M20,46h9v16h-9zM36,32h9v44h-9zM52,20h9v68h-9zM68,29h9v50h-9zM84,42h9v24h-9z"/></vector>';
await writeFile(root + "/res/drawable/ic_greenwave_foreground.xml", foreground);
const adaptive = '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/greenwave_icon_bg"/><foreground android:drawable="@drawable/ic_greenwave_foreground"/></adaptive-icon>';
await writeFile(root + "/res/mipmap-anydpi-v26/ic_launcher.xml", adaptive);
await writeFile(root + "/res/mipmap-anydpi-v26/ic_launcher_round.xml", adaptive);
await writeFile(root + "/res/values/greenwave_colors.xml", '<resources><color name="greenwave_icon_bg">#07130D</color></resources>');
console.log("GreenWave Android launcher branding applied.");
