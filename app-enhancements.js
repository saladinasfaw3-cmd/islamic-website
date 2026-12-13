(function(){
"use strict";
const root=document.documentElement;
const savedTheme=localStorage.getItem("zmTheme");
if(["light","dark","sepia"].includes(savedTheme))root.dataset.zmTheme=savedTheme;
const savedScale=Number(localStorage.getItem("zmFontScale")||100);
function setScale(v){const n=Math.max(90,Math.min(125,v));root.style.fontSize=n+"%";localStorage.setItem("zmFontScale",String(n));}
setScale(savedScale);
const bar=document.createElement("nav");bar.className="zm-tools";bar.setAttribute("aria-label","የንባብ ማስተካከያዎች");
bar.innerHTML='<span class="zm-tools-label">እይታ፦</span><button type="button" data-theme="light">ብርሃን</button><button type="button" data-theme="dark">ጨለማ</button><button type="button" data-theme="sepia">ለስላሳ</button><button type="button" data-size="-">A−</button><button type="button" data-size="+">A+</button><button type="button" data-wake="1">ማያውን አቆይ</button><button type="button" data-share="1">አጋራ</button>';
const header=document.querySelector("header");
if(header)header.insertAdjacentElement("afterend",bar);else document.body.prepend(bar);
bar.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.theme){root.dataset.zmTheme=b.dataset.theme;localStorage.setItem("zmTheme",b.dataset.theme);}
 if(b.dataset.size)setScale(Number(getComputedStyle(root).fontSize.replace("px",""))/(parseFloat(getComputedStyle(root).fontSize)/100)+(b.dataset.size==="+"?5:-5));
 if(b.dataset.share){const data={title:"ZULFIKAR MEDIA",text:"የZULFIKAR MEDIA የእስላማዊ ደርሶች መድረክ",url:location.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert("ሊንኩ ተቀድቷል።");}else alert(location.href);}catch(err){}}
 if(b.dataset.wake){
  if(!("wakeLock" in navigator)){alert("ይህ አሳሽ የማያ ንቁ ማቆያን አይደግፍም።");return;}
  try{if(window.zmWakeLock){await window.zmWakeLock.release();window.zmWakeLock=null;b.textContent="ማያውን አቆይ";}else{window.zmWakeLock=await navigator.wakeLock.request("screen");b.textContent="ማቆያውን አጥፋ";window.zmWakeLock.addEventListener("release",()=>{window.zmWakeLock=null;b.textContent="ማያውን አቆይ";});}}catch(err){alert("ማያውን ንቁ ማቆየት አልተቻለም።");}
 }
});
document.addEventListener("visibilitychange",async()=>{if(document.visibilityState==="visible"&&window.zmWakeLock===null&&bar.querySelector('[data-wake]').textContent==="ማቆያውን አጥፋ"&&"wakeLock"in navigator){try{window.zmWakeLock=await navigator.wakeLock.request("screen");}catch(e){}}});
})();