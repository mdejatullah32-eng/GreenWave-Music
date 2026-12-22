GREENWAVE MUSIC - SETUP GUIDE (বাংলা)
====================================

ফাইলসমূহ:
- index.html: অ্যাপের UI
- styles.css: ডিজাইন
- app.js: Local audio playback, playlist names, liked songs, iTunes preview search, Supabase email auth এবং metadata sync
- config.js: Supabase project URL এবং browser-safe publishable key
- database_schema.sql: Database tables, RLS এবং private storage bucket policies
- manifest.webmanifest / sw.js: PWA metadata এবং static shell cache

ব্যবহার:
১) সব ফাইল একই folder-এ রেখে HTTPS hosting-এ publish করুন।
২) Profile-এ Email ও কমপক্ষে ৬ অক্ষরের password দিয়ে Sign up করুন।
৩) Email confirmation চালু থাকলে verify করে Login করুন।
৪) Library-তে ফোন থেকে audio files যোগ করুন। এগুলো browser IndexedDB-তে থাকবে।
৫) Profile > Sync my library চাপলে track metadata, liked metadata এবং playlist names Supabase-এ sync হবে।

গুরুত্বপূর্ণ:
- এই repository version-এ audio file cloud upload/restore এখনো implement করা হয়নি। Audio browser-এর local IndexedDB-তে থাকে; browser data clear করলে local files হারাতে পারে।
- Online search Apple iTunes Search API-এর short preview clips ব্যবহার করে, full-length tracks নয়।
- Playlist-এর নাম সংরক্ষিত হয়; playlist-এর ভেতরের track membership sync এখনো নেই।
- Lyrics provider, reliable Android background playback/media notification এবং native APK packaging এখনো production-ready নয়।
- HTTPS hosting ছাড়া PWA service worker install/offline shell ঠিকমতো কাজ করবে না।
- Full-length licensed streaming-এর জন্য অনুমোদিত music catalog/provider integration প্রয়োজন।

Security:
- Frontend-এ কেবল Supabase publishable key ব্যবহার করুন।
- service_role বা অন্য secret key কখনো public config.js-এ রাখবেন না।
- User data RLS policy দ্বারা account অনুযায়ী সীমাবদ্ধ।
- Storage bucket private; storage policies own-folder access সীমিত করে।

APK:
HTTPS hosting-এর পরে Capacitor বা Trusted Web Activity দিয়ে Android build, signing এবং বাস্তব ফোনে পরীক্ষা করতে হবে।
