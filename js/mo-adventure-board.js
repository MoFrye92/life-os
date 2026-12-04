/* MO OS My Adventures: monthly, choose-first board. No automatic bookings. */
(()=>{'use strict';
const host=document.querySelector('.life-shell'),L=window.MOLife,data=window.MO_ADVENTURE_CHOICES;
if(!host||!L||!Array.isArray(data))return;
const esc=L.esc,openMonth=()=>new URLSearchParams(location.search).get('board')||'2026-12';
let month=data.some(x=>x.month===openMonth())?openMonth():'2026-12';
const lookup={};for(const m of data)for(const c of m.items)lookup[c.id]={...c,month:m.month};
const board=document.createElement('section');board.className='mo-adventure-board';
const anchor=host.querySelector('.life-hero')||host.querySelector('.life-actions');anchor?.after(board);
const key=(m,k)=>m+'-'+k;
const saved=c=>L.load().settings.plans?.[key(c.month,c.kind)]==='mo-board-'+c.id;
const record=c=>L.load().experiences.find(x=>x.id==='mo-board-'+c.id);
function render(){
 const period=data.find(x=>x.month===month),db=L.load();
 board.innerHTML='<div class="mo-december-test"><div><span class="mo-kicker">DECEMBER 2026 · TEST RUN</span><h2>Start with December.</h2><p>Pick one solo date and one weekend adventure as a practice run. These do not count toward your 2027 goals.</p></div><button type="button" class="life-btn gold" data-month="2026-12">December Test ↗</button></div>'+'<div class="mo-board-lead"><div><span class="mo-kicker">YOUR MONTHLY ADVENTURE BOARD</span><h2>Choose something worth doing.</h2><p>One solo date. One weekend adventure. Four real options each. Choose first, schedule when you feel ready.</p></div><span class="mo-board-count">04 × 02</span></div>'+
 '<div class="mo-board-tabs" role="tablist" aria-label="Adventure months">'+data.map(m=>'<button type="button" data-month="'+m.month+'" aria-selected="'+(m.month===month)+'">'+m.title+'</button>').join('')+'</div>'+
 (month==='2026-12'?'<p class="mo-board-note">Practice month. December experiences will not count toward 2027.</p>':'')+
 ['solo','weekend'].map(kind=>'<div class="mo-board-category"><div class="mo-panel-head"><h3>'+(kind==='solo'?'Your solo date':'Your weekend adventure')+'</h3><small>Choose one · 4 options</small></div><div class="mo-board-grid">'+period.items.filter(x=>x.kind===kind).map(card).join('')+'</div>'+selection(period.month,kind,db)+'</div>').join('');
 decoratePhotos();
}
function card(c){const choice=saved(c),savedRecord=record(c);
 return '<article class="mo-adventure-card'+(choice?' chosen':'')+'"><div class="mo-adventure-photo"'+(c.wiki?' data-wiki="'+esc(c.wiki)+'"':'')+'>'+
 '<span class="mo-adventure-letter">'+esc(c.letter)+'</span><span class="mo-adventure-place">'+esc(c.wiki?c.wiki:'LOCAL EXPERIENCE')+'</span></div>'+
 '<div class="mo-adventure-body"><h4>'+esc(c.name)+'</h4><p>'+esc(c.description)+'</p>'+
 '<div class="mo-adventure-facts"><span>◷ '+esc(c.time)+'</span><span>◆ '+esc(c.cost)+'</span><span>↗ '+esc(c.transport)+'</span></div>'+
 '<button type="button" class="life-btn '+(choice?'gold':'primary')+'" data-choose="'+esc(c.id)+'" '+(choice?'disabled':'')+'>'+(choice?'✓ Chosen':'Choose this adventure')+'</button></div></article>';}
function selection(month,kind,db){
 const id=db.settings.plans?.[key(month,kind)],c=Object.values(lookup).find(x=>'mo-board-'+x.id===id);
 if(!c)return '<div class="mo-board-selected empty">No '+(kind==='solo'?'solo date':'weekend adventure')+' selected yet. Pick whichever feels fun.</div>';
 const x=record(c)||{},status=x.status==='completed'?'Completed':x.status==='planned'&&x.date?'Scheduled':'Chosen';
 return '<div class="mo-board-selected"><div><span class="mo-kicker">'+status.toUpperCase()+'</span><h4>'+esc(c.name)+'</h4><small>'+(x.date?'Date: '+esc(x.date):'No date needed yet')+'</small></div>'+
 '<label>Adventure date <input type="date" data-date="'+esc(c.id)+'" value="'+esc(x.date||'')+'"></label>'+
 '<div class="mo-action-row"><button type="button" class="life-btn" data-schedule="'+esc(c.id)+'">Save date</button>'+(x.date?'<button type="button" class="life-btn" data-calendar="'+esc(c.id)+'">Calendar file ↗</button>':'')+'<button type="button" class="life-btn gold" data-complete="'+esc(c.id)+'" '+(x.status==='completed'?'disabled':'')+'>✓ Mark complete</button><button type="button" class="life-btn" data-clear="'+esc(c.id)+'">Change pick</button></div></div>';
}
function choose(c){
 const id='mo-board-'+c.id,old=record(c);
 const tags=[c.kind];if(c.kind==='weekend'&&!tags.includes('weekend'))tags.push('weekend');
 if(c.state!=='NJ'&&!tags.includes('state-trip'))tags.push('state-trip');
 L.upsert('experiences',{...old,id,kind:'adventure',type:c.kind,category:c.kind,tags,status:old?.status||'wishlist',date:old?.date||'',title:c.name,location:c.name+', '+(c.wiki||''),state:c.state,description:c.description,notes:c.description,cost:'',transport:c.transport,company:'solo',boardId:c.id});
 L.change(db=>{db.settings.plans??={};db.settings.plans[key(c.month,c.kind)]=id;});render();
}
function dateField(id){return board.querySelector('[data-date="'+CSS.escape(id)+'"]')?.value||''}
function schedule(c){const date=dateField(c.id);if(!date){message('Select a date first, or leave this adventure chosen for later.');return}
 const old=record(c);if(!old)return;L.upsert('experiences',{...old,date,status:'planned'});render();}
function complete(c){const old=record(c);if(!old)return;if(c.month>L.date().slice(0,7)&&!dateField(c.id)&&!old.date){message('This is a future-month adventure. Save a date when you go, then mark it complete.');return}let date=dateField(c.id)||old.date||L.date();
 if(date>L.date()){message('Completion dates cannot be in the future. Save it as scheduled instead.');return}
 L.upsert('experiences',{...old,status:'completed',date});render();}
function exportCalendar(c){const x=record(c);if(!x?.date)return;const date=x.date.replace(/-/g,'');const tomorrow=new Date(x.date+'T12:00:00');tomorrow.setDate(tomorrow.getDate()+1);
 const end=[tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,'0'),String(tomorrow.getDate()).padStart(2,'0')].join('');
 const sanitize=s=>String(s||'').replace(/[\n\r;]/g,' ').replace(/,/g,'\\,');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MO OS//Adventure//EN','BEGIN:VEVENT','UID:'+x.id+'@mo-os','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;VALUE=DATE:'+date,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+sanitize(x.title),'DESCRIPTION:'+sanitize(c.description),'END:VEVENT','END:VCALENDAR'];
 const blob=new Blob([lines.join('\r\n')],{type:'text/calendar'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mo-os-adventure.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function message(t){let a=document.getElementById('notice');if(a){a.textContent=t;a.hidden=false;}else window.alert(t)}
board.addEventListener('click',e=>{
 const m=e.target.closest('[data-month]');if(m){month=m.dataset.month;render();return}
 const chosen=e.target.closest('[data-choose]');if(chosen){choose(lookup[chosen.dataset.choose]);return}
 const scheduleBtn=e.target.closest('[data-schedule]');if(scheduleBtn){schedule(lookup[scheduleBtn.dataset.schedule]);return}
 const calendar=e.target.closest('[data-calendar]');if(calendar){exportCalendar(lookup[calendar.dataset.calendar]);return}
 const done=e.target.closest('[data-complete]');if(done){complete(lookup[done.dataset.complete]);return}
 const clear=e.target.closest('[data-clear]');if(clear){const c=lookup[clear.dataset.clear];L.change(db=>{delete db.settings.plans[key(c.month,c.kind)];});render();}
});
const photos=new Map();const canon=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
async function getPhoto(wiki){if(photos.has(wiki))return photos.get(wiki);
 const url='https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',prop:'pageimages',titles:wiki,pithumbsize:'700',pilicense:'any',format:'json',origin:'*'});
 try{const res=await fetch(url);if(!res.ok)return '';const json=await res.json();const p=Object.values(json.query?.pages||{})[0];const real=String(p?.title||'');
 // Only use exact, named destination articles, never image-search lookalikes.
 const ok=canon(real)===canon(wiki)||canon(real)===canon(wiki.replace(' (Philadelphia)',''));
 const image=ok&&p?.thumbnail?.source&&/^https:\/\/upload\.wikimedia\.org\//.test(p.thumbnail.source)?p.thumbnail.source:'';
 photos.set(wiki,image);return image;}catch{return ''}
}
function decoratePhotos(){const nodes=[...board.querySelectorAll('.mo-adventure-photo[data-wiki]')];const show=async el=>{const src=await getPhoto(el.dataset.wiki);if(!src||!el.isConnected)return;const img=document.createElement('img');img.src=src;img.alt='Photo of '+el.dataset.wiki;img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();el.prepend(img)};
 if('IntersectionObserver' in window){const ob=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){ob.unobserve(x.target);show(x.target)}}),{rootMargin:'180px'});nodes.forEach(n=>ob.observe(n));}else nodes.slice(0,5).forEach(show);
}
render();
window.addEventListener('mo:change',()=>{ /* Existing manual entries remain in the shared adventure bank. */ });
})();