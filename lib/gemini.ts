type Model={name:string,supportedGenerationMethods?:string[]};
const priority=["gemini-2.0-flash","gemini-2.0-flash-lite","gemini-2.5-flash-lite","gemini-2.5-flash","gemini-1.5-flash"];
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms));
async function listModels(key:string):Promise<string[]>{
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`,{cache:"no-store"});
 if(!r.ok) throw new Error(`Gemini model discovery failed (${r.status}).`);
 const data=await r.json() as {models?:Model[]};
 const models=(data.models??[]).filter(m=>m.supportedGenerationMethods?.includes("generateContent")).map(m=>m.name.replace(/^models\//,""));
 return [...priority.filter(p=>models.includes(p)),...models.filter(m=>!priority.includes(m))];
}
export async function generateWithFallback(key:string,prompt:string){
 if(!key.trim()) throw new Error("Add your Gemini API key in Workspace settings first.");
 const models=await listModels(key); if(!models.length) throw new Error("No available Gemini text-generation model found.");
 let last="Gemini request failed.";
 for(const model of models){
   for(let attempt=0;attempt<2;attempt++){
     const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:0.25}}),cache:"no-store"});
     if(r.ok){const d=await r.json();const out=d.candidates?.[0]?.content?.parts?.map((p:any)=>p.text??"").join("");if(out)return {text:out,model};last="Gemini returned an empty response.";break;}
     last=`${model}: ${r.status} ${await r.text().then(t=>t.slice(0,300))}`;
     if(r.status!==429 && r.status!==503) break;
     await sleep(900*(attempt+1));
   }
 }
 throw new Error(last);
}
export function chunkParagraphs(input:string,max=11500):string[]{
 const paras=input.split(/\n+/);const chunks:string[]=[];let current="";
 for(const p of paras){const part=p.trim();if(!part)continue;
   if(part.length>max){if(current){chunks.push(current);current="";}for(let i=0;i<part.length;i+=max)chunks.push(part.slice(i,i+max));continue;}
   if(current && current.length+part.length+2>max){chunks.push(current);current=part;}else current=current?`${current}\n\n${part}`:part;
 }
 if(current)chunks.push(current);return chunks;
}
