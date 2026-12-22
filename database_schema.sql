-- GreenWave Music Supabase schema
-- Run in Supabase SQL Editor. Browser clients must use publishable key only.
create table if not exists public.user_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text, avatar_url text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.playlists (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 name text not null check (char_length(name) between 1 and 80),
 created_at timestamptz not null default now(),
 unique(id,user_id)
);
create unique index if not exists playlists_user_name_unique on public.playlists(user_id,name);
create table if not exists public.user_tracks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 track_key text not null, title text not null, artist text,
 source text not null default 'local' check(source in ('local','online')),
 storage_path text, size_bytes bigint, created_at timestamptz not null default now(),
 unique(user_id,track_key)
);
create table if not exists public.playlist_tracks (
 playlist_id uuid not null, user_id uuid not null references auth.users(id) on delete cascade,
 track_key text not null, position integer not null default 0,
 primary key(playlist_id,track_key),
 constraint playlist_tracks_owner_fk foreign key(playlist_id,user_id)
 references public.playlists(id,user_id) on delete cascade
);
create table if not exists public.liked_tracks (
 user_id uuid not null references auth.users(id) on delete cascade,
 track_key text not null, title text not null, artist text,
 created_at timestamptz not null default now(), primary key(user_id,track_key)
);
alter table public.user_profiles enable row level security;
alter table public.playlists enable row level security;
alter table public.user_tracks enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.liked_tracks enable row level security;
drop policy if exists "profile owner select" on public.user_profiles;
create policy "profile owner select" on public.user_profiles for select to authenticated using ((select auth.uid())=id);
drop policy if exists "profile owner insert" on public.user_profiles;
create policy "profile owner insert" on public.user_profiles for insert to authenticated with check ((select auth.uid())=id);
drop policy if exists "profile owner update" on public.user_profiles;
create policy "profile owner update" on public.user_profiles for update to authenticated using ((select auth.uid())=id) with check ((select auth.uid())=id);
drop policy if exists "playlist owner all" on public.playlists;
create policy "playlist owner all" on public.playlists for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists "tracks owner all" on public.user_tracks;
create policy "tracks owner all" on public.user_tracks for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists "playlist track owner all" on public.playlist_tracks;
create policy "playlist track owner all" on public.playlist_tracks for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists "likes owner all" on public.liked_tracks;
create policy "likes owner all" on public.liked_tracks for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant select,insert,update,delete on public.user_profiles,public.playlists,public.user_tracks,public.playlist_tracks,public.liked_tracks to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('user-audio','user-audio',false,52428800,array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/flac','audio/webm'])
on conflict(id) do update set public=false,file_size_limit=52428800,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Users can read own audio" on storage.objects;
create policy "Users can read own audio" on storage.objects for select to authenticated using(bucket_id='user-audio' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users can upload own audio" on storage.objects;
create policy "Users can upload own audio" on storage.objects for insert to authenticated with check(bucket_id='user-audio' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users can update own audio" on storage.objects;
create policy "Users can update own audio" on storage.objects for update to authenticated using(bucket_id='user-audio' and (storage.foldername(name))[1]=(select auth.uid())::text) with check(bucket_id='user-audio' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists "Users can delete own audio" on storage.objects;
create policy "Users can delete own audio" on storage.objects for delete to authenticated using(bucket_id='user-audio' and (storage.foldername(name))[1]=(select auth.uid())::text);
