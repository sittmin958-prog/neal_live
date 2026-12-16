import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/** Lazy construction keeps next build/static collection independent of deployment secrets. */
export function createSupabaseAdmin(): SupabaseClient {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url || !key) throw new Error("Supabase server environment is not configured.");
  return createClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
}
export async function createSupabaseServer() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!url || !key) throw new Error("Supabase public environment is not configured.");
  const jar= cookies();
  return createServerClient(url,key,{cookies:{get(name:string){return jar.get(name)?.value;},set(name:string,value:string,options:any){try{jar.set({name,value,...options});}catch{}},remove(name:string,options:any){try{jar.set({name,value:"",...options});}catch{}}}});
}
export async function requireUser() {
  const supabase=await createSupabaseServer();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error || !user) throw new Error("UNAUTHORIZED");
  return {supabase,user};
}
