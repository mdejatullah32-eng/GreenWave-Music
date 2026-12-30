package com.tenmusic.app
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
data class MusicTrack(val id:String,val title:String,val artist:String,val artwork:String?,val streamUrl:String,val downloadable:Boolean,val downloadUrl:String)
class AudiusRepository{
 suspend fun search(query:String):List<MusicTrack> = withContext(Dispatchers.IO){
  val encoded=java.net.URLEncoder.encode(query,"UTF-8")
  val params=if(query.isBlank())"" else "?query="+encoded+"&limit=25"
  val separator=if(params.isEmpty())"?" else "&"
  val endpoint="https://api.audius.co/v1/tracks/"+(if(query.isBlank())"trending" else "search")+params+separator+"app_name=TenMusic"
  val c=URL(endpoint).openConnection() as HttpURLConnection
  c.connectTimeout=12000;c.readTimeout=15000
  try{
   val a=JSONObject(c.inputStream.bufferedReader().use{it.readText()}).optJSONArray("data")?:return@withContext emptyList()
   buildList{for(i in 0 until a.length()){val t=a.optJSONObject(i)?:continue;val id=t.optString("id");if(id.isBlank()||id=="null")continue
    val u=t.optJSONObject("user");val art=t.optJSONObject("artwork")?.optString("150x150")?.takeIf{it.startsWith("https://")}
    val canDownload=t.optBoolean("downloadable",t.optBoolean("is_downloadable",false))
    add(MusicTrack(id,t.optString("title","Unknown track"),u?.optString("name","Unknown artist")?:"Unknown artist",art,"https://api.audius.co/v1/tracks/"+id+"/stream?app_name=TenMusic",canDownload,"https://api.audius.co/v1/tracks/"+id+"/download?app_name=TenMusic"))
   }}
  }finally{c.disconnect()}
 }
}
