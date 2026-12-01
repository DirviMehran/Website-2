// Optional WebGPU inference. This worker sends no assessment data to an API.
let engine;
const MODEL="Qwen2.5-7B-Instruct-q4f16_1-MLC";
self.addEventListener("message",async event=>{
 const {id,system,context}=event.data;
 const post=(type,data)=>self.postMessage({id,type,...data});
 try{
  if(!engine){
   post("progress",{text:"Loading the WebLLM runtime…"});
   const mlc=await import("https://esm.run/@mlc-ai/web-llm@0.2.86");
   if(!mlc.prebuiltAppConfig.model_list.some(m=>m.model_id===MODEL))throw new Error("The selected model is not available in this runtime.");
   engine=await mlc.CreateMLCEngine(MODEL,{initProgressCallback:p=>post("progress",{text:"Local model: "+(p.text||Math.round(p.progress*100)+"%")})});
  }
  post("progress",{text:"Generating criterion-specific guidance on your device…"});
  const reply=await engine.chat.completions.create({messages:[{role:"system",content:system},{role:"user",content:context}],temperature:0.2,max_tokens:1500});
  const choice=reply.choices?.[0];
  post("result",{text:choice?.message?.content||"",finish:choice?.finish_reason||""});
 }catch(e){post("error",{text:String(e.message||"Local model failed").slice(0,250)});}
});
