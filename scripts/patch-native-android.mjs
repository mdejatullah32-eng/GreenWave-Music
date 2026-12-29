import { readFile, writeFile, mkdir, rm } from "node:fs/promises";

const appGradlePath = "android/app/build.gradle";
const rootGradlePath = "android/build.gradle";
const mainRoot = "android/app/src/main";
let appGradle = await readFile(appGradlePath, "utf8");
let rootGradle = await readFile(rootGradlePath, "utf8");

if (!rootGradle.includes("kotlin-gradle-plugin")) {
  rootGradle = rootGradle.replace(
    /dependencies\s*\{/,
    match => match + "\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.24'"
  );
}
if (!appGradle.includes("org.jetbrains.kotlin.android")) {
  appGradle = appGradle.replace(
    /plugins\s*\{/,
    match => match + "\n    id 'org.jetbrains.kotlin.android'"
  );
}
if (!appGradle.includes("androidx.media3:media3-exoplayer")) {
  appGradle = appGradle.replace(
    /dependencies\s*\{/,
    match => match + "\n    implementation 'androidx.media3:media3-exoplayer:1.4.1'\n    implementation 'androidx.media3:media3-session:1.4.1'"
  );
}
if (!appGradle.includes("kotlinOptions")) {
  appGradle += "\n\ntasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompile).configureEach { kotlinOptions { jvmTarget = '17' } }\n";
}
await writeFile(rootGradlePath, rootGradle);
await writeFile(appGradlePath, appGradle);

const javaDir = mainRoot + "/java/com/greenwave/music";
const kotlinDir = mainRoot + "/java/com/greenwave/music";
await mkdir(javaDir, { recursive: true });
await mkdir(kotlinDir, { recursive: true });

const mainActivity = `package com.greenwave.music

import android.os.Bundle
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(GreenWavePlaybackPlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
`;
await rm(javaDir + "/MainActivity.java", { force: true });
await writeFile(kotlinDir + "/MainActivity.kt", mainActivity);

const service = `package com.greenwave.music

import androidx.media3.common.AudioAttributes
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

class GreenWavePlaybackService : MediaSessionService() {
    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val player = ExoPlayer.Builder(this).build().apply {
            setAudioAttributes(AudioAttributes.DEFAULT, true)
            setHandleAudioBecomingNoisy(true)
        }
        mediaSession = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }

    override fun onDestroy() {
        mediaSession?.let { session ->
            session.player.release()
            session.release()
        }
        mediaSession = null
        super.onDestroy()
    }
}
`;
await writeFile(kotlinDir + "/GreenWavePlaybackService.kt", service);

const plugin = `package com.greenwave.music

import android.content.ComponentName
import android.content.Intent
import androidx.core.content.ContextCompat
import androidx.media3.common.AudioAttributes
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.common.util.concurrent.ListenableFuture

@CapacitorPlugin(name = "GreenWavePlayback")
class GreenWavePlaybackPlugin : Plugin() {
    private var controllerFuture: ListenableFuture<MediaController>? = null
    private var controller: MediaController? = null

    private fun connect(call: PluginCall, action: (MediaController) -> Unit) {
        controller?.let {
            action(it)
            return
        }
        try {
            val serviceIntent = Intent(context, GreenWavePlaybackService::class.java)
            ContextCompat.startForegroundService(context, serviceIntent)
            val token = SessionToken(context, ComponentName(context, GreenWavePlaybackService::class.java))
            val future = MediaController.Builder(context, token).buildAsync()
            controllerFuture = future
            future.addListener({
                try {
                    val ready = future.get()
                    controller = ready
                    action(ready)
                } catch (error: Exception) {
                    call.reject("Could not connect to native playback: " + (error.message ?: "unknown error"))
                }
            }, ContextCompat.getMainExecutor(context))
        } catch (error: Exception) {
            call.reject("Could not start native playback: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun play(call: PluginCall) {
        val url = call.getString("url")
        if (url.isNullOrBlank()) {
            call.reject("A playable audio URL is required.")
            return
        }
        val title = call.getString("title") ?: "Unknown track"
        val artist = call.getString("artist") ?: "Unknown artist"
        val artwork = call.getString("artwork")
        connect(call) { player ->
            val metadata = MediaMetadata.Builder()
                .setTitle(title)
                .setArtist(artist)
                .apply { if (!artwork.isNullOrBlank()) setArtworkUri(android.net.Uri.parse(artwork)) }
                .build()
            player.setMediaItem(MediaItem.Builder().setUri(url).setMediaMetadata(metadata).build())
            player.prepare()
            player.play()
            call.resolve()
        }
    }

    @PluginMethod
    fun pause(call: PluginCall) {
        connect(call) { it.pause(); call.resolve() }
    }

    @PluginMethod
    fun resume(call: PluginCall) {
        connect(call) { it.play(); call.resolve() }
    }

    @PluginMethod
    fun setVolume(call: PluginCall) {
        val requested = call.getDouble("volume")
        if (requested == null || requested.isNaN()) {
            call.reject("volume must be a number between 0 and 1.")
            return
        }
        val volume = requested.coerceIn(0.0, 1.0).toFloat()
        connect(call) { player -> player.volume = volume; call.resolve() }
    }

    @PluginMethod
    fun seekTo(call: PluginCall) {
        val position = call.getLong("positionMs")
        if (position == null || position < 0L) {
            call.reject("positionMs must be a non-negative number.")
            return
        }
        connect(call) { it.seekTo(position); call.resolve() }
    }

    @PluginMethod
    fun getState(call: PluginCall) {
        connect(call) { player ->
            val state = com.getcapacitor.JSObject()
            state.put("isPlaying", player.isPlaying)
            state.put("positionMs", player.currentPosition.coerceAtLeast(0L))
            state.put("durationMs", if (player.duration > 0L) player.duration else 0L)
            state.put("ended", player.playbackState == androidx.media3.common.Player.STATE_ENDED)
            call.resolve(state)
        }
    }

    @PluginMethod
    fun stop(call: PluginCall) {
        connect(call) { it.stop(); call.resolve() }
    }

    override fun handleOnDestroy() {
        controllerFuture?.let { MediaController.releaseFuture(it) }
        controller = null
        controllerFuture = null
        super.handleOnDestroy()
    }
}
`;
await writeFile(kotlinDir + "/GreenWavePlaybackPlugin.kt", plugin);

const manifestPath = mainRoot + "/AndroidManifest.xml";
let manifest = await readFile(manifestPath, "utf8");
if (!manifest.includes("GreenWavePlaybackService")) {
  const serviceTag = '<service android:name="com.greenwave.music.GreenWavePlaybackService" android:exported="true" android:foregroundServiceType="mediaPlayback"><intent-filter><action android:name="androidx.media3.session.MediaSessionService"/></intent-filter></service>';
  manifest = manifest.replace("</application>", serviceTag + "</application>");
}
if (!manifest.includes("android.permission.FOREGROUND_SERVICE")) {
  manifest = manifest.replace("<application", '<uses-permission android:name="android.permission.FOREGROUND_SERVICE"/><application');
}
if (!manifest.includes("android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK")) {
  manifest = manifest.replace("<application", '<uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK"/><application');
}
await writeFile(manifestPath, manifest);

console.log("GreenWave native Kotlin Media3 playback foundation installed.");
