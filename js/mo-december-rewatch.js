/* MO OS | December 2026 Rewatch
   Read the EXISTING watched/safe-movie history; never invent or overwrite it.
   December picks DO NOT come from the 2027 new-to-me discovery catalog. */
(()=>{'use strict';
 const HISTORY='mo-os-watching-v1';
 const STORE='moos_december_rewatch_v1';
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const normalize=s=>String(s||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function json(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
 function oldCatalog(){return typeof watchCatalog==='undefined'?[]:watchCatalog}
 function collection(){
  const saved=json(HISTORY)||{},catalog=[...oldCatalog(),...(Array.isArray(saved.custom)?saved.custom:[])];
  const byId=new Map(catalog.filter(x=>x.type==='movie').map(x=>[x.id,x]));
  const found=new Map();
  const push=(x,why)=>{
   if(!x?.title)return;
   const k=normalize(x.title);
   if(!k)return;
   const old=found.get(k)||{};
   const selected={...old,title:x.title,year:x.year||old.year||'',wiki:x.wiki||old.wiki||'',id:x.id||old.id||'',
     from:old.from||why,readableSource:old.readableSource||why};
   found.set(k,selected);
  };
  // Saved Watched is authoritative; Safe Movies was intentionally a comfort/rewatch shelf.
  for(const id of Array.isArray(saved.watched)?saved.watched:[]){
   const item=byId.get(id);if(item)push(item,'Watched in What We Watching?');
  }
  for(const id of Array.isArray(saved.safeMovies)?saved.safeMovies:[]){
   const item=byId.get(id);if(item)push(item,'Safe rewatch movie');
  }
  // The newer Library has separate user-specific already-seen/completed states.
  const L=window.MOLife;
  for(const item of L?.load()?.library||[]){
   if(item.type!=='movie')continue;
   if(item.status!=='completed'&&item.status!=='seen')continue;
   const canonical=window.MO_CURATED?.movies?.find(x=>normalize(x.title)===normalize(item.title));
   push({...canonical,...item,wiki:item.wiki||canonical?.wiki||''},item.status==='seen'?'Seen before':'Previously watched');
  }
  return [...found.values()].sort((a,b)=>a.title.localeCompare(b.title));
 }
 function selected(){
  const rows=collection(),saved=json(STORE);
  const key=normalize(typeof saved==='string'?saved:saved?.title);
  return rows.find(x=>normalize(x.title)===key)||null;
 }
 function pick(){
  const rows=collection();if(!rows.length)return null;
  const prior=selected();
  const choices=rows.filter(x=>normalize(x.title)!==normalize(prior?.title));
  const pool=choices.length?choices:rows;
  const next=pool[Math.floor(Math.random()*pool.length)];
  try{localStorage.setItem(STORE,JSON.stringify({title:next.title,at:new Date().toISOString()}))}catch{}
  window.dispatchEvent(new CustomEvent('mo:december-rewatch'));
  return next;
 }
 function detail(){
  const selectedMovie=selected(),rows=collection();
  return {selected:selectedMovie,count:rows.length,rows};
 }
 const decemberShows=[
  {title:'The Good Doctor',rewatch:false},
  {title:'The Blacklist',rewatch:false},
  {title:'Law & Order: Special Victims Unit',rewatch:false},
  {title:'How to Get Away with Murder',rewatch:false},
  {title:'Scandal',rewatch:false},
  {title:'The Hunting Wives',rewatch:false},
  {title:'The Residence',rewatch:false}
 ];
 // User-confirmed December lineup, Monday through Sunday, carrying into January.
 // Only the one-time first installation changes weekday assignments; all future edits are respected.
 const days=[1,2,3,4,5,6,0];
 function ensureShows(){
  const L=window.MOLife;if(!L)return;
  const MIGRATION='moos_confirmed_december_tv_2026_v1';
  const normalizeTitle=s=>normalize(s).replace(/and/g,'');
  const db=L.load(),saved=db.library.filter(x=>x.type==='show');
  const missing=decemberShows.filter(x=>!saved.some(y=>normalize(y.title)===normalize(x.title)));
  let installed=false;
  try{installed=localStorage.getItem(MIGRATION)==='done'}catch{}
  if(missing.length||!installed){
   L.change(state=>{
    for(const entry of missing){
     if(state.library.some(x=>x.type==='show'&&normalize(x.title)===normalize(entry.title)))continue;
     state.library.push({id:L.uid(),title:entry.title,type:'show',status:'queue',season:1,episode:1,watchedEpisodes:0,newToMe:false});
    }
    if(!installed){
     for(let i=0;i<decemberShows.length;i++){
      const target=state.library.find(x=>x.type==='show'&&normalize(x.title)===normalize(decemberShows[i].title));
      if(target)state.tvRotation[String(days[i])]=target.id;
     }
    }
   });
   if(!installed){try{localStorage.setItem(MIGRATION,'done')}catch{}}
  }
 }
 ensureShows();
 function correctSundayShow(){
  // Fix the earlier MO OS typo for existing devices without altering other weekdays or episode progress.
  const L=window.MOLife;if(!L)return;
  const FLAG='moos_residence_sunday_correction_2026_v1';
  try{if(localStorage.getItem(FLAG)==='done')return}catch{}
  const db=L.load(),oldId=db.tvRotation?.['0'];
  const previous=db.library.find(x=>x.id===oldId&&x.type==='show');
  const shouldCorrect=!oldId||normalize(previous?.title)==='the resident';
  if(shouldCorrect){
   L.change(state=>{
    let next=state.library.find(x=>x.type==='show'&&normalize(x.title)==='the residence');
    if(!next){next={id:L.uid(),type:'show',title:'The Residence',status:'queue',season:1,episode:1,watchedEpisodes:0,newToMe:false};state.library.push(next)}
    state.tvRotation['0']=next.id;
   });
  }
  try{localStorage.setItem(FLAG,'done')}catch{}
 }
 correctSundayShow();
 function importExplicitWatched(){
  const L=window.MOLife;if(!L)return;
  const flag='moos_original_watched_import_v2';
  const imported=new Set(Array.isArray(json(flag))?json(flag):[]);
  const raw=json(HISTORY)||{},source=new Map(oldCatalog().filter(x=>x.type==='movie').map(x=>[x.id,x]));
  for(const custom of Array.isArray(raw.custom)?raw.custom:[])if(custom.type==='movie')source.set(custom.id,custom);
  const fresh=(Array.isArray(raw.watched)?raw.watched:[])
   .filter(id=>!imported.has(id)&&source.has(id)).map(id=>({id,m:source.get(id)}));
  if(!fresh.length)return;
  L.change(db=>{
   for(const {m} of fresh){
    const entry=db.library.find(x=>x.type==='movie'&&normalize(x.title)===normalize(m.title));
    if(entry){
     if(entry.status==='queue'||entry.status==='wishlist'){
      entry.status='seen';entry.newToMe=false;entry.completedDate='';
     }
     if(!entry.wiki&&m.wiki)entry.wiki=m.wiki;
    }else{
     db.library.push({id:L.uid(),type:'movie',title:m.title,status:'seen',newToMe:false,
      genre:(m.tags||[]).includes('Black Stories')?'Black Film':'Previously Watched',year:m.year||'',wiki:m.wiki||'',
      completedDate:'',notes:'Recovered from my earlier What We Watching? watched list'});
    }
   }
  });
  for(const {id} of fresh)imported.add(id);
  try{localStorage.setItem(flag,JSON.stringify([...imported]))}catch{}
 }
 importExplicitWatched();

 window.MORewatch={collection,selected,pick,detail,escape:esc,decemberShows,ensureShows};
})();