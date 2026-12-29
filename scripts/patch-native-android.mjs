import { readFile, writeFile, mkdir, rm } from "node:fs/promises";

const appGradlePath = "android/app/build.gradle";
const rootGradlePath = "android/build.gradle";
const mainRoot = "android/app/src/main";
let appGradle = await readFile(appGradlePath, "utf8");
let rootGradle = await readFile(rootGradlePath, "utf8");

if (!rootGradle.includes("kotlin-gradle-plugin")) {
  rootGradle = rootGradle.replace(
    /dependencies\\s*\\{/,
    match => match + "\\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:1.9.24'"
  );
}
if (!appGradle.includes("org.jetbrains.kotlin.android")) {
  appGradle = appGradle.replace(/plugins\\s*\\{/, match => match + "\\n    id 'org.jetbrains.kotlin.android'");
}
if (!appGradle.includes("androidx.media3:media3-exoplayer")) {
  appGradle = appGradle.replace(
    /dependencies\\s*\\{/,
    match => match + "\\n    implementation 'androidx.media3:media3-exoplayer:1.4.1'\\n    implementation 'androidx.media3:media3-session:1.4.1'"
  );
}
if (!appGradle.includes("kotlinOptions")) {
  appGradle += "\\n\\ntasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompile).configureEach { kotlinOptions { jvmTarget = '17' } }\\n";
}
await writeFile(rootGradlePath, rootGradle);
await writeFile(appGradlePath, appGradle);

const kotlinDir = mainRoot + "/java/com/greenwave/music";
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
await rm(kotlinDir + "/MainActivity.java", { force: true });
await writeFile(kotlinDir + "/MainActivity.kt", mainActivity);

const service = `package com.greenwave.music

import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

class GreenWavePlaybackService : MediaSessionService() {
    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val player = ExoPlayer.Builder(this).build().apply {
            setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(C.USAGE_MEDIA)
                    .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                    .build(),
                true
            )
            setHandleAudioBecomingNoisy(true)
        }
        mediaSession = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = mediaSession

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
import android.net.Uri
import android.util.Base64
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.common.util.concurrent.ListenableFuture
import java.io.File
import java.io.FileOutputStream

@CapacitorPlugin(name = "GreenWavePlayback")
class GreenWavePlaybackPlugin : Plugin() {
    private var controllerFuture: ListenableFuture<MediaController>? = null
    private var controller: MediaController? = null
    private var uploadFile: File? = null
    private var uploadStream: FileOutputStream? = null

    private fun connect(call: PluginCall, action: (MediaController) -> Unit) {
        controller?.let { action(it); return }
        try {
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
            }, androidx.core.content.ContextCompat.getMainExecutor(context))
        } catch (error: Exception) {
            call.reject("Could not connect to native playback: " + (error.message ?: "unknown error"))
        }
    }

    private fun safeTrackFile(name: String): File {
        val safe = name.replace(Regex("[^A-Za-z0-9_-]"), "_").take(80).ifBlank { "track" }
        val dir = File(context.filesDir, "greenwave-tracks")
        if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("Could not create local music storage")
        return File(dir, "$safe.audio")
    }

    @PluginMethod
    fun getLocalTrackUri(call: PluginCall) {
        try {
            val name = call.getString("fileName") ?: run { call.reject("fileName is required"); return }
            val file = safeTrackFile(name)
            if (!file.exists() || file.length() == 0L) {
                call.resolve(JSObject().put("url", ""))
            } else {
                call.resolve(JSObject().put("url", Uri.fromFile(file).toString()))
            }
        } catch (error: Exception) {
            call.reject("Could not check local track cache: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun beginLocalTrackUpload(call: PluginCall) {
        try {
            val name = call.getString("fileName") ?: run { call.reject("fileName is required"); return }
            uploadStream?.close()
            val file = safeTrackFile(name)
            uploadFile = file
            uploadStream = FileOutputStream(file, false)
            call.resolve()
        } catch (error: Exception) {
            uploadStream = null
            uploadFile = null
            call.reject("Could not prepare local track: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun writeLocalTrackChunk(call: PluginCall) {
        try {
            val encoded = call.getString("base64") ?: run { call.reject("base64 chunk is required"); return }
            val stream = uploadStream ?: run { call.reject("No local track upload is active"); return }
            stream.write(Base64.decode(encoded, Base64.DEFAULT))
            call.resolve()
        } catch (error: Exception) {
            call.reject("Could not write local track chunk: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun finishLocalTrackUpload(call: PluginCall) {
        try {
            val stream = uploadStream ?: run { call.reject("No local track upload is active"); return }
            val file = uploadFile ?: run { call.reject("No local track file is active"); return }
            stream.flush()
            stream.fd.sync()
            stream.close()
            uploadStream = null
            uploadFile = null
            if (file.length() == 0L) throw IllegalStateException("The local audio file is empty")
            call.resolve(JSObject().put("url", Uri.fromFile(file).toString()))
        } catch (error: Exception) {
            try { uploadStream?.close() } catch (_: Exception) {}
            uploadStream = null
            uploadFile = null
            call.reject("Could not finish local track transfer: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun cancelLocalTrackUpload(call: PluginCall) {
        try { uploadStream?.close() } catch (_: Exception) {}
        uploadStream = null
        uploadFile = null
        call.resolve()
    }

    @PluginMethod
    fun deleteLocalTrack(call: PluginCall) {
        try {
            val name = call.getString("fileName") ?: run { call.reject("fileName is required"); return }
            safeTrackFile(name).delete()
            call.resolve()
        } catch (error: Exception) {
            call.reject("Could not delete cached local track: " + (error.message ?: "unknown error"))
        }
    }

    @PluginMethod
    fun clearLocalTracks(call: PluginCall) {
        val dir = File(context.filesDir, "greenwave-tracks")
        if (dir.exists()) dir.listFiles()?.forEach { it.delete() }
        call.resolve()
    }

    @PluginMethod
    fun play(call: PluginCall) {
        val url = call.getString("url")
        if (url.isNullOrBlank()) { call.reject("A playable audio URL is required."); return }
        val title = call.getString("title") ?: "Unknown track"
        val artist = call.getString("artist") ?: "Unknown artist"
        val artwork = call.getString("artwork")
        connect(call) { player ->
            val metadata = MediaMetadata.Builder()
                .setTitle(title)
                .setArtist(artist)
                .apply {
                    if (!artwork.isNullOrBlank() && (artwork.startsWith("https://") || artwork.startsWith("http://"))) {
                        setArtworkUri(Uri.parse(artwork))
                    }
                }
                .build()
            player.setMediaItem(MediaItem.Builder().setUri(url).setMediaMetadata(metadata).build())
            player.prepare()
            player.play()
            call.resolve()
        }
    }

    @PluginMethod
    fun pause(call: PluginCall) = connect(call) { it.pause(); call.resolve() }

    @PluginMethod
    fun resume(call: PluginCall) = connect(call) { it.play(); call.resolve() }

    @PluginMethod
    fun setVolume(call: PluginCall) {
        val requested = call.getDouble("volume")
        if (requested == null || requested.isNaN()) { call.reject("volume must be a number between 0 and 1."); return }
        connect(call) { player -> player.volume = requested.coerceIn(0.0, 1.0).toFloat(); call.resolve() }
    }

    @PluginMethod
    fun seekTo(call: PluginCall) {
        val position = call.getLong("positionMs")
        if (position == null || position < 0L) { call.reject("positionMs must be non-negative."); return }
        connect(call) { it.seekTo(position); call.resolve() }
    }

    @PluginMethod
    fun getState(call: PluginCall) {
        connect(call) { player ->
            val state = JSObject()
            state.put("isPlaying", player.isPlaying)
            state.put("positionMs", player.currentPosition.coerceAtLeast(0L))
            state.put("durationMs", if (player.duration > 0L && player.duration != C.TIME_UNSET) player.duration else 0L)
            state.put("ended", player.playbackState == androidx.media3.common.Player.STATE_ENDED)
            call.resolve(state)
        }
    }

    @PluginMethod
    fun stop(call: PluginCall) = connect(call) { it.stop(); call.resolve() }

    override fun handleOnDestroy() {
        try { uploadStream?.close() } catch (_: Exception) {}
        uploadStream = null
        uploadFile = null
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
for (const permission of [
    "android.permission.FOREGROUND_SERVICE",
    "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
    "android.permission.WAKE_LOCK"
]) {
    if (!manifest.includes(permission)) {
        manifest = manifest.replace("<application", '<uses-permission android:name="' + permission + '"/><application');
    }
}
if (!manifest.includes("GreenWavePlaybackService")) {
    const serviceTag = '<service android:name="com.greenwave.music.GreenWavePlaybackService" android:exported="true" android:foregroundServiceType="mediaPlayback"><intent-filter><action android:name="androidx.media3.session.MediaSessionService"/></intent-filter></service>';
    manifest = manifest.replace("</application>", serviceTag + "</application>");
}
await writeFile(manifestPath, manifest);
console.log("GreenWave Kotlin Media3 playback and chunked offline-track bridge installed.");
