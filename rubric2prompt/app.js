"use strict";
const $ = id => document.getElementById(id);
const keys = ["title","discipline","level","type","brief","rubric","outcomes","descriptors","extra"];
let worker = null, busy = false, requestId = 0;
const setError = message => { $("error").textContent=message; $("error").hidden=!message; };
function selectedIds(){return [...document.querySelectorAll('input[name="specialist"]:checked')].map(el=>el.value);}
function updateSpecialistCount(){$("specialist-count").textContent="("+selectedIds().length+" selected)";}
function applySuggestions(){
 const ids=new Set(suggestModules($("type").value));
 document.querySelectorAll('input[name="specialist"]').forEach(el=>{if(ids.has(el.value))el.checked=true;});
 updateSpecialistCount();
 $("progress").textContent=ids.size?"Suggested rules added. Review and deselect any that do not apply.":"No suggestions for this assessment type. Select relevant rules manually.";
}
function getData(){return {...Object.fromEntries(keys.map(k=>[k,$(k).value.trim()])),modules:selectedIds()};}
$("suggest").addEventListener("click",applySuggestions);
document.querySelectorAll('input[name="specialist"]').forEach(el=>el.addEventListener("change",updateSpecialistCount));
function setBusy(value){
 busy=value;
 ["generate","sample","clear","consent","brief-file","rubric-file","suggest",...keys].forEach(k=>$(k).disabled=value);
 document.querySelectorAll('input[name="mode"],input[name="specialist"]').forEach(el=>el.disabled=value);
 $("generate").textContent=value?"Generating…":"Generate prompt";
}
function updateCount(){
 const text=$("output").value.trim();
 $("word-count").textContent=text?text.split(/\s+/).length.toLocaleString("en-GB")+" words":"";
 $("copy").disabled=!text;
 $("download").disabled=!text;
}
function showResult(value,local){
 $("output").value=value;
 $("result-label").textContent=local?"AI-customised draft with permanent safeguards":"Template mode: complete customisation meta-prompt";
 $("next-step").textContent=local?"Review the draft criterion guide against the original rubric. Copy it to an authorised LLM, which must present a framework for approval before marking.":"Copy the complete meta-prompt into your preferred institutionally authorised LLM. It will develop the detailed marking prompt. Review and approve that output before using it to mark.";
 updateCount();
 if(matchMedia("(max-width: 900px)").matches)$("result").scrollIntoView({behavior:"smooth",block:"start"});
}
function runLocal(data){
 return new Promise((resolve,reject)=>{
  const id=++requestId;
  if(!worker)worker=new Worker("local-ai.js",{type:"module"});
  const timeout=setTimeout(()=>{cleanup();worker?.terminate();worker=null;reject(new Error("Local model timed out."));},900000);
  function cleanup(){clearTimeout(timeout);worker?.removeEventListener("message",onMessage);worker?.removeEventListener("error",onError);}
  function onError(){cleanup();worker?.terminate();worker=null;reject(new Error("Local AI worker could not load."));}
  function onMessage(event){
   const message=event.data;
   if(message.id!==id)return;
   if(message.type==="progress")$("progress").textContent=message.text;
   if(message.type==="result"){cleanup();resolve(message);}
   if(message.type==="error"){cleanup();worker?.terminate();worker=null;reject(new Error(message.text));}
  }
  worker.addEventListener("message",onMessage);
  worker.addEventListener("error",onError);
  worker.postMessage({id,system:customSystem,context:contextOf(data)+"\nSelected specialist rule text:\n"+specialistText(data)});
 });
}
$("form").addEventListener("submit",async event=>{
 event.preventDefault();if(busy)return;setError("");$("progress").textContent="";
 const data=getData();
 if(!data.brief||!data.rubric||!$("consent").checked){setError("Provide the assessment brief, rubric and confirmation.");return;}
 const mode=document.querySelector('input[name="mode"]:checked').value;
 if(mode==="template"){showResult(buildMeta(data),false);$("progress").textContent="Template assembled in your browser.";return;}
 if(!navigator.gpu){showResult(buildMeta(data),false);setError("WebGPU is unavailable. A complete template has been generated instead.");return;}
 if((contextOf(data)+specialistText(data)).length>6000){showResult(buildMeta(data),false);setError("These inputs exceed the experimental local mode's conservative 6,000-character limit. No text has been truncated; use the complete template instead.");return;}
 setBusy(true);
 try{
  $("progress").textContent="Loading local model. The initial download may be several gigabytes.";
  const result=await runLocal(data);
  if(!result.text||result.text.trim().length<300||result.finish!=="stop")throw new Error("The model returned an incomplete guide.");
  showResult(buildFinal(data,result.text),true);
  $("progress").textContent="Draft generated locally. Review all criteria before use.";
 }catch(error){
  showResult(buildMeta(data),false);
  setError("Local AI could not complete this request. Your full template is available instead. Reason: "+String(error.message||"Unknown local AI error").slice(0,300));
  $("progress").textContent="";
 }finally{setBusy(false);}
});
$("sample").addEventListener("click",()=>{
 if(keys.some(k=>$(k).value.trim())&&!confirm("Replace your current inputs with a fictional example?"))return;
 keys.forEach(k=>$(k).value=sample[k]||"");
 document.querySelectorAll('input[name="specialist"]').forEach(el=>el.checked=false);
 applySuggestions();
 $("consent").checked=false;
 setError("");$("progress").textContent="Example loaded. Review the fields and confirm before generating.";
});
$("clear").addEventListener("click",()=>{
 if(!confirm("Clear all assessment inputs and the generated prompt?"))return;
 $("form").reset();updateSpecialistCount();$("output").value="";updateCount();setError("");$("progress").textContent="";$("result-label").textContent="Generate a prompt to see it here.";$("next-step").textContent="Generate a prompt, then review the assessment details and safeguards before using it in an authorised LLM.";
});
for(const [input,target] of [["brief-file","brief"],["rubric-file","rubric"]]){
 $(input).addEventListener("change",async()=>{
  const file=$(input).files[0];if(!file)return;setError("");
  try{
   if(!/\.(txt|md|csv)$/i.test(file.name)||file.size>400000)throw new Error("Use a .txt, .md or .csv file no larger than 400 KB.");
   const text=await file.text();if(text.length>100000||text.includes("\u0000"))throw new Error("This file is too long or is not readable plain text.");
   if($(target).value.trim()&&!confirm("Replace the text already entered in this field?"))return;
   $(target).value=text;
   $("progress").textContent="Text file loaded locally.";
  }catch(error){setError(error.message);}
  finally{$(input).value="";}
 });
}
$("copy").addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText($("output").value);$("progress").textContent="Prompt copied.";}
 catch(_){$("output").focus();$("output").select();$("progress").textContent="Select and copy the prompt manually.";}
});
$("download").addEventListener("click",()=>{
 const url=URL.createObjectURL(new Blob([$ ("output").value],{type:"text/plain;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="rubric2prompt-v2-marking-prompt.txt";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$("output").addEventListener("input",updateCount);updateCount();
