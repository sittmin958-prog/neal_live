import {NextRequest,NextResponse} from "next/server";import {requireUser,createSupabaseAdmin} from "@/lib/supabase";import {asText,jsonError} from "@/lib/http";import {chunkParagraphs,generateWithFallback} from "@/lib/gemini";
export const runtime="nodejs";export const maxDuration=60;
export async function POST(req:NextRequest){try{const {user}=await requireUser();const body=await req.json();const novelId=asText(body.novelId,80),chapterId=asText(body.chapterId,80),source=asText(body.sourceText,1000000);const admin=createSupabaseAdmin();
 const {data:novel,error:ne}=await admin.from("novels").select("id,author_id,user_id,context_memory").eq("id",novelId).single();if(ne||!novel||novel.author_id!==user.id)return jsonError("Only the novel owner can translate.",403);
 const {data:chapter,error:ce}=await admin.from("chapters").select("id,novel_id").eq("id",chapterId).eq("novel_id",novelId).single();if(ce||!chapter)return jsonError("Chapter not found.",404);
 const {data:profile}=await admin.from("profiles").select("gemini_api_key,status").eq("id",user.id).single();if(profile?.status!=="active")return jsonError("Your account is not active.",403);if(!profile?.gemini_api_key)return jsonError("Save your Gemini API key in Workspace settings.");
 const [{data:terms},{data:memory}]=await Promise.all([admin.from("term_locks").select("source_term,target_term").eq("novel_id",novelId),admin.from("translation_memory").select("source_text,target_text").eq("novel_id",novelId).order("created_at",{ascending:false}).limit(40)]);
 const glossary=(terms??[]).map(x=>`${x.source_term} => ${x.target_term}`).join("\n");const mem=(memory??[]).map(x=>`${x.source_text} => ${x.target_text}`).join("\n");
 const chunks=chunkParagraphs(source);let output="",model="";
 for(let i=0;i<chunks.length;i++){const prompt=`You are an expert literary English-to-Burmese novel translator. Translate faithfully and naturally into polished Burmese Unicode. Preserve paragraph breaks, dialogue, names, honorifics, emotional nuance and formatting. Do not summarize, omit, or add plot. Apply every term lock exactly.\nTERM LOCKS:\n${glossary||"(none)"}\nAPPROVED TRANSLATION MEMORY:\n${mem||"(none)"}\nNOVEL CONTEXT:\n${novel.context_memory||"(none)"}\nTranslate chunk ${i+1}/${chunks.length} only:\n${chunks[i]}`;
   const result=await generateWithFallback(profile.gemini_api_key,prompt);output+=(output?"\n\n":"")+result.text;model=result.model;if(i<chunks.length-1)await new Promise(r=>setTimeout(r,700));
 }
 await admin.from("chapter_versions").insert({chapter_id:chapterId,source_text:source,translated_text:body.translatedText??"",created_by:user.id,label:"Before AI translation"});
 const {error:up}=await admin.from("chapters").update({source_text:source,translated_text:output}).eq("id",chapterId);if(up)throw up;
 return NextResponse.json({translation:output,model,chunks:chunks.length});
 }catch(e:any){return jsonError(e.message==="UNAUTHORIZED"?"Please sign in.":e.message??"Translation failed.",e.message==="UNAUTHORIZED"?401:500);}}
