(()=>{'use strict';
const KEY='moos_bookshelf_v1', $=id=>document.getElementById(id),L=window.MOLife,seed=window.MO_BOOK_SEED||[];
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https:\/\//i.test(String(u||''))?String(u):'';
const suggestions=['Why Am I Like This?','The Wedding People','Welcome to AuDHD',"How Y'all Doing?",'Finlay Donovan Is Killing It','Finding Me','Worthy','Black Girls Must Die Exhausted','Think Faster, Talk Smarter','10 Rules for the Perfect Murder','Black AF History','I Will Teach You to Be Rich'];
function load(){try{let v=JSON.parse(localStorage.getItem(KEY));return v&&typeof v==='object'?{overrides:v.overrides||{},extras:Array.isArray(v.extras)?v.extras:[],challenge:Array.isArray(v.challenge)?v.challenge:initialChallenge()}:initial();}catch(e){return initial();}}
function initialChallenge(){return suggestions.map(t=>seed.find(x=>norm(t)===norm(x.title))?.id).filter(Boolean)}
function initial(){return {overrides:{},extras:[],challenge:initialChallenge()}}
let db=load(),view='all',visible=40;
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){notice('Could not save. Browser storage might be full. Export a backup.');return false}}
const oldBooks=()=>{try{return (L?.load()?.library||[]).filter(x=>x.type==='book')}catch(e){return []}};
function books(){const legacy=oldBooks();let rows=[...seed,...db.extras].map(x=>{let v=db.overrides[x.id]||{};const old=legacy.find(y=>norm(y.title)===norm(x.title));return {...x,...(!('status' in v)&&old?{status:old.status,notes:old.notes||'',url:old.url||'',cover:old.cover||'',chapter:Number(old.chapter)||0,total:Number(old.total)||0}:{}),...v,status:v.status||old?.status||'queue'}});
const keys=new Set(rows.map(x=>norm(x.title)));for(const x of legacy)if(!keys.has(norm(x.title))){rows.push({id:'legacy-'+x.id,title:x.title,author:x.artist||'',genre:'Other',series:'',number:null,owned:true,status:x.status||'queue',chapter:Number(x.chapter)||0,total:Number(x.total)||0,notes:x.notes||'',url:x.url||'',cover:x.cover||''});keys.add(norm(x.title))}
return rows;}
function update(id,patch){const x=books().find(y=>y.id===id);if(!x)return;db.overrides[id]={...(db.overrides[id]||{}),...patch};if(save()){render();}}
function setActive(id){for(const x of books())if(x.status==='active'&&x.id!==id)db.overrides[x.id]={...(db.overrides[x.id]||{}),status:'paused'};update(id,{status:'active'});}
function notice(t){let e=$('books-message');e.textContent=t;e.hidden=false;clearTimeout(notice.t);notice.t=setTimeout(()=>e.hidden=true,5500);}
function cover(x){const letters=(x.title||'Book').split(/\s+/).filter(z=>z.length>2).slice(0,2).map(z=>z[0]).join('').toUpperCase()||'BK';return '<div class="books-cover" data-title="'+escape(x.title)+'" data-author="'+escape(x.author||'')+'">'+(safeUrl(x.cover)?'<img src="'+escape(safeUrl(x.cover))+'" loading="lazy" alt="'+escape(x.title)+' book cover">':escape(letters))+'</div>'}

const categoryNames={
 'Fiction':'Fiction & contemporary stories','Thriller':'Mystery & thrillers','Fantasy':'Fantasy & adventure',
 'Romance':'Romance','Memoir':'Memoirs & life stories','Growth':'Growth & self-discovery',
 'History':'History & culture','Career':'Career & leadership','Money':'Money & finances',
 'Parenting':'Parenting & family','Audio Drama':'Audio originals & drama','Other':'Other books'
};
const categoryOrder=['Fiction','Thriller','Fantasy','Romance','Memoir','Growth','History','Money','Career','Parenting','Audio Drama','Other'];
const MONTHS=[{id:'2026-12',name:'December 2026'},...Array.from({length:12},(_,i)=>({id:'2027-'+String(i+1).padStart(2,'0'),name:['January','February','March','April','May','June','July','August','September','October','November','December'][i]+' 2027'}))];
const nowDate=new Date();
let monthView=nowDate.getFullYear()===2026&&nowDate.getMonth()===11?'2026-12':nowDate.getFullYear()===2027?'2027-'+String(nowDate.getMonth()+1).padStart(2,'0'):'2026-12';
const DECEMBER_BOOK='moos_bookshelf_december_2026_v1';
function decemberBookId(){try{return localStorage.getItem(DECEMBER_BOOK)||''}catch{return ''}}
function monthHero(){
 const section=$('books-month-hero'),isDecember=monthView==='2026-12',monthNumber=Number(monthView.slice(5,7));
 const all=books(),chosen=db.challenge.map(id=>all.find(x=>x.id===id));
 const decemberId=decemberBookId();
 const current=isDecember?(all.find(x=>x.id===decemberId)||all.find(x=>x.status==='active')||null):(chosen[monthNumber-1]||null);
 const monthLabel=MONTHS.find(x=>x.id===monthView)?.name||'December 2026';
 const controls='<label class="books-month-view-label" for="books-month-select">Featured month</label><select id="books-month-select" aria-label="Featured book month">'+MONTHS.map(m=>'<option value="'+m.id+'" '+(m.id===monthView?'selected':'')+'>'+m.name+'</option>').join('')+'</select>';
 const choices=isDecember?'<label class="books-month-view-label" for="books-december-choice">Choose your December book</label><select id="books-december-choice" aria-label="December 2026 book"><option value="">Choose a book</option>'+all.filter(x=>x.owned).sort((a,b)=>a.title.localeCompare(b.title)).map(x=>'<option value="'+escape(x.id)+'" '+(decemberId===x.id?'selected':'')+'>'+escape(x.title)+'</option>').join('')+'</select>':'';
 section.innerHTML='<div class="books-month-head"><div><span class="books-eyebrow">'+monthLabel.toUpperCase()+'</span><h2>Book of the Month<span>.</span></h2></div><span class="books-month-number">'+(isDecember?'DEC 2026':String(monthNumber).padStart(2,'0')+' / 12')+'</span></div>'+
 '<div class="books-month-controls">'+controls+choices+'</div>'+
 (current?'<div class="books-month-main">'+cover(current)+'<div class="books-month-info"><span class="books-month-category">'+escape(categoryNames[current.genre]||current.genre||'Your next read')+'</span><h3>'+escape(current.title)+'</h3><p>'+escape(current.author||'')+'</p>'+
 '<p class="books-month-status">'+(current.status==='completed'?'✓ Finished':current.status==='active'?'Currently reading':'Not started')+'</p>'+
 '<div class="books-month-actions">'+(current.status==='completed'?'':current.status==='active'?'<button type="button" class="life-btn gold" data-action="chapter" data-id="'+escape(current.id)+'">✓ Finished a chapter</button>':'<button type="button" class="life-btn primary" data-action="start" data-id="'+escape(current.id)+'">Start this book</button>')+
 '<button type="button" class="life-btn" data-action="edit" data-id="'+escape(current.id)+'">Book details</button></div></div></div>':
 '<div class="books-month-placeholder"><div class="books-cover">✦</div><div><h3>Your December book</h3><p>Pick any owned book for December above. Your 12-book 2027 lineup stays as planned.</p></div></div>')+
 '<p class="books-month-foot">Your monthly book is a guide, not a deadline. Starting a new title pauses the previous active book.</p>';
 window.MOBookCovers?.enhance(section);
}
function categoryCard(x){
 return '<article class="books-shelf-book">'+cover(x)+'<div class="books-shelf-copy"><strong>'+escape(x.title)+'</strong><small>'+escape(x.author||'')+'</small>'+
 '<span class="books-shelf-tag">'+escape(x.status==='completed'?'✓ Finished':x.status==='active'?'Reading':x.owned?'In your collection':'To get')+'</span></div>'+
 '<div class="books-shelf-actions">'+
 (x.status==='completed'?'':x.status==='active'?'<button type="button" data-action="chapter" data-id="'+escape(x.id)+'">+ Chapter</button>':'<button type="button" data-action="start" data-id="'+escape(x.id)+'">Start</button>')+
 '<button type="button" data-action="edit" data-id="'+escape(x.id)+'">Details</button>'+
 (x.status!=='completed'?'<button type="button" data-action="read" data-id="'+escape(x.id)+'">Already read ✓</button>':'')+
 '</div></article>';
}
function groupedBooks(arr){
 const unique=[...new Set(arr.map(x=>x.genre||'Other'))];
 const categories=categoryOrder.filter(k=>unique.includes(k)).concat(unique.filter(k=>!categoryOrder.includes(k)));
 return categories.map(k=>{
  const list=arr.filter(x=>(x.genre||'Other')===k).sort((a,b)=>a.title.localeCompare(b.title));
  return '<section class="books-shelf-category"><div class="books-shelf-heading"><h3>'+escape(categoryNames[k]||k)+'</h3><span>'+list.length+' '+(list.length===1?'book':'books')+'</span></div>'+
  '<div class="books-shelf-track" aria-label="'+escape(categoryNames[k]||k)+'">'+list.map(categoryCard).join('')+'</div></section>';
 }).join('');
}
function stats(){let a=books(),owned=a.filter(x=>x.owned).length,finished=a.filter(x=>x.status==='completed').length,missing=a.filter(x=>!x.owned).length;let yearDone=a.filter(x=>db.challenge.includes(x.id)&&x.status==='completed'&&String(x.completedDate||'').startsWith('2027')).length;
$('book-goal-count').textContent=yearDone+' / 12 · 2027';
$('books-stats').innerHTML=[['In my collection',owned],['Finished',finished],['To get',missing]].map(x=>'<div class="books-stat"><b>'+x[1]+'</b><small>'+x[0]+'</small></div>').join('');
let current=a.find(x=>x.status==='active');
if(!current){$('book-active').innerHTML='<div class="books-now"><div class="books-cover">✦</div><div><h2>Ready for a new chapter?</h2><small>Pick one book from your shelf to start reading or listening.</small><div class="books-next"><button type="button" class="life-btn primary" data-jump="challenge">Explore my 2027 picks</button></div></div></div>';return}
let n=Math.max(0,Number(current.chapter)||0),total=Math.max(0,Number(current.total)||0),pct=total?Math.min(100,Math.round(n/total*100)):0;
$('book-active').innerHTML='<div class="books-now">'+cover(current)+'<div><span class="books-eyebrow">CURRENTLY READING</span><h2>'+escape(current.title)+'</h2><small>'+escape(current.author)+'</small><p class="books-hint">'+(total?'Chapter '+n+' of '+total+' · '+pct+'%':'Add your chapter count whenever you like')+'</p><div class="books-next"><button type="button" class="life-btn primary" data-action="chapter" data-id="'+escape(current.id)+'">✓ Finished chapter</button><button type="button" class="life-btn" data-action="edit" data-id="'+escape(current.id)+'">Notes / edit</button></div></div></div>'+(total?'<div class="books-progress"><span style="width:'+pct+'%"></span></div>':'');
}
function item(x){let tag=x.series?escape(x.series)+(x.number!=null?' · #'+x.number:''):escape(x.genre);const month=view==='challenge'?['January','February','March','April','May','June','July','August','September','October','November','December'][db.challenge.indexOf(x.id)] :'';
return '<article class="books-item">'+cover(x)+'<div class="books-info"><strong>'+escape(x.title)+'</strong><div class="books-meta">'+escape(x.author||'Author not yet added')+'</div><div class="books-chips"><span class="books-chip '+(x.owned?'':'missing')+'">'+(x.owned?'In collection':'To get')+'</span><span class="books-chip">'+escape(x.status==='active'?'Reading':x.status==='completed'?'Finished':x.status==='paused'?'Paused':'Not started')+'</span>'+(tag?'<span class="books-chip">'+tag+'</span>':'')+(db.challenge.includes(x.id)?'<span class="books-chip">2027 pick</span>':'')+'</div><div class="books-actions">'+(x.status!=='active'&&x.status!=='completed'?'<button class="books-action-main" data-action="start" data-id="'+escape(x.id)+'" type="button">Start</button>':'')+(x.status==='active'?'<button class="books-action-main" data-action="chapter" data-id="'+escape(x.id)+'" type="button">+ Chapter</button>':'')+'<button data-action="edit" data-id="'+escape(x.id)+'" type="button">Details</button>'+(x.status!=='completed'?'<button data-action="read" data-id="'+escape(x.id)+'" type="button">Already read ✓</button>':'')+(x.owned?'':'<button data-action="own" data-id="'+escape(x.id)+'" type="button">I got it</button>')+'</div></div></article>'}
function filtered(){let arr=books();if(view==='missing')arr=arr.filter(x=>!x.owned);if(view==='finished')arr=arr.filter(x=>x.status==='completed');if(view==='challenge')arr=arr.filter(x=>db.challenge.includes(x.id));const q=norm($('book-search').value),cat=$('book-genre').value,s=$('book-status-filter').value;if(q)arr=arr.filter(x=>norm([x.title,x.author,x.series,x.genre].join(' ')).includes(q));if(cat)arr=arr.filter(x=>x.genre===cat);if(s)arr=arr.filter(x=>x.status===s);return arr;}
function render(){stats();monthHero();document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.view===view)));let arr=filtered(),heads={all:['Browse by category','Your collection organized into shelves. Swipe sideways to browse each one.'],series:['Series & connected worlds','Reading order, what you own, and what is missing.'],missing:['Books to get','Optional additions to complete series you already started collecting.'],challenge:['2027 reading picks','A suggested twelve, not a fixed schedule. Swap titles any time.'],finished:['Finished books','Nothing is considered completed until you mark it finished.']};$('books-heading').textContent=heads[view][0];$('books-subtitle').textContent=heads[view][1];
if(view==='all'&&!$('book-search').value.trim()&&!$('book-genre').value&&!$('book-status-filter').value){$('books-result').innerHTML=groupedBooks(arr.filter(x=>x.owned));window.MOBookCovers?.enhance();return}
if(view==='series'){let groups={};for(let b of arr)if(b.series)(groups[b.series]??=[]).push(b);let output=Object.keys(groups).sort().map(name=>{let list=groups[name].sort((a,b)=>(a.number??100)-(b.number??100));let owned=list.filter(x=>x.owned).length;return '<details class="books-series"><summary>'+escape(name)+'<small>'+owned+' in collection · '+(list.length-owned)+' to get · tap for reading order</small></summary><div class="books-series-content">'+list.map(item).join('')+'</div></details>'}).join('');$('books-result').innerHTML=output||'<div class="books-empty">No series match these filters.</div>';window.MOBookCovers?.enhance();return}
if(view==='challenge')arr.sort((a,b)=>db.challenge.indexOf(a.id)-db.challenge.indexOf(b.id));else arr.sort((a,b)=>{if(a.status==='active'&&b.status!=='active')return -1;if(b.status==='active'&&a.status!=='active')return 1;return a.title.localeCompare(b.title)});
$('books-result').innerHTML=arr.length?arr.slice(0,visible).map(item).join('')+(arr.length>visible?'<div class="books-pagination"><button class="life-btn" id="more-books" type="button">Show more · '+(arr.length-visible)+' remaining</button></div>':'') :'<div class="books-empty">No matching books yet. Clear a filter or add a title.</div>';window.MOBookCovers?.enhance();
}
const genres=['Growth','Fiction','Fantasy','Thriller','Romance','Memoir','History','Career','Money','Parenting','Audio Drama','Other'];$('book-genre').innerHTML='<option value="">All categories</option>'+genres.map(x=>'<option>'+escape(x)+'</option>').join('');$('edit-genre').innerHTML=genres.map(x=>'<option>'+escape(x)+'</option>').join('');
function edit(id){const x=books().find(x=>x.id===id)||{id:'',title:'',author:'',genre:'Fiction',series:'',number:null,owned:true,status:'queue',chapter:0,total:0,notes:'',url:'',cover:''};$('edit-id').value=x.id;$('edit-title').value=x.title;$('edit-author').value=x.author||'';$('edit-genre').value=x.genre||'Other';$('edit-status').value=x.status||'queue';$('edit-series').value=x.series||'';$('edit-number').value=x.number??'';$('edit-owned').checked=!!x.owned;$('edit-challenge').checked=db.challenge.includes(id);$('edit-chapter').value=x.chapter||0;$('edit-total').value=x.total||0;$('edit-notes').value=x.notes||'';$('edit-url').value=x.url||'';$('edit-cover').value=x.cover||'';$('book-dialog-title').textContent=id?'Book details':'Add a book';$('book-dialog').showModal();}
function syncLegacy(x){if(!L||!x)return;try{const exists=oldBooks().find(y=>norm(y.title)===norm(x.title));let completed=x.status==='completed',previouslyRead=!!x.readBefore2027,data={...exists,title:x.title,type:'book',artist:x.author,status:x.status,progress:x.total?Math.min(100,Math.round((Number(x.chapter)||0)/x.total*100)):completed?100:0,notes:x.notes||'',url:x.url||'',cover:x.cover||'',completedDate:completed&&!previouslyRead?(x.completedDate||new Date().toISOString().slice(0,10)):''};let id=L.upsert('library',data);if(previouslyRead){L.change(db=>{db.experiences=db.experiences.filter(e=>!(e.source==='library'&&e.sourceId===id));});}else{L.syncLibrary({...data,id});}}catch(e){notice('Book saved here. Could not update Chapter 35 automatically.')}}
$('book-form').addEventListener('submit',e=>{e.preventDefault();const id=$('edit-id').value||'custom-'+Date.now(),old=books().find(x=>x.id===id),v={title:$('edit-title').value.trim(),author:$('edit-author').value.trim(),genre:$('edit-genre').value,series:$('edit-series').value.trim(),number:$('edit-number').value===''?null:Math.max(0,Number($('edit-number').value)||0),owned:$('edit-owned').checked,status:$('edit-status').value,chapter:Math.max(0,Number($('edit-chapter').value)||0),total:Math.max(0,Number($('edit-total').value)||0),notes:$('edit-notes').value.trim(),url:safeUrl($('edit-url').value.trim()),cover:safeUrl($('edit-cover').value.trim())};if(!v.title)return;if(v.total)v.chapter=Math.min(v.chapter,v.total);if(v.status==='completed'){v.completedDate=old?.readBefore2027?'':(old?.completedDate||new Date().toISOString().slice(0,10));v.readBefore2027=!!old?.readBefore2027;}else {v.completedDate='';v.readBefore2027=false;}if(!old)db.extras.push({id,...v});if(v.status==='active')for(const b of books())if(b.id!==id&&b.status==='active')db.overrides[b.id]={...(db.overrides[b.id]||{}),status:'paused'};db.overrides[id]={...(db.overrides[id]||{}),...v};db.challenge=db.challenge.filter(z=>z!==id);if($('edit-challenge').checked)db.challenge.push(id);if(save()){syncLegacy({...old,...v,id});$('book-dialog').close();render();notice('Saved '+v.title);}});
document.addEventListener('change',e=>{
 if(e.target.id==='books-month-select'){monthView=e.target.value;render();return}
 if(e.target.id==='books-december-choice'){
  try{if(e.target.value)localStorage.setItem(DECEMBER_BOOK,e.target.value);else localStorage.removeItem(DECEMBER_BOOK)}
  catch{return notice('Unable to save the December book on this device.')}
  render();return
 }
});
document.addEventListener('click',e=>{let tab=e.target.closest('[data-view]');if(tab){view=tab.dataset.view;visible=40;render();return}let jump=e.target.closest('[data-jump]');if(jump){view=jump.dataset.jump;render();return}let b=e.target.closest('[data-action]');if(!b)return;let id=b.dataset.id,x=books().find(z=>z.id===id);if(!x)return;if(b.dataset.action==='edit')edit(id);if(b.dataset.action==='start')setActive(id);if(b.dataset.action==='own')update(id,{owned:true});if(b.dataset.action==='read'){db.overrides[id]={...(db.overrides[id]||{}),status:'completed',completedDate:'',readBefore2027:true};if(save()){render();notice('Added to Finished: '+x.title+' · not counted toward 2027');}}if(b.dataset.action==='chapter'){let n=(Number(x.chapter)||0)+1;update(id,{chapter:x.total?Math.min(n,x.total):n});}});
$('books-result').addEventListener('click',e=>{if(e.target.id==='more-books'){visible+=40;render()}});$('book-close').onclick=()=>$('book-dialog').close();$('new-book').onclick=()=>edit('');$('book-search').oninput=()=>{visible=40;render()};$('book-genre').onchange=()=>{visible=40;render()};$('book-status-filter').onchange=()=>{visible=40;render()};
$('books-export').onclick=()=>{let blob=new Blob([JSON.stringify({kind:'MO OS bookshelf backup',version:1,data:db},null,2)],{type:'application/json'});let a=document.createElement('a'),u=URL.createObjectURL(blob);a.href=u;a.download='mo-os-bookshelf-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
$('books-import').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{let v=JSON.parse(await file.text());if(v.kind!=='MO OS bookshelf backup'||!v.data?.overrides||!Array.isArray(v.data.extras))throw Error();if(!confirm('Replace your saved Bookshelf progress with this backup?'))return;db={overrides:v.data.overrides,extras:v.data.extras,challenge:Array.isArray(v.data.challenge)?v.data.challenge:[]};save();render();notice('Backup imported.')}catch(err){notice('This is not a valid MO OS bookshelf backup.')}e.target.value=''};
render();
})();