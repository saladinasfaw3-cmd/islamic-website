/* ZULFIKAR MEDIA admin dashboard — Firebase Auth + Cloud Firestore */
(function(){
"use strict";
const firebaseConfig={
 apiKey:"AIzaSyANF3TFG_Kq9oKvJNR8QfykMu2u5KN9yPo",
 authDomain:"zulfikar-media.firebaseapp.com",
 projectId:"zulfikar-media",
 storageBucket:"zulfikar-media.firebasestorage.app",
 messagingSenderId:"320163255690",
 appId:"1:320163255690:web:0c42c38f0a50076aa52473",
 measurementId:"G-C5TB8YJYF7"
};
const ADMIN_UID="vWmEUfQQXvaITG07Xp7XCIkcdia2";
const $=id=>document.getElementById(id);
const loginPanel=$("loginPanel"),dashboard=$("dashboard");
const loginStatus=$("loginStatus"),newsStatus=$("newsStatus");
if(!window.firebase){loginStatus.textContent="Firebase መጫን አልተቻለም። ኢንተርኔትዎን ያረጋግጡና ገጹን ያድሱ።";return;}
if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore(),storage=firebase.storage();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
let unsubscribeNews=null;
function showLogin(message){loginPanel.classList.remove("hidden");dashboard.classList.add("hidden");if(message)loginStatus.textContent=message;}
function showDashboard(){loginPanel.classList.add("hidden");dashboard.classList.remove("hidden");loginStatus.textContent="";loadNews();loadAudioAdmin();}
function isAdmin(user){return !!user&&user.uid===ADMIN_UID;}
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();const button=$("loginButton");button.disabled=true;loginStatus.textContent="በመግባት ላይ...";
 try{const result=await auth.signInWithEmailAndPassword($("email").value.trim(),$("password").value);if(!isAdmin(result.user)){await auth.signOut();showLogin("ይህ መለያ የአስተዳዳሪ ፈቃድ የለውም።");}else{showDashboard();}}
 catch(err){loginStatus.textContent=err.code==="auth/invalid-credential"?"ኢሜይሉ ወይም የይለፍ ቃሉ ትክክል አይደለም።":"መግባት አልተሳካም። "+(err.message||"");}
 finally{button.disabled=false;}
});
$("logoutButton").addEventListener("click",()=>auth.signOut());
auth.onAuthStateChanged(user=>{if(isAdmin(user))showDashboard();else{if(user)auth.signOut();showLogin();}});
function clearForm(){ $("newsForm").reset();$("editId").value="";$("formHeading").textContent="ዜና ጨምር";$("saveButton").textContent="ዜናውን አስቀምጥ";$("cancelEdit").classList.add("hidden");}
$("cancelEdit").addEventListener("click",clearForm);
$("newsForm").addEventListener("submit",async e=>{
 e.preventDefault();const user=auth.currentUser;if(!isAdmin(user)){showLogin("እንደገና ይግቡ።");return;}
 const title=$("newsTitle").value.trim(),body=$("newsBody").value.trim(),imageUrl=$("newsImage").value.trim(),id=$("editId").value;
 if(!title||!body)return;
 if(imageUrl){
  try{
   const parsedImageUrl=new URL(imageUrl);
   if(parsedImageUrl.protocol!=="https:"){newsStatus.textContent="የምስል ሊንኩ HTTPS መሆን አለበት።";return;}
  }catch(e){newsStatus.textContent="የምስል ሊንኩ ትክክል አይደለም።";return;}
 }
 const button=$("saveButton");button.disabled=true;newsStatus.textContent="በማስቀመጥ ላይ...";
 try{
  const data={title,body,imageUrl,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:user.uid};
  if(id){await db.collection("news001").doc(id).update(data);newsStatus.textContent="ለውጡ ተቀምጧል።";}
  else{data.createdAt=firebase.firestore.FieldValue.serverTimestamp();data.createdBy=user.uid;await db.collection("news001").add(data);newsStatus.textContent="ዜናው ተጨምሯል።";}
  clearForm();
 }catch(err){newsStatus.textContent="ማስቀመጥ አልተቻለም። "+(err.message||"");}
 finally{button.disabled=false;}
});

const AUDIO_MAX_BYTES=100*1024*1024;
const AUDIO_TYPES=["audio/mpeg","audio/mp4","audio/x-m4a","audio/wav","audio/x-wav","audio/ogg","application/ogg"];
$("audioForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const user=auth.currentUser,file=$("audioFile").files[0],title=$("audioTitle").value.trim();
 if(!isAdmin(user)){showLogin("እንደገና ይግቡ።");return;}
 if(!file||!title)return;
 const ext=(file.name.split(".").pop()||"").toLowerCase();
 if(!["mp3","m4a","wav","ogg"].includes(ext)){ $("audioStatus").textContent="MP3፣ M4A፣ WAV ወይም OGG ፋይል ብቻ ይምረጡ።";return;}
 if(file.size>AUDIO_MAX_BYTES){$("audioStatus").textContent="ፋይሉ ከ100 MB በላይ ነው። እባክዎ ትንሽ ፋይል ይምረጡ።";return;}
 const button=$("audioUploadButton");button.disabled=true;
 $("audioStatus").textContent="አውዲዮው እየተጫነ ነው፤ እስኪጨርስ ይጠብቁ...";
 const safeName=file.name.replace(/[^\w.-]+/g,"_").slice(-90);
 const path="audio/"+Date.now()+"_"+safeName;
 try{
  const ref=storage.ref().child(path);
  const task=ref.put(file,{contentType:file.type||"audio/"+(ext==="mp3"?"mpeg":ext),customMetadata:{title,teacher:$("audioTeacher").value.trim(),category:$("audioCategory").value.trim(),uploadedBy:user.uid}});
  await new Promise((resolve,reject)=>task.on("state_changed",s=>{
   const pct=s.totalBytes?Math.round(s.bytesTransferred/s.totalBytes*100):0;
   $("audioStatus").textContent="በመጫን ላይ... "+pct+"%";
  },reject,resolve));
  $("audioForm").reset();$("audioStatus").textContent="አውዲዮው በተሳካ ሁኔታ ተጭኗል።";
  loadAudioAdmin();
 }catch(err){
  $("audioStatus").textContent="መጫን አልተቻለም። "+(err.code==="storage/unauthorized"?"የStorage ፈቃድ ህጉ ገና አልተዘጋጀም። ": "")+(err.message||"");
 }finally{button.disabled=false;}
});
async function loadAudioAdmin(){
 const list=$("audioAdminList");if(!list)return;list.textContent="አውዲዮዎች እየተፈለጉ ነው...";
 try{
  const result=await storage.ref("audio").listAll();list.replaceChildren();
  if(!result.items.length){list.textContent="ገና አውዲዮ አልተጫነም።";return;}
  for(const item of result.items){
   const meta=await item.getMetadata(),card=document.createElement("article");card.className="news-item";
   const title=document.createElement("h3");title.textContent=meta.customMetadata?.title||item.name;card.appendChild(title);
   const info=document.createElement("p");info.textContent=[meta.customMetadata?.teacher,meta.customMetadata?.category].filter(Boolean).join(" • ");card.appendChild(info);
   const row=document.createElement("div");row.className="actions";
   const open=document.createElement("a");open.href=await item.getDownloadURL();open.target="_blank";open.rel="noopener";open.textContent="አዳምጥ";open.style.color="#174638";open.style.fontWeight="bold";
   const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="አጥፋ";
   del.addEventListener("click",async()=>{if(!isAdmin(auth.currentUser)||!confirm("ይህን አውዲዮ ማጥፋት ይፈልጋሉ?"))return;try{await item.delete();$("audioStatus").textContent="አውዲዮው ተሰርዟል።";loadAudioAdmin();}catch(err){$("audioStatus").textContent="ማጥፋት አልተቻለም። "+err.message;}});
   row.append(open,del);card.appendChild(row);list.appendChild(card);
  }
 }catch(err){list.textContent="አውዲዮዎችን ማየት አልተቻለም። "+(err.message||"");}
}

function safeText(tag,value){const node=document.createElement(tag);node.textContent=value||"";return node;}
function loadNews(){
 if(unsubscribeNews)unsubscribeNews();
 const list=$("newsList");list.textContent="ዜናዎች እየተጫኑ ነው...";
 unsubscribeNews=db.collection("news001").onSnapshot(snapshot=>{
  list.replaceChildren();
  if(snapshot.empty){list.textContent="ገና ዜና አልተጨመረም።";return;}
  const docs=snapshot.docs.slice().sort((a,b)=>{const av=a.data().createdAt?.toMillis?.()||0,bv=b.data().createdAt?.toMillis?.()||0;return bv-av;});
  docs.forEach(doc=>{
   const data=doc.data(),card=document.createElement("article");card.className="news-item";
   card.appendChild(safeText("h3",data.title||"ርዕስ የለውም"));
   if(data.body)card.appendChild(safeText("p",data.body));
   if(data.imageUrl)card.appendChild(safeText("p","የምስል ሊንክ፦ "+data.imageUrl));
   const meta=safeText("div","መለያ፦ "+doc.id);meta.className="news-meta";card.appendChild(meta);
   const actions=document.createElement("div");actions.className="actions";
   const edit=document.createElement("button");edit.type="button";edit.className="secondary";edit.textContent="አስተካክል";edit.addEventListener("click",()=>{$("editId").value=doc.id;$("newsTitle").value=data.title||"";$("newsBody").value=data.body||"";$("newsImage").value=data.imageUrl||"";$("formHeading").textContent="ዜና አስተካክል";$("saveButton").textContent="ለውጡን አስቀምጥ";$("cancelEdit").classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});});
   const del=document.createElement("button");del.type="button";del.className="danger";del.textContent="አጥፋ";del.addEventListener("click",async()=>{if(!isAdmin(auth.currentUser))return;if(!confirm("ይህን ዜና ማጥፋት ይፈልጋሉ?"))return;try{await db.collection("news001").doc(doc.id).delete();newsStatus.textContent="ዜናው ተሰርዟል።";}catch(err){newsStatus.textContent="ማጥፋት አልተቻለም። "+(err.message||"");}});
   actions.append(edit,del);card.appendChild(actions);list.appendChild(card);
  });
 },err=>{list.textContent="ዜናዎችን ማንበብ አልተቻለም። "+(err.message||"");});
}
})();