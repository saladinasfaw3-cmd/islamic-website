(function(){
"use strict";
const root=document.documentElement;
let currentScale=Math.max(90,Math.min(125,Number(localStorage.getItem("zmFontScale")||100)));
function setScale(v){currentScale=Math.max(90,Math.min(125,v));root.style.fontSize=currentScale+"%";localStorage.setItem("zmFontScale",String(currentScale));}
const savedTheme=localStorage.getItem("zmTheme");
if(["light","dark","sepia"].includes(savedTheme))root.dataset.zmTheme=savedTheme;
setScale(currentScale);
const bar=document.createElement("nav");bar.className="zm-tools";bar.setAttribute("aria-label","የንባብ ማስተካከያዎች");
bar.innerHTML='<span class="zm-tools-label">እይታ፦</span><button type="button" data-theme="light">ብርሃን</button><button type="button" data-theme="dark">ጨለማ</button><button type="button" data-theme="sepia">ለስላሳ</button><button type="button" data-size="-">A−</button><button type="button" data-size="+">A+</button><button type="button" data-wake="1">ማያውን አቆይ</button><button type="button" data-share="1">አጋራ</button>';
const header=document.querySelector("header");
if(header)header.insertAdjacentElement("afterend",bar);else document.body.prepend(bar);
let wakeRequested=false,wakeLock=null;
async function acquireWakeLock(){if(!wakeRequested||!("wakeLock"in navigator)||document.visibilityState!=="visible")return;try{wakeLock=await navigator.wakeLock.request("screen");bar.querySelector("[data-wake]").textContent="ማቆያውን አጥፋ";wakeLock.addEventListener("release",()=>{wakeLock=null;if(!wakeRequested)bar.querySelector("[data-wake]").textContent="ማያውን አቆይ";});}catch(e){wakeRequested=false;bar.querySelector("[data-wake]").textContent="ማያውን አቆይ";alert("ማያውን ንቁ ማቆየት አልተቻለም።");}}
bar.addEventListener("click",async e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.theme){root.dataset.zmTheme=b.dataset.theme;localStorage.setItem("zmTheme",b.dataset.theme);}
 if(b.dataset.size)setScale(currentScale+(b.dataset.size==="+"?5:-5));
 if(b.dataset.share){const data={title:"ZULFIKAR MEDIA",text:"የZULFIKAR MEDIA የእስላማዊ ደርሶች መድረክ",url:location.href};try{if(navigator.share)await navigator.share(data);else if(navigator.clipboard){await navigator.clipboard.writeText(location.href);alert("ሊንኩ ተቀድቷል።");}else alert(location.href);}catch(err){}}
 if(b.dataset.wake){if(!("wakeLock"in navigator)){alert("ይህ አሳሽ የማያ ንቁ ማቆያን አይደግፍም።");return;}wakeRequested=!wakeRequested;if(!wakeRequested){if(wakeLock){try{await wakeLock.release();}catch(e){}wakeLock=null;}b.textContent="ማያውን አቆይ";}else await acquireWakeLock();}
});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&wakeRequested)acquireWakeLock();});
})();