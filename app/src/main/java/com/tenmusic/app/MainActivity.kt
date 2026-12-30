package com.tenmusic.app
import android.content.ComponentName
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.*
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import coil.load
import com.google.android.material.button.MaterialButton
import com.google.common.util.concurrent.MoreExecutors
import kotlinx.coroutines.*
class MainActivity:AppCompatActivity(){
 private val scope=CoroutineScope(SupervisorJob()+Dispatchers.Main)
 private val api=AudiusRepository()
 private var player:MediaController?=null
 private lateinit var status:TextView
 private lateinit var tracks:LinearLayout
 private lateinit var email:EditText
 private lateinit var password:EditText
 private val picker=registerForActivityResult(ActivityResultContracts.OpenDocument()){uri->uri?.let{play(it.toString(),"Local audio","This device")}}
 override fun onCreate(savedInstanceState:Bundle?){super.onCreate(savedInstanceState);window.statusBarColor=0xFF080D0A.toInt();window.navigationBarColor=0xFF080D0A.toInt();buildUi();connectPlayer();search("")}
 private fun buildUi(){
  val root=LinearLayout(this).apply{orientation=1;setPadding(20,18,20,12);setBackgroundColor(0xFF080D0A.toInt())}
  root.addView(TextView(this).apply{text="TEN MUSIC";textSize=26f;setTextColor(0xFF22C55E.toInt());typeface=android.graphics.Typeface.DEFAULT_BOLD})
  root.addView(TextView(this).apply{text="YOUR SOUND. YOUR SPACE.";textSize=10f;setTextColor(0xFF9AA69E.toInt())})
  root.addView(TextView(this).apply{text="Find your next favourite.";textSize=22f;setTextColor(Color.WHITE);setPadding(0,24,0,12)})
  val query=EditText(this).apply{hint="Search songs or artists";setSingleLine();setTextColor(Color.WHITE);setHintTextColor(0xFF9AA69E.toInt())};root.addView(query)
  root.addView(button("Search"){search(query.text.toString())})
  status=TextView(this).apply{text="Connecting to music…";setTextColor(0xFF9AA69E.toInt());setPadding(0,12,0,8)};root.addView(status)
  val scroll=ScrollView(this);val body=LinearLayout(this).apply{orientation=1}
  body.addView(label("YOUR ACCOUNT"))
  email=EditText(this).apply{hint="Email address";setSingleLine();setTextColor(Color.WHITE)};password=EditText(this).apply{hint="Password (6+ characters)";inputType=129;setSingleLine();setTextColor(Color.WHITE)}
  body.addView(email);body.addView(password);body.addView(button("Log in"){auth(false)});body.addView(button("Create account"){auth(true)})
  body.addView(label("TRENDING MUSIC"));tracks=LinearLayout(this).apply{orientation=1};body.addView(tracks)
  body.addView(button("Play audio from this phone"){picker.launch(arrayOf("audio/*"))})
  scroll.addView(body);root.addView(scroll,LinearLayout.LayoutParams(-1,0,1f));setContentView(root)
 }
 private fun connectPlayer(){val f=MediaController.Builder(this,SessionToken(this,ComponentName(this,PlaybackService::class.java))).buildAsync();f.addListener({player=f.get()},MoreExecutors.directExecutor())}
 private fun search(q:String){status.text="Searching music…";scope.launch{try{val data=withContext(Dispatchers.IO){api.search(q)};tracks.removeAllViews();data.forEach{tracks.addView(trackRow(it))};status.text=data.size.toString()+" tracks · Audius"}catch(e:Exception){status.text="Music service unavailable. Check internet."}}}
 private fun trackRow(t:MusicTrack):View{
  val row=LinearLayout(this).apply{orientation=0;gravity=Gravity.CENTER_VERTICAL;setPadding(8,8,8,8);setBackgroundColor(0xFF142019.toInt())}
  val art=ImageView(this).apply{scaleType=ImageView.ScaleType.CENTER_CROP;if(t.artwork!=null)load(t.artwork)else setImageResource(R.drawable.ic_ten_music)};row.addView(art,LinearLayout.LayoutParams(54,54))
  val info=LinearLayout(this).apply{orientation=1;setPadding(12,0,4,0)}
  info.addView(TextView(this).apply{text=t.title;setTextColor(Color.WHITE);textSize=14f;maxLines=1})
  info.addView(TextView(this).apply{text=t.artist;setTextColor(0xFF9AA69E.toInt());textSize=12f;maxLines=1})
  row.addView(info,LinearLayout.LayoutParams(0,-2,1f));row.addView(button("PLAY"){play(t.streamUrl,t.title,t.artist)})
  row.layoutParams=LinearLayout.LayoutParams(-1,72).apply{bottomMargin=8};return row
 }
 private fun play(uri:String,title:String,artist:String){val p=player?:run{status.text="Player starting. Tap again.";return};p.setMediaItem(MediaItem.Builder().setUri(uri).setMediaMetadata(MediaMetadata.Builder().setTitle(title).setArtist(artist).build()).build());p.prepare();p.play();status.text="Now playing · "+title}
 private fun auth(create:Boolean){val e=email.text.toString().trim();val p=password.text.toString();if(e.isBlank()||p.length<6){status.text="Enter email and password (at least 6 characters).";return};status.text="Connecting account…";scope.launch{try{if(create)TenSupabase.signUp(e,p)else TenSupabase.signIn(e,p);status.text=if(create)"Account created. Check email if confirmation is enabled." else "Signed in successfully."}catch(x:Exception){status.text=x.message?.take(140)?:"Account request failed."}}}
 private fun label(value:String)=TextView(this).apply{text=value;setTextColor(0xFF22C55E.toInt());setPadding(0,20,0,8)}
 private fun button(value:String,action:()->Unit)=MaterialButton(this).apply{text=value;isAllCaps=false;setOnClickListener{action()}}
 override fun onDestroy(){scope.cancel();player?.release();super.onDestroy()}
}
