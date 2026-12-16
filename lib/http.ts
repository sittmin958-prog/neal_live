import { NextResponse } from "next/server";
export function jsonError(message:string,status=400){return NextResponse.json({error:message},{status});}
export function asText(v:unknown,max=500000){if(typeof v!=="string" || !v.trim() || v.length>max) throw new Error("Invalid or oversized text input.");return v;}
