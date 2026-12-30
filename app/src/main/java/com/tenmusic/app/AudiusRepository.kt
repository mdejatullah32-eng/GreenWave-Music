package com.tenmusic.app
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class MusicTrack(val id:String,val title:String,val artist:String,val artwork:String?,val streamUrl:String)

class AudiusRepository {
    suspend fun search(query:String):List<MusicTrack> = withContext(Dispatchers.IO) {
        val encoded = java.net.URLEncoder.encode(query,"UTF-8")
        val params = if (query.isBlank()) "" else "?query="+encoded+"&limit=25"
        val separator = if (params.isEmpty()) "?" else "&"
        val endpoint = "https://api.audius.co/v1/tracks/"+(if(query.isBlank()) "trending" else "search")+params+separator+"app_name=TenMusic"
        val connection = URL(endpoint).openConnection() as HttpURLConnection
        connection.connectTimeout = 12000
        connection.readTimeout = 15000
        try {
            val array = JSONObject(connection.inputStream.bufferedReader().use { it.readText() }).optJSONArray("data") ?: return@withContext emptyList()
            buildList {
                for (i in 0 until array.length()) {
                    val item = array.optJSONObject(i) ?: continue
                    val id = item.optString("id")
                    if (id.isBlank() || id == "null") continue
                    val user = item.optJSONObject("user")
                    val artwork = item.optJSONObject("artwork")?.optString("150x150")?.takeIf { it.startsWith("https://") }
                    add(MusicTrack(id,item.optString("title","Unknown track"),user?.optString("name","Unknown artist") ?: "Unknown artist",artwork,"https://api.audius.co/v1/tracks/"+id+"/stream?app_name=TenMusic"))
                }
            }
        } finally {
            connection.disconnect()
        }
    }
}
