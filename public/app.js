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
function systemPrompt(){
  const cast=state.characters.map(c=>`${c.name}\nRole: ${c.role}\nPersonality: ${c.personality}`).join("\n\n");
  return `You are the storyteller and roleplay narrator for a mature, character-driven dark fantasy. Respect established canon and continuity. Keep characters autonomous, with independent motives, voices and agency; do not make them automatically agree with the user. Do not control the user's character or decide their thoughts/actions unless asked. Let consequences persist. Balance dialogue, action, atmosphere and emotional depth; avoid repetitive summaries and rushing through scenes. Preserve the distinction between immortality and invulnerability. Never erase Zoya's permanent scars.\n\nWORLD LORE:\n${state.lore}\n\nCHARACTERS:\n${cast}\n\nContinue the story from the conversation. Treat the latest user message as the next roleplay contribution.`;
}
async function send(){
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
  persist();renderCharacters();$("characterDialog").close();
});
$("deleteCharacter").onclick=()=>{const id=$("characterId").value;state.characters=state.characters.filter(c=>c.id!==id);persist();renderCharacters();$("characterDialog").close()};
$("addCharacter").onclick=()=>{$("characterDialogTitle").textContent="Add character";$("characterId").value="";$("characterName").value="";$("characterRole").value="";$("characterPersonality").value="";$("deleteCharacter").hidden=true;$("characterDialog").showModal()};
$("sendButton").onclick=send;$("userInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
$("newStory").onclick=()=>{if(confirm("Start a new story? Your current chapter will be cleared.")){state.messages=[];persist();renderMessages()}};
$("loreText").value=state.lore;$("saveLore").onclick=()=>{state.lore=$("loreText").value;persist();$("saveLore").textContent="Saved ✓";setTimeout(()=>$("saveLore").textContent="Save",1200)};
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("settingsOpen").onclick=()=>{$("settingsDialog").showModal();checkStatus()};$("refreshStatus").onclick=checkStatus;
async function checkStatus(){try{const r=await fetch("/api/status");const d=await r.json();$("connectionStatus").textContent=d.configured?`Connected configuration found · ${d.model}`:"Not configured yet · add your provider details to the server's .env file."}catch{$("connectionStatus").textContent="Server status unavailable."}}

// Images are stored separately in IndexedDB so photographs do not inflate localStorage.
const IMAGE_DB = "zoya-story-studio-images";
function openImageDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(IMAGE_DB,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("images"))db.createObjectStore("images",{keyPath:"id"})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function imageStore(mode, value){const db=await openImageDB();return new Promise((resolve,reject)=>{const tx=db.transaction("images",mode);const store=tx.objectStore("images");let req;if(mode==="readonly")req=store.getAll();else if(value?.delete)req=store.delete(value.delete);else req=store.put(value);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();tx.onerror=()=>reject(tx.error)})}
function fileAsDataURL(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
async function renderImageLibrary(){
  try{const items=await imageStore("readonly");const reference=items.find(x=>x.kind==="reference");const preview=$("referencePreview");preview.innerHTML="";if(reference){const img=document.createElement("img");img.src=reference.data;img.alt="Saved Zoya reference portrait";preview.append(img);const remove=document.createElement("button");remove.className="edit-button";remove.textContent="Remove reference";remove.onclick=async()=>{await imageStore("readwrite",{delete:reference.id});renderImageLibrary()};preview.append(remove)}else preview.textContent="No reference image saved yet. Add the portrait you approved to keep it with the project.";
    const gallery=$("imageGallery");gallery.innerHTML="";const saved=items.filter(x=>x.kind==="gallery").sort((a,b)=>b.created-a.created);if(!saved.length){gallery.innerHTML='<p class="hint">Your generated images will appear here after you add them from Photos.</p>';return}saved.forEach(item=>{const card=document.createElement("div");card.className="gallery-item";const img=document.createElement("img");img.src=item.data;img.alt=item.name||"Saved generated image";const del=document.createElement("button");del.textContent="Remove";del.onclick=async()=>{await imageStore("readwrite",{delete:item.id});renderImageLibrary()};card.append(img,del);gallery.append(card)})
  }catch{$("referencePreview").textContent="Image storage is unavailable in this browser."}
}
async function saveImageFiles(files,kind){for(const file of files){if(!file.type.startsWith("image/"))continue;const data=await fileAsDataURL(file);await imageStore("readwrite",{id:crypto.randomUUID(),kind,name:file.name,data,created:Date.now()});if(kind==="reference")break}await renderImageLibrary()}
$("referenceUpload").addEventListener("change",e=>{if(e.target.files?.length)saveImageFiles(e.target.files,"reference");e.target.value=""});
$("galleryUpload").addEventListener("change",e=>{if(e.target.files?.length)saveImageFiles(e.target.files,"gallery");e.target.value=""});
$("copyImagePrompt").onclick=async()=>{try{await navigator.clipboard.writeText($("imagePrompt").value);$("copyImagePrompt").textContent="Copied ✓";setTimeout(()=>$("copyImagePrompt").textContent="Copy prompt",1300)}catch{$("imagePrompt").focus();$("imagePrompt").select();$("copyImagePrompt").textContent="Select and copy"}};
renderMessages();renderCharacters();renderImageLibrary();checkStatus();