package com.tenmusic.app
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.auth.providers.builtin.Email
object TenSupabase{
 val client by lazy{createSupabaseClient(BuildConfig.SUPABASE_URL,BuildConfig.SUPABASE_PUBLISHABLE_KEY){install(Auth)}}
 suspend fun signUp(email:String,password:String){client.auth.signUpWith(Email){this.email=email.trim();this.password=password}}
 suspend fun signIn(email:String,password:String){client.auth.signInWith(Email){this.email=email.trim();this.password=password}}
}
