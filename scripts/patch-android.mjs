import { readFile, writeFile, mkdir, rm } from "node:fs/promises";

const root = "android/app/src/main";
const gradlePath = "android/app/build.gradle";
const rootGradlePath = "android/build.gradle";

let rootGradle = await readFile(rootGradlePath, "utf8");
if (!rootGradle.includes("kotlin-gradle-plugin")) {
  const classpath = "        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.22'";
  if (rootGradle.includes("dependencies {")) {
    rootGradle = rootGradle.replace("dependencies {", "dependencies {\n" + classpath);
  } else {
    throw new Error("Could not locate root Gradle buildscript dependencies for Kotlin plugin.");
  }
  await writeFile(rootGradlePath, rootGradle);
}

let gradle = await readFile(gradlePath, "utf8");
if (!gradle.includes("kotlin-android")) {
  const androidPlugin = "apply plugin: 'com.android.application'";
  if (gradle.includes(androidPlugin)) {
    gradle = gradle.replace(androidPlugin, androidPlugin + "\napply plugin: 'kotlin-android'");
  } else if (gradle.includes("plugins {")) {
    gradle = gradle.replace("plugins {", "plugins {\n    id 'org.jetbrains.kotlin.android'");
  } else {
    throw new Error("Could not locate Android application plugin declaration.");
  }
}
if (!gradle.includes("kotlinOptions")) {
  // Place Kotlin compiler options immediately inside the Android DSL block.
  // Appending near the file's final brace can put this DSL at project scope.
  const androidBlock = gradle.match(/\bandroid\s*\{/);
  if (!androidBlock || androidBlock.index === undefined) {
    throw new Error("Could not locate app Gradle android block.");
  }
  const insertAt = androidBlock.index + androidBlock[0].length;
  gradle = gradle.slice(0, insertAt) + "\n    kotlinOptions {\n        jvmTarget = '17'\n    }" + gradle.slice(insertAt);
}
gradle = gradle.replace(/versionCode\s+\d+/, "versionCode 45").replace(/versionName\s+"[^"]+"/, 'versionName "4.5.0"');
await writeFile(gradlePath, gradle);

const kotlinDir = root + "/java/com/greenwave/music";
await mkdir(kotlinDir, { recursive: true });
const javaDir = root + "/java/com/greenwave/music";
await rm(javaDir + "/MainActivity.java", { force: true });
const kotlinActivity = `package com.greenwave.music

import android.graphics.Color
import android.os.Bundle
import com.getcapacitor.BridgeActivity

/**
 * Native Android entry point for GreenWave Music.
 * The existing web experience remains inside Capacitor while Android
 * lifecycle and system-bar behavior are owned by Kotlin.
 */
class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = Color.rgb(7, 19, 13)
        window.navigationBarColor = Color.rgb(7, 19, 13)
        @Suppress("DEPRECATION")
        window.decorView.systemUiVisibility = 0
    }
}
`;
await writeFile(kotlinDir + "/MainActivity.kt", kotlinActivity);

const manifest = root + "/AndroidManifest.xml";
let xml = await readFile(manifest, "utf8");
for (const permission of ["android.permission.FOREGROUND_SERVICE", "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK", "android.permission.WAKE_LOCK", "android.permission.POST_NOTIFICATIONS"]) {
  const tag = '<uses-permission android:name="' + permission + '"/>';
  if (!xml.includes(permission)) xml = xml.replace("<application", tag + "<application");
}
xml = xml.replace(/android:name="[^"]*MainActivity"/, 'android:name=".MainActivity"');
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
console.log("GreenWave 4.5 Kotlin Android entry point and launcher branding applied.");
