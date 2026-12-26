const $ = (id) => document.getElementById(id);
const STORE = "zoya-story-studio-v1";
const defaultState = {
  chapter: "Beyond Zul's reach",
  lore: `A brutal dark-fantasy continent shaped by ancient supernatural forces, immortal beings, vampires, rival factions and territorial conquest.

Zoya Draken: Once human, transformed through exploitation and the Fountain of Youth. Immortal through resurrection, with luminous cobalt-blue blood. Her scars across torso, back, arms and legs are permanent and must never be erased by healing. She can still experience pain, injury, exhaustion, restraint, incapacitation and psychological trauma. She endured eight years in Zul's Abyss and was made into Zul's general.

Geji: Female immortal vampire, Zoya's lover, closest companion and second-in-command. She was once Zoya's enemy and one of Zul's trusted members. She helped kill Zoya when Zoya was human, but later cared for her after Zul's torture left her feral. The continent's finest swordsman.

Zul: Ruthless, manipulative, immensely powerful conqueror who rules through fear, cruelty and absolute control. She tortured and psychologically destroyed Zoya before turning her into a weapon. She treats even trusted followers as disposable.`,
  characters: [
    {id:"zoya",name:"Zoya Draken",role:"Immortal supernatural warrior; former human and former general of Zul's conquering coven.",personality:"Fiercely independent, proud, intelligent, commanding and strong-willed. Strategic and perceptive; can be ruthless but also witty, sarcastic, playful, affectionate and compassionate. Deeply traumatised but not defined solely by trauma. Protective of her autonomy and fiercely loyal to those she trusts. Never make her automatically agree or revolve her entire existence around Geji."},
    {id:"geji",name:"Geji",role:"Immortal vampire; Zoya's lover, closest companion and second-in-command. The continent's finest swordsman.",personality:"Confident, intelligent, fiercely loyal and protective, with sharp wit, dry humour and a mischievous streak. Once Zoya's enemy, she eventually became her greatest love. Affectionate, independent and strong-willed."},
    {id:"zul",name:"Zul",role:"Ruthless, manipulative and immensely powerful conqueror.",personality:"Intelligent, calculating, ambitious and sadistic. Rules through fear, cruelty and absolute control. Treats even trusted followers as disposable possessions. Tortured and psychologically destroyed Zoya before turning her into a weapon and general. Cannot tolerate disobedience, betrayal or loss of control."}
  ],
  messages: []
};
let state = loadState();
function loadState(){try{return {...defaultState,...JSON.parse(localStorage.getItem(STORE)||"{}")}}catch{return structuredClone(defaultState)}}
function persist(){localStorage.setItem(STORE,JSON.stringify(state))}
function renderMessages(){
  const root=$("messages");root.innerHTML="";
  if(!state.messages.length){root.innerHTML='<div class="empty-state"><strong>Your story starts here.</strong>Write a scene, give a character an action, or let the world surprise you.</div>';return}
  state.messages.forEach(m=>{const el=document.createElement("div");el.className=`message ${m.role}`;if(m.role==="assistant"){const who=document.createElement("div");who.className="speaker";who.textContent="STORYTELLER";el.append(who)}const body=document.createElement("div");body.textContent=m.content;el.append(body);root.append(el)});
  root.scrollTop=root.scrollHeight;
}
function renderCharacters(){
  $("characterList").innerHTML="";
  state.characters.forEach(c=>{const card=document.createElement("div");card.className="character-card";const info=document.createElement("div");const h=document.createElement("h3");h.textContent=c.name;const p=document.createElement("p");p.textContent=c.role;info.append(h,p);const b=document.createElement("button");b.className="edit-button";b.textContent="Edit";b.onclick=()=>editCharacter(c.id);card.append(info,b);$("characterList").append(card)});
}
function renderCharacterImageShortcuts(){
 const root=$("characterImageShortcuts");if(!root)return;root.innerHTML="";
 state.characters.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="character-image-chip";b.textContent=c.name;b.onclick=()=>prepareStoryImage({characterIds:[c.id],title:c.name});root.append(b)});
}
function recentSceneContext(){return state.messages.slice(-10).map(m=>`${m.role==="user"?"USER":"STORYTELLER"}: ${m.content}`).join("\n\n")||"No story conversation has started yet."}
function visualDescription(c){const n=c.name.toLowerCase();if(n.includes("zoya"))return "Zoya Draken, approximately 27; exceptionally beautiful, slender and delicate, not muscular or bulky; very pale cool-undertoned skin; striking blue eyes; shoulder-length wavy white hair; refined aristocratic avian facial features. Numerous permanent healed scars across torso, back, arms and legs from eight years of captivity, experimentation and torture. Preserve her scars wherever visible; supernatural healing never erases them. Luminous cobalt-blue blood. Preserve her established face and proportions; do not redesign her.";if(n.includes("geji"))return "Geji, female immortal vampire; Zoya's lover, closest companion and second-in-command; the continent's finest swordsman. Confident, intelligent, fiercely loyal and protective, sharp-witted, dry-humoured and mischievous. Do not invent physical features not established in her profile.";if(n.includes("zul"))return "Zul, immensely powerful, ruthless, calculating and sadistic conqueror, manipulative and accustomed to absolute control. Do not invent physical features not established in her profile.";return `${c.name}. Role: ${c.role||"Not specified."} Personality: ${c.personality||"Not specified."} Use only established physical details; do not invent a fixed appearance.`}
function prepareStoryImage(options={}){
 const selected=(options.characterIds||[]).map(id=>state.characters.find(c=>c.id===id)).filter(Boolean);
 const scene=recentSceneContext();
 const relevant=state.characters.filter(c=>selected.some(x=>x.id===c.id)||new RegExp(c.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i").test(scene));
 const cast=(relevant.length?relevant:selected.length?selected:state.characters.filter(c=>/zoya|geji|zul/i.test(c.name))).map(visualDescription).join("\n\n");
 const instruction=(options.instruction||"").trim();
 const prompt=["Create a photorealistic, cinematic dark-fantasy image for Zoya Story Studio. High-end fantasy film still, believable anatomy, realistic skin and fabric textures, expressive faces, detailed environment, dramatic natural lighting. No text, captions, watermarks or logos.","ESTABLISHED CHARACTER APPEARANCES (preserve canon):\n"+cast,"RECENT STORY CONTEXT (use for continuity, location, clothing and emotion; depict only supported details):\n"+scene.slice(-10000),instruction?"IMAGE INSTRUCTIONS FROM THE USER:\n"+instruction:"IMAGE INSTRUCTIONS: Depict the most recent scene faithfully, capturing its defining action and emotion.","Maintain established canon. Do not omit Zoya's permanent scars when visible. Do not add unrelated characters or events."].join("\n\n");
 $("imagePromptTitle").textContent=options.title||(instruction?"Custom scene":"Current story scene");$("storyImagePrompt").value=prompt;$("imagePromptPanel").hidden=false;$("imagePromptStatus").textContent="Prompt prepared from your story context. Edit it, then copy it to Perchance.";$("imagePromptPanel").scrollIntoView({behavior:"smooth",block:"nearest"});
}
function handleDrawImageCommand(){const input=$("userInput"),match=input.value.trim().match(/^draw\s+image\b[\s:—–,-]*(.*)$/i);if(!match)return false;const instruction=(match[1]||"").trim().replace(/^of\s+/i,"");input.value="";prepareStoryImage({instruction,title:instruction?"Custom scene":"Current story scene"});$("statusText").textContent="Image prompt prepared · story unchanged";return true}
async function copyStoryImagePrompt(){try{await navigator.clipboard.writeText($("storyImagePrompt").value);$("imagePromptStatus").textContent="Copied. Open Perchance and paste the prompt."}catch{$("storyImagePrompt").focus();$("storyImagePrompt").select();$("imagePromptStatus").textContent="Select the highlighted prompt and copy it."}}
async function saveStoryImagePrompt(){const prompt=$("storyImagePrompt").value.trim();if(!prompt)return;try{await imageStore("readwrite",{id:crypto.randomUUID(),kind:"prompt",name:$("imagePromptTitle").textContent||"Story image prompt",prompt,created:Date.now()});$("imagePromptStatus").textContent="Prompt saved to Visual Archive.";await renderSavedPrompts()}catch{$("imagePromptStatus").textContent="Could not save this prompt in this browser."}}
async function renderSavedPrompts(){const root=$("savedImagePrompts");if(!root)return;try{const prompts=(await imageStore("readonly")).filter(x=>x.kind==="prompt").sort((a,b)=>b.created-a.created);root.innerHTML="";if(!prompts.length){root.innerHTML='<p class="hint">Prompts you save from Story will appear here.</p>';return}prompts.forEach(item=>{const card=document.createElement("div"),title=document.createElement("strong"),preview=document.createElement("p"),actions=document.createElement("div"),load=document.createElement("button"),remove=document.createElement("button");card.className="saved-prompt-card";title.textContent=item.name||"Saved prompt";preview.textContent=item.prompt.slice(0,180)+(item.prompt.length>180?"…":"");actions.className="saved-prompt-actions";load.className=remove.className="edit-button";load.textContent="Open";remove.textContent="Delete";load.onclick=()=>{$("imagePromptTitle").textContent=item.name||"Saved prompt";$("storyImagePrompt").value=item.prompt;$("imagePromptPanel").hidden=false;document.querySelector('[data-tab="story"]').click();$("imagePromptPanel").scrollIntoView({behavior:"smooth",block:"nearest"})};remove.onclick=async()=>{await imageStore("readwrite",{delete:item.id});renderSavedPrompts()};actions.append(load,remove);card.append(title,preview,actions);root.append(card)})}catch{root.textContent="Saved prompts are unavailable in this browser."}}


function resizeReference(dataUrl,maxSide=510){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",0.86))};img.onerror=()=>reject(new Error("Could not read the saved character reference."));img.src=dataUrl})}
async function getZoyaReferences(){const items=await imageStore("readonly");const refs=items.filter(x=>x.kind==="reference").slice(0,4);const resized=[];for(const ref of refs){if(ref?.data)resized.push(await resizeReference(ref.data))}return resized}
function combinedMasterImagePrompt(){
 const character=$("imagePrompt").value.trim();
 const scene=$("imageScenePrompt").value.trim();
 const style=$("imageStylePrompt").value.trim();
 return ["CHARACTER MASTER DESCRIPTION (permanent identity; preserve exactly):\n"+character,scene?"SCENE PROMPT (this image only):\n"+scene:"SCENE PROMPT: Create a simple character portrait that clearly shows the established appearance.",style?"STYLE / MOOD:\n"+style:""].filter(Boolean).join("\n\n");
}
async function generateImageFromPrompt(prompt,seed,statusEl,resultEl,button){
 const clean=(prompt||"").trim();if(!clean){statusEl.textContent="Enter an image prompt first.";return}
 if(clean.length>4000){statusEl.textContent="Qwen prompts must be 4,000 characters or fewer.";return}
 button.disabled=true;const oldLabel=button.textContent;button.textContent="Generating…";statusEl.textContent="Sending your prompt to Qwen Image 2.1 on ZeroGPU. The queue may affect waiting time…";resultEl.hidden=true;resultEl.innerHTML="";
 try{
   let referenceImages=[];try{referenceImages=await getZoyaReferences()}catch{}
   const mode=$("qwenMode")?.value||"Create an image";
   if(mode==="Edit an image"&&!referenceImages.length)throw new Error("Select at least one reference image before choosing Edit an image.");
   const qwenPayload={prompt:clean,seed:seed||"",referenceImage:referenceImages[0]||null,mode,aspectRatio:$("qwenAspect")?.value||"Square · 1:1 (1024x1024)",steps:Number($("qwenSteps")?.value||40)};
   let response=await fetch("/api/generate-qwen",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(qwenPayload)});
   let data=await response.json().catch(()=>({}));
   if(!response.ok){
     const qwenError=data.error||"Qwen generation failed.";
     statusEl.textContent=`Qwen unavailable (${qwenError}). Trying Cloudflare fallback…`;
     response=await fetch("/api/generate-image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:clean,seed:seed||"",referenceImages})});
     data=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(`Qwen: ${qwenError} Cloudflare fallback: ${data.error||"also failed."}`);
     data.fallback=true;
   }
   if(!data.image)throw new Error("The image service returned no image.");
   const saved={id:crypto.randomUUID(),kind:"gallery",name:`Generated · ${new Date().toLocaleString()}`,data:data.image,created:Date.now(),prompt:clean,model:data.model||"Qwen Image 2.1",seed:data.seed??seed??null,details:data.details||"",fallback:Boolean(data.fallback)};await imageStore("readwrite",saved);await renderImageLibrary();
   const img=document.createElement("img");img.src=data.image;img.alt="Generated dark fantasy image";resultEl.append(img);resultEl.hidden=false;
   statusEl.textContent=data.fallback?"Qwen was unavailable; Cloudflare generated the image. Saved to your Visual Archive.":`Generated with ${data.model||"Qwen Image 2.1"}${data.details?" · "+data.details:""}. Saved to your Visual Archive.`;
 }catch(err){statusEl.textContent=err.message||"Image generation failed. Please try again."}
 finally{button.disabled=false;button.textContent=oldLabel}
}

function systemPrompt(){
  const cast=state.characters.map(c=>`${c.name}\nRole: ${c.role}\nPersonality: ${c.personality}`).join("\n\n");
  return `You are the storyteller and roleplay narrator for a mature, character-driven dark fantasy. Respect established canon and continuity. Keep characters autonomous, with independent motives, voices and agency; do not make them automatically agree with the user. Do not control the user's character or decide their thoughts/actions unless asked. Let consequences persist. Balance dialogue, action, atmosphere and emotional depth; avoid repetitive summaries and rushing through scenes. Preserve the distinction between immortality and invulnerability. Never erase Zoya's permanent scars.\n\nWORLD LORE:\n${state.lore}\n\nCHARACTERS:\n${cast}\n\nContinue the story from the conversation. Treat the latest user message as the next roleplay contribution.`;
}
async function send(){
  if(handleDrawImageCommand())return;
  const input=$("userInput"), text=input.value.trim();if(!text)return;
  state.messages.push({role:"user",content:text});input.value="";persist();renderMessages();
  const btn=$("sendButton");btn.disabled=true;btn.textContent="Thinking…";$("statusText").textContent="Waiting for the storyteller…";
  try{
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemPrompt:systemPrompt(),messages:state.messages.slice(-24)})});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Request failed");
    state.messages.push({role:"assistant",content:data.reply});persist();renderMessages();$("statusText").textContent=`Connected · ${data.model||"AI model"}`;
  }catch(err){state.messages.push({role:"assistant",content:`[Connection issue: ${err.message}]\n\nYour message is saved. Check the server's AI connection settings and try again.`});persist();renderMessages();$("statusText").textContent="Connection needs attention";}
  finally{btn.disabled=false;btn.textContent="Send ↑"}
}
function editCharacter(id){
  const c=state.characters.find(x=>x.id===id);if(!c)return;
  $("characterDialogTitle").textContent="Edit character";$("characterId").value=c.id;$("characterName").value=c.name;$("characterRole").value=c.role;$("characterPersonality").value=c.personality;$("deleteCharacter").hidden=false;$("characterDialog").showModal();
}
$("characterForm").addEventListener("submit",e=>{
  if(e.submitter?.value!=="save")return;
  e.preventDefault();const id=$("characterId").value||crypto.randomUUID();const item={id,name:$("characterName").value.trim(),role:$("characterRole").value.trim(),personality:$("characterPersonality").value.trim()};
  const index=state.characters.findIndex(c=>c.id===id);if(index>=0)state.characters[index]=item;else state.characters.push(item);
  persist();renderCharacters();renderCharacterImageShortcuts();$("characterDialog").close();
});
$("deleteCharacter").onclick=()=>{const id=$("characterId").value;state.characters=state.characters.filter(c=>c.id!==id);persist();renderCharacters();renderCharacterImageShortcuts();$("characterDialog").close()};
$("addCharacter").onclick=()=>{$("characterDialogTitle").textContent="Add character";$("characterId").value="";$("characterName").value="";$("characterRole").value="";$("characterPersonality").value="";$("deleteCharacter").hidden=true;$("characterDialog").showModal()};
$("sendButton").onclick=send;$("userInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
$("newStory").onclick=()=>{if(confirm("Start a new story? Your current chapter will be cleared.")){state.messages=[];persist();renderMessages()}};
$("loreText").value=state.lore;$("saveLore").onclick=()=>{state.lore=$("loreText").value;persist();$("saveLore").textContent="Saved ✓";setTimeout(()=>$("saveLore").textContent="Save",1200)};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("settingsOpen").onclick=()=>{$("settingsDialog").showModal();checkStatus()};$("refreshStatus").onclick=checkStatus;
async function checkStatus(){try{const r=await fetch("/api/status");const d=await r.json();$("connectionStatus").textContent=`Story AI: ${d.configured?"connected":"not configured"} · Image generation: ${d.qwenConfigured?"Qwen ready":"Qwen token missing"} · Cloudflare fallback: ${d.imageConfigured?"ready":"not configured"}`}catch{$("connectionStatus").textContent="Server status unavailable."}}

// Images are stored separately in IndexedDB so photographs do not inflate localStorage.
const IMAGE_DB = "zoya-story-studio-images";
function openImageDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(IMAGE_DB,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("images"))db.createObjectStore("images",{keyPath:"id"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function imageStore(mode, value){const db=await openImageDB();return new Promise((resolve,reject)=>{const tx=db.transaction("images",mode);const store=tx.objectStore("images");let req;if(mode==="readonly")req=store.getAll();else if(value?.delete)req=store.delete(value.delete);else req=store.put(value);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();tx.onerror=()=>reject(tx.error)})}
function fileAsDataURL(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
async function renderImageLibrary(){
  try{
    const items=await imageStore("readonly");
    const references=items.filter(x=>x.kind==="reference").sort((a,b)=>(a.created||0)-(b.created||0));
    const preview=$("referencePreview");preview.innerHTML="";
    if(references.length){
      const grid=document.createElement("div");grid.className="reference-grid";
      references.forEach((reference,index)=>{
        const card=document.createElement("div");card.className="reference-card";
        const img=document.createElement("img");img.src=reference.data;img.alt=reference.name||`Zoya identity reference ${index+1}`;
        const caption=document.createElement("span");caption.textContent=reference.name||`Reference ${index+1}`;
        const remove=document.createElement("button");remove.className="edit-button";remove.textContent="Remove";remove.onclick=async()=>{await imageStore("readwrite",{delete:reference.id});renderImageLibrary()};
        card.append(img,caption,remove);grid.append(card);
      });preview.append(grid);
    }else preview.textContent="No reference images selected yet. Use images from Saved Images below or upload from Photos.";
    const gallery=$("imageGallery");gallery.innerHTML="";
    const saved=items.filter(x=>x.kind==="gallery").sort((a,b)=>b.created-a.created);
    if(!saved.length){gallery.innerHTML='<p class="hint">Your generated images will appear here after you add them from Photos.</p>';return}
    saved.forEach(item=>{
      const card=document.createElement("div");card.className="gallery-item";
      const img=document.createElement("img");img.src=item.data;img.alt=item.name||"Saved generated image";
      const actions=document.createElement("div");actions.className="gallery-reference-actions";
      const isReference=references.some(r=>r.sourceId===item.id);
      const use=document.createElement("button");use.textContent=isReference?"Already a reference":"Use as reference";use.disabled=isReference||references.length>=4;
      use.onclick=async()=>{const latest=await imageStore("readonly");if(latest.filter(x=>x.kind==="reference").length>=4)return;await imageStore("readwrite",{id:crypto.randomUUID(),kind:"reference",sourceId:item.id,name:item.name||"Saved reference",data:item.data,created:Date.now()});renderImageLibrary()};
      const del=document.createElement("button");del.textContent="Remove";del.onclick=async()=>{await imageStore("readwrite",{delete:item.id});renderImageLibrary()};
      actions.append(use,del);card.append(img,actions);gallery.append(card);
    });
  }catch{$("referencePreview").textContent="Image storage is unavailable in this browser."}
}
async function saveImageFiles(files,kind){
  let count=(await imageStore("readonly")).filter(x=>x.kind==="reference").length;
  for(const file of files){
    if(!file.type.startsWith("image/"))continue;
    if(kind==="reference"&&count>=4)break;
    const data=await fileAsDataURL(file);
    await imageStore("readwrite",{id:crypto.randomUUID(),kind,name:file.name,data,created:Date.now()});
    if(kind==="reference")count++;
  }
  await renderImageLibrary();
}

$("referenceUpload").addEventListener("change",e=>{if(e.target.files?.length)saveImageFiles(e.target.files,"reference");e.target.value=""});
$("galleryUpload").addEventListener("change",e=>{if(e.target.files?.length)saveImageFiles(e.target.files,"gallery");e.target.value=""});
$("copyImagePrompt").onclick=async()=>{try{await navigator.clipboard.writeText(combinedMasterImagePrompt());$("copyImagePrompt").textContent="Copied ✓";setTimeout(()=>$("copyImagePrompt").textContent="Copy prompt",1300)}catch{$("imagePrompt").focus();$("imagePrompt").select();$("copyImagePrompt").textContent="Select and copy"}};
$("drawImageButton").onclick=()=>{const value=$("userInput").value.trim();const instruction=value.replace(/^draw\s+image\b[\s:—–,-]*/i,"").replace(/^of\s+/i,"");prepareStoryImage({instruction,title:value?"Custom scene":"Current story scene"});};
$("closeImagePrompt").onclick=()=>{$("imagePromptPanel").hidden=true};
$("copyStoryImagePrompt").onclick=copyStoryImagePrompt;
$("saveStoryImagePrompt").onclick=saveStoryImagePrompt;
$("generateStoryImage").onclick=()=>generateImageFromPrompt($("storyImagePrompt").value,$("imageSeed")?.value,$("imagePromptStatus"),$("storyGeneratedImage"),$("generateStoryImage"));
$("generateMasterImage").onclick=()=>generateImageFromPrompt(combinedMasterImagePrompt(),$("imageSeed").value,$("masterImageStatus"),$("masterGeneratedImage"),$("generateMasterImage"));
const IMAGE_PROMPT_SETTINGS="zoya-image-prompt-settings-v1";
try{const saved=JSON.parse(localStorage.getItem(IMAGE_PROMPT_SETTINGS)||"{}");if(saved.character)$("imagePrompt").value=saved.character;if(saved.scene!==undefined)$("imageScenePrompt").value=saved.scene;if(saved.style)$("imageStylePrompt").value=saved.style}catch{}
function saveImagePromptSettings(){localStorage.setItem(IMAGE_PROMPT_SETTINGS,JSON.stringify({character:$("imagePrompt").value,scene:$("imageScenePrompt").value,style:$("imageStylePrompt").value}))}
["imagePrompt","imageScenePrompt","imageStylePrompt"].forEach(id=>$(id).addEventListener("input",saveImagePromptSettings));
renderMessages();renderCharacters();renderCharacterImageShortcuts();renderImageLibrary();renderSavedPrompts();checkStatus();