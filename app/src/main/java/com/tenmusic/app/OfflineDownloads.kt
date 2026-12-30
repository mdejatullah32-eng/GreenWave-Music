package com.tenmusic.app

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import org.json.JSONArray
import org.json.JSONObject

data class OfflineTrack(val id:String,val title:String,val artist:String,val downloadId:Long,val uri:Uri?)

class OfflineDownloads(context:Context) {
    private val app=context.applicationContext
    private val manager=app.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
    private val prefs=app.getSharedPreferences("ten_music_offline",Context.MODE_PRIVATE)

    @Synchronized fun enqueue(track:MusicTrack):Boolean {
        if(!track.downloadable) return false
        val current=JSONArray(prefs.getString("records","[]"))
        for(i in 0 until current.length()) if(current.optJSONObject(i)?.optString("id")==track.id) return false
        val request=DownloadManager.Request(Uri.parse(track.downloadUrl))
            .setTitle(track.title)
            .setDescription("Ten Music · "+track.artist)
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setAllowedOverMetered(true)
            .setAllowedOverRoaming(false)
            .setDestinationInExternalFilesDir(app,Environment.DIRECTORY_MUSIC,track.id+".audio")
        val downloadId=manager.enqueue(request)
        current.put(JSONObject().put("id",track.id).put("title",track.title).put("artist",track.artist).put("downloadId",downloadId))
        prefs.edit().putString("records",current.toString()).apply()
        return true
    }

    fun all():List<OfflineTrack> {
        val records=JSONArray(prefs.getString("records","[]"))
        return buildList {
            for(i in 0 until records.length()) {
                val row=records.optJSONObject(i)?:continue
                val id=row.optLong("downloadId",-1L)
                if(id<0) continue
                val query=DownloadManager.Query().setFilterById(id)
                val cursor=manager.query(query)
                val complete=cursor?.use { it.moveToFirst() && it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))==DownloadManager.STATUS_SUCCESSFUL } ?: false
                if(complete) add(OfflineTrack(row.optString("id"),row.optString("title"),row.optString("artist"),id,manager.getUriForDownloadedFile(id)))
            }
        }
    }

    fun remove(track:OfflineTrack) {
        manager.remove(track.downloadId)
        val old=JSONArray(prefs.getString("records","[]"))
        val next=JSONArray()
        for(i in 0 until old.length()) {
            val row=old.optJSONObject(i)?:continue
            if(row.optLong("downloadId")!=track.downloadId) next.put(row)
        }
        prefs.edit().putString("records",next.toString()).apply()
    }
}
