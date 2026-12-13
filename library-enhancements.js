(function(){
'use strict';
const KEY='zmLibraryPersonalV1';
const $=id=>document.getElementById(id);
const cards=[...document.querySelectorAll('#groupedBooks .book-card')];
const groups=[...document.querySelectorAll('#groupedBooks .group')];
 const groupNames={hadith:'الحديث',tafsir:'التفسير',aqidah:'العقيدة والتوحيد',fiqh:'الفقه',nahw:'النحو والصرف',sirah:'السيرة والتاريخ',adab:'الآداب والتزكية',usul:'أصول الفقه',dawah:'الدعوة',other:'متنوع'};
let data={items:{},collections:[]};
try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');if(raw&&raw.items)data=Object.assign(data,raw);}catch(e){}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));}catch(e){alert('مساحة التخزين ممتلئة. افتح إدارة التخزين.');}};
const getId=card=>{if(!card.dataset.libId)card.dataset.libId='book-'+btoa(unescape(encodeURIComponent(card.querySelector('h3')?.textContent.trim()||'book'))).replace(/[^a-z0-9]/gi,'').slice(0,30);return card.dataset.libId;};
const state=id=>data.items[id]||(data.items[id]={favorite:false,completed:false,rating:0,note:'',last:0,visits:0,collection:'',progress:0});
const category=card=>card.closest('.group')?.dataset.group||'other';
const title=card=>card.querySelector('h3')?.textContent.trim()||'كتاب';
const bookLink=card=>card.querySelector('.book-read-btn')?.getAttribute('href')||'';
function syncCollectionOptions(){
 const select=$('libFilter');if(!select)return;
 [...select.querySelectorAll('option[data-custom-collection]')].forEach(o=>o.remove());
 data.collections.forEach(name=>{const o=document.createElement('option');o.value='collection:'+encodeURIComponent(name);o.textContent='📚 '+name;o.dataset.customCollection='1';select.appendChild(o);});
}
function addTools(card){
 const id=getId(card),s=state(id);
 const cover=document.createElement('div');cover.className='library-cover';cover.innerHTML='<div>'+title(card).replace(/[&<>"]/g,'')+'<small>ZULFIKAR MEDIA · مكتبة علمية</small></div>';card.insertBefore(cover,card.firstChild);
  const meta=document.createElement('div');meta.className='library-card-meta';meta.textContent=(groupNames[category(card)]||'المعارف الإسلامية')+' · سجل القراءة الشخصي';cover.after(meta);
 const tools=document.createElement('div');tools.className='library-card-tools';
  const defs=[['fav','☆ المفضلة'],['done','✓ مكتمل'],['note','✎ ملاحظة'],['rate','★ تقييم'],['collection','▤ قائمة'],['share','↗ مشاركة']];
 defs.forEach(([action,label])=>{const b=document.createElement('button');b.type='button';b.dataset.action=action;b.textContent=label;b.addEventListener('click',()=>act(action,id,card));tools.appendChild(b);});
 card.appendChild(tools);refreshCard(card);
}
 function refreshCard(card){const s=state(getId(card));const set=(a,on)=>{const b=card.querySelector('[data-action="'+a+'"]');if(b){b.classList.toggle('is-on',!!on);if(a==='fav')b.textContent=on?'★ المفضلة':'☆ المفضلة';if(a==='done')b.textContent=on?'✓ مكتمل':'□ غير مكتمل';}};set('fav',s.favorite);set('done',s.completed);}
function act(action,id,card){const s=state(id);
 if(action==='fav'){s.favorite=!s.favorite;save();refreshCard(card);}
 if(action==='done'){s.completed=!s.completed;if(s.completed)s.last=Date.now();save();refreshCard(card);}
  if(action==='note'){const v=prompt('أدخل ملاحظة لهذا الكتاب:',s.note||'');if(v!==null){s.note=v;save();alert('تم حفظ الملاحظة.');}}
  if(action==='rate'){const v=prompt('أدخل تقييمًا من 1 إلى 5:',String(s.rating||''));if(v!==null){const n=Number(v);if(Number.isInteger(n)&&n>=1&&n<=5){s.rating=n;save();alert('تم حفظ التقييم.');}else alert('أدخل رقمًا من 1 إلى 5.');}}
  if(action==='collection'){const v=prompt('اسم القائمة الشخصية:',s.collection||'قائمتي');if(v!==null){s.collection=v.trim();if(v.trim()&&!data.collections.includes(v.trim()))data.collections.push(v.trim());save();syncCollectionOptions();$('libFilter').value='collection:'+encodeURIComponent(v.trim());apply();renderPersonal('collection:'+encodeURIComponent(v.trim()));}}
  if(action==='share'){const url=new URL(bookLink(card)||location.href,location.href).href;if(navigator.share)navigator.share({title:title(card)+' | ZULFIKAR MEDIA',url}).catch(()=>{});else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>alert('تم نسخ رابط الكتاب.')).catch(()=>prompt('انسخ الرابط:',url));else prompt('انسخ الرابط:',url);}
}
cards.forEach(card=>{
 addTools(card);
 const read=card.querySelector('.book-read-btn');
 if(read)read.addEventListener('click',()=>{const s=state(getId(card));s.last=Date.now();s.visits=(s.visits||0)+1;s.progress=0;save();});
 // Tapping the book card itself opens the book; inner links and controls keep their own actions.
 card.style.cursor='pointer';
 card.setAttribute('tabindex','0');
 card.setAttribute('role','link');
 card.setAttribute('aria-label','فتح الكتاب: '+title(card));
 const openBook=()=>{
   const direct=card.querySelector('.book-read-btn');
   if(direct){const s=state(getId(card));s.last=Date.now();s.visits=(s.visits||0)+1;s.progress=0;save();location.href=direct.href;return;}
   const source=card.querySelector('.links a[href]');
   if(source)window.open(source.href,'_blank','noopener');
 };
 card.addEventListener('click',e=>{if(e.target.closest('a,button,input,select,textarea,summary'))return;openBook();});
 card.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===card){e.preventDefault();openBook();}});
});
const categorySelect=$('libCategory');
groups.forEach(g=>{const o=document.createElement('option');o.value=g.dataset.group;o.textContent=groupNames[g.dataset.group]||g.dataset.group;categorySelect.appendChild(o);});
function visibleCards(){return cards.filter(c=>!c.hidden);}
function apply(){
 const q=$('bookSearch').value.trim().toLowerCase(),cat=categorySelect.value,filter=$('libFilter').value,sort=$('libSort').value;
 let found=0;
 cards.forEach(c=>{const s=state(getId(c)),txt=c.innerText.toLowerCase(),okQ=!q||txt.includes(q),okC=!cat||category(c)===cat;
 let okF=true;if(filter==='saved')okF=s.favorite;if(filter==='completed')okF=s.completed;if(filter==='reading')okF=!!s.visits&&!s.completed;if(filter==='recent')okF=!!s.last;if(filter.startsWith('collection:'))okF=s.collection===decodeURIComponent(filter.slice(11));
 c.hidden=!(okQ&&okC&&okF);if(!c.hidden)found++;
 });
 groups.forEach(g=>{const has=[...g.querySelectorAll('.book-card')].some(c=>!c.hidden);g.hidden=!has;if((q||cat||filter!=='all')&&has)g.open=true;});
 if(sort!=='default'){groups.forEach(g=>{const grids=[...g.querySelectorAll('.grid')];grids.forEach(grid=>{const items=[...grid.querySelectorAll('.book-card')];items.sort((a,b)=>{const A=state(getId(a)),B=state(getId(b));if(sort==='az')return title(a).localeCompare(title(b),'ar');if(sort==='recent')return B.last-A.last;if(sort==='rating')return B.rating-A.rating;return 0;});items.forEach(c=>grid.appendChild(c));});});}
  const st=$('status');if(st)st.textContent=(q||cat||filter!=='all')?'الكتب المطابقة: '+found:'';
}
$('bookSearch').addEventListener('input',apply);categorySelect.addEventListener('change',apply);$('libFilter').addEventListener('change',()=>{apply();renderPersonal($('libFilter').value);});$('libSort').addEventListener('change',apply);
function renderPersonal(mode){const panel=$('libPersonal'),grid=$('libPersonalGrid'),heading=$('libPersonalTitle');if(!panel||!grid)return;panel.hidden=false;grid.innerHTML='';
 let matches=cards.filter(c=>{const s=state(getId(c));if(mode==='saved')return s.favorite;if(mode==='completed')return s.completed;if(mode==='reading')return s.visits&&!s.completed;if(mode==='recent')return s.last>0;if(mode==='collections')return !!s.collection;if(mode.startsWith('collection:'))return s.collection===decodeURIComponent(mode.slice(11));return s.favorite||s.completed||s.note||s.visits;});
  heading.textContent=({saved:'المفضلة والمحفوظة',completed:'الكتب المكتملة',reading:'قيد القراءة',recent:'سجل القراءة الأخير',collections:'القوائم الشخصية'})[mode]||(mode.startsWith('collection:')?'القائمة الشخصية: '+decodeURIComponent(mode.slice(11)):'المكتبة الشخصية');
  if(!matches.length){grid.innerHTML='<p class="library-empty">لا توجد كتب في هذه القائمة.</p>';return;}
 matches.sort((a,b)=>state(getId(b)).last-state(getId(a)).last);
  matches.forEach(c=>{const s=state(getId(c)),item=document.createElement('article');item.className='library-personal-item';const strong=document.createElement('strong');strong.textContent=title(c);const small=document.createElement('p');small.textContent=(s.completed?'✓ مكتمل · ':'')+(s.rating?'★ '+s.rating+'/5 · ':'')+(s.collection?s.collection+' · ':'')+(s.note?'توجد ملاحظة':'');const open=document.createElement('button');open.textContent='فتح';open.onclick=()=>{const l=bookLink(c);if(l)location.href=l;else c.scrollIntoView({behavior:'smooth'});};item.append(strong,small,open);grid.appendChild(item);});
}
$('libFilter').addEventListener('change',()=>{const v=$('libFilter').value;if(v!=='all')renderPersonal(v);else $('libPersonal').hidden=true;});
 $('libResume').addEventListener('click',()=>{const recent=cards.filter(c=>state(getId(c)).last).sort((a,b)=>state(getId(b)).last-state(getId(a)).last)[0];if(recent){const l=bookLink(recent);if(l)location.href=l;else recent.scrollIntoView({behavior:'smooth'});}else alert('لا يوجد سجل قراءة حتى الآن.');});
$('libExport').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='zulfikar-library-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$('libImport').addEventListener('click',()=>$('libImportFile').click());
 $('libImportFile').addEventListener('change',async e=>{const file=e.target.files&&e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!imported||!imported.items||typeof imported.items!=='object')throw new Error('invalid');if(!confirm('ستستبدل النسخة الاحتياطية المحددة السجل الشخصي الحالي. هل تريد المتابعة؟'))return;data={items:imported.items,collections:Array.isArray(imported.collections)?imported.collections:[]};save();cards.forEach(refreshCard);apply();alert('تمت استعادة النسخة الاحتياطية.');}catch(err){alert('هذا ليس ملف نسخة احتياطية صالحًا من ZULFIKAR MEDIA.');}finally{e.target.value='';}});
 $('libStorage').addEventListener('click',()=>{const bytes=new Blob([JSON.stringify(data)]).size;const kb=(bytes/1024).toFixed(1);if(confirm('حجم السجل الشخصي: '+kb+' KB\nهل تريد مسح قائمتك الشخصية؟ نزّل نسخة احتياطية أولًا.')){localStorage.removeItem(KEY);data={items:{},collections:[]};cards.forEach(refreshCard);renderPersonal('all');apply();}});
const requested=new URLSearchParams(location.search).get('q');if(requested){$('bookSearch').value=requested;}
syncCollectionOptions();
apply();
})();
