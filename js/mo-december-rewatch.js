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
  {title:'Game of Thrones',rewatch:true},
  {title:"The Handmaid's Tale",rewatch:true},
  {title:'Matlock',rewatch:true},
  {title:'Will Trent',rewatch:false},
  {title:"It's Always Sunny in Philadelphia",rewatch:false},
  {title:'Tracker',rewatch:false},
  {title:'Paradise',rewatch:false}
 ];
 const days=[1,2,3,4,5,6,0]; // Monday through Sunday as in the saved choices file
 function ensureShows(){
  const L=window.MOLife;if(!L)return;
  const db=L.load(),rotation=db.tvRotation||{},entries=Object.entries(rotation);
  const existing=db.library.filter(x=>x.type==='show');
  const found=new Set(existing.map(x=>normalize(x.title)));
  const missing=decemberShows.filter(x=>!found.has(normalize(x.title)));
  const isOldAuto=!localStorage.getItem('moos_december_tv_order_checked_v1')&&entries.length===7&&
   decemberShows.every((show,i)=>{
    const assigned=existing.find(x=>x.id===rotation[String(i)]);
    return assigned&&normalize(assigned.title)===normalize(show.title);
   });
  const empty=!entries.some(([,id])=>!!id);
  if(missing.length||empty||isOldAuto){
   L.change(state=>{
    for(const show of missing){
     state.library.push({id:L.uid(),title:show.title,type:'show',status:'queue',season:1,episode:1,
      watchedEpisodes:0,newToMe:!show.rewatch,rewatch:show.rewatch});
    }
    if(empty||isOldAuto){
     for(let i=0;i<decemberShows.length;i++){
      const show=state.library.find(x=>x.type==='show'&&normalize(x.title)===normalize(decemberShows[i].title));
      if(show)state.tvRotation[String(days[i])]=show.id;
     }
    }
   });
  }
  try{localStorage.setItem('moos_december_tv_order_checked_v1','done')}catch{}
 }
 ensureShows();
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