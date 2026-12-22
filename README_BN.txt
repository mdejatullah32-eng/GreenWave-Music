GREENWAVE MUSIC - SETUP GUIDE (বাংলা)
====================================

এই ZIP-এ আছে:
- index.html: অ্যাপের স্ক্রিন
- styles.css: ডিজাইন
- app.js: Local playback, online preview search, navigation, auth এবং cloud sync
- config.js: এই GreenWave Supabase project-এর URL ও browser-safe publishable key
- database_schema.sql: পূর্ণ database, RLS এবং private audio storage schema
- manifest.webmanifest / sw.js: PWA install/offline shell

BACKEND STATUS
- Supabase project: GreenWave Music (Mumbai region)
- Database tables: user_profiles, playlists, user_tracks, playlist_tracks, liked_tracks
- RLS policies: enabled and verified
- Private Storage bucket: user-audio
- User-owned folder policies: enabled
- Cloud upload limit: প্রতি ফাইল ৫০ MB
- Project URL এবং publishable key config.js-এ যুক্ত আছে
- কোনো service_role/secret key frontend-এ রাখা হয়নি

ফোনে চালানোর নিয়ম
১) ZIP Extract করুন।
২) HTTPS hosting-এ ফাইলগুলো upload করুন (শুধু index.html file:// দিয়ে খুললে PWA/service worker কাজ করবে না)।
৩) Profile-এ গিয়ে Email ও কমপক্ষে ৬ অক্ষরের password দিয়ে Sign up করুন।
৪) Email confirmation চালু থাকলে inbox থেকে verify করে Login করুন।
৫) Library-তে local গান যোগ করুন।
৬) Profile > Sync my library চাপুন। Login থাকলে ৫০MB পর্যন্ত audio file private cloud bucket-এ upload হবে এবং account-এ metadata সংরক্ষিত হবে। অন্য device-এ একই account-এ login করে Sync চাপলে cloud-এ থাকা local audio restore হবে।

OFFLINE MUSIC
- গান IndexedDB-তে browser storage-এ থাকে। Browser data clear করলে local copy মুছে যেতে পারে।
- Cloud backup আলাদা; upload সফল হলে একই account থেকে restore করা যায়।
- Cloud upload-এর জন্য internet এবং login দরকার।

ONLINE MUSIC
- Search > Online-এ Apple iTunes Search API থেকে preview search হয়।
- এগুলো সাধারণত ছোট preview clip, পূর্ণ গান নয়।
- Full-length licensed streaming-এর জন্য অনুমোদিত provider/catalog account এবং API access দরকার। Spotify catalog scrape করা হয়নি।

গুরুত্বপূর্ণ সীমাবদ্ধতা
- Cloud sync বর্তমানে track metadata, liked metadata, playlist names এবং supported local audio upload/restore করে। Playlist-এর track membership cloud sync এখনও সম্পূর্ণ নয়।
- Lyrics provider, Android background playback/media notification এবং native APK packaging এখনো production-ready নয়।
- PWA service worker-এর static shell cache আছে; audio files IndexedDB-তে browser storage quota অনুযায়ী থাকবে।
- ৫০MB-এর বড় audio file cloud sync-এ বাদ যাবে।
- iTunes preview search internet ছাড়া কাজ করবে না।

SECURITY
- Frontend-এ কেবল publishable key ব্যবহার করা হয়েছে।
- service_role/secret key কখনো public config.js-এ দেবেন না।
- Audio bucket private; RLS policy অনুযায়ী প্রতিটি account কেবল নিজের folder access করতে পারবে।

APK
- আগে HTTPS hosting দরকার।
- এরপর Capacitor বা Trusted Web Activity দিয়ে Android APK build, signing এবং real-device test করতে হবে।
