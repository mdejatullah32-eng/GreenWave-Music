import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = "android/app/src/main";
const gradlePath = "android/app/build.gradle";
let gradle = await readFile(gradlePath, "utf8");
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 44").replace(/versionName\s+"[^"]+"/, 'versionName "4.4.0"');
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
const foreground = '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108"><path android:fillColor="#10291D" android:pathData="M0,0h108v108h-108z"/><path android:strokeColor="#35ED89" android:strokeWidth="7" android:strokeLineCap="round" android:strokeLineJoin="round" android:fillColor="#00000000" android:pathData="M13,54h11l6,-14l9,28l10,-38l11,48l10,-32l7,8h11"/><path android:fillColor="#EFFFF5" android:pathData="M51,51h6v6h-6z"/></vector>';
await writeFile(root + "/res/drawable/ic_greenwave_foreground.xml", foreground);
const adaptive = '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/greenwave_icon_bg"/><foreground android:drawable="@drawable/ic_greenwave_foreground"/></adaptive-icon>';
await writeFile(root + "/res/mipmap-anydpi-v26/ic_launcher.xml", adaptive);
await writeFile(root + "/res/mipmap-anydpi-v26/ic_launcher_round.xml", adaptive);
await writeFile(root + "/res/values/greenwave_colors.xml", '<resources><color name="greenwave_icon_bg">#07130D</color></resources>');
console.log("GreenWave 4.4 Android launcher branding applied.");
