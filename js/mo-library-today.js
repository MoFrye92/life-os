/* Today-first My Library: show, one active book, and a film pick. */
(()=>{'use strict';
const L=window.MOLife,$=id=>document.getElementById(id),seed=window.MO_BOOK_SEED||[];
if(!$('today-show')||!L)return;
const es=L.esc;
const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const old=document.querySelector('.tail-library-start');if(old)old.remove();
 document.querySelector('.tail-book-shelf')?.remove();
 const starterShows=['Game of Thrones',"The Handmaid's Tale",'Matlock','Will Trent',"It's Always Sunny in Philadelphia",'Tracker','Paradise','The Big Bang Theory','Abbott Elementary','This Is Us'];
 const present=new Set(L.load().library.filter(x=>x.type==='show').map(x=>x.title.toLowerCase()));
 if(starterShows.some(t=>!present.has(t.toLowerCase())))L.change(db=>{for(const title of starterShows){if(present.has(title.toLowerCase()))continue;db.library.push({id:L.uid(),type:'show',title,status:'queue',season:1,episode:1,watchedEpisodes:0,newToMe:false});present.add(title.toLowerCase());}});
 // Use seven named shows as a starting weekly lineup only when no days have been assigned.
 // Any user-configured weekday choices remain untouched.
 if(!Object.values(L.load().tvRotation||{}).some(Boolean)){
  const seven=['Game of Thrones',"The Handmaid's Tale",'Matlock','Will Trent',"It's Always Sunny in Philadelphia",'Tracker','Paradise'];
  L.change(db=>{for(let d=0;d<seven.length;d++){const show=db.library.find(x=>x.type==='show'&&x.title.toLowerCase()===seven[d].toLowerCase());if(show)db.tvRotation[String(d)]=show.id;}})
 }

const dock=document.createElement('section');dock.className='mo-today-library';
const tabs=document.querySelector('.life-tabs');tabs?.before(dock);
let chosenMovie='';try{chosenMovie=localStorage.getItem('moos_movie_pick_v1')||''}catch(e){}
function book(){
 try{
  const state=JSON.parse(localStorage.getItem('moos_bookshelf_v1')||'null');
  const all=[...seed,...(state?.extras||[])].map(x=>({...x,...(state?.overrides?.[x.id]||{})}));
  const active=all.find(x=>x.status==='active');
  const date=new Date(),monthIndex=date.getFullYear()<2027?0:date.getFullYear()>2027?11:date.getMonth();
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const monthly=['Why Am I Like This?','The Wedding People','Welcome to AuDHD',"How Y'all Doing?",'Finlay Donovan Is Killing It','Finding Me','Worthy','Black Girls Must Die Exhausted','Think Faster, Talk Smarter','10 Rules for the Perfect Murder','Black AF History','I Will Teach You to Be Rich'];
  const picks=state?.challenge?.length?state.challenge:monthly.map(t=>seed.find(x=>x.title===t)?.id).filter(Boolean);
  const month=all.find(x=>x.id===picks[monthIndex])||null;
  return {current:active||month,active:!!active,month,monthName:months[monthIndex]};
 }catch{return {current:null,active:false,month:null,monthName:'January'}}
}
function booksHtml(){
 const {current:x,active,monthName}=book();
 if(!x)return '<div class="mo-today-body"><span class="mo-kicker">YOUR READING YEAR</span><h3>Choose a book</h3><p>Explore your book categories and 2027 picks.</p><a href="./bookshelf.html" class="life-btn primary">Open Bookshelf ↗</a></div>';
 return '<div class="mo-today-body"><span class="mo-kicker">'+(active?'CURRENT BOOK':monthName.toUpperCase()+' · BOOK OF THE MONTH')+'</span>'+
 '<div class="mo-today-reading"><div class="books-cover" data-title="'+es(x.title)+'" data-author="'+es(x.author||'')+'">'+es((x.title||'BK').slice(0,2).toUpperCase())+'</div>'+
 '<div><h3>'+es(x.title)+'</h3><p>'+es(x.author||'')+(active?' · '+(Number(x.chapter)||0)+' chapters completed':' · Suggested 2027 pick')+'</p><a href="./bookshelf.html" class="life-btn primary">'+(active?'Continue book':'See book of the month')+' ↗</a></div></div></div>';
}
function moviePool(){return L.load().library.filter(x=>x.type==='movie'&&x.status==='queue'&&(x.newToMe||x.fromCurated))}
function movieCard(){
 const db=L.load(),pick=db.library.find(x=>x.id===chosenMovie&&x.type==='movie'&&x.status==='queue');
 if(!pick)return '<div class="mo-today-body"><span class="mo-kicker">MOVIE PICK</span><h3>Something new tonight?</h3><p>A movie from your unwatched collection, picked without scrolling.</p><button class="life-btn primary" type="button" data-mo-movie="pick">Pick a movie ↗</button></div>';
 return '<div class="mo-today-body"><span class="mo-kicker">YOUR MOVIE PICK</span><div class="mo-mini-media"><div class="mo-mini-poster" data-mo-media="movie" data-title="'+es(pick.title)+'" data-wiki="'+es(pick.wiki||'')+'" data-year="'+es(pick.year||'')+'">▶</div><div><h3>'+es(pick.title)+'</h3><p>'+es(pick.genre||'Film')+'</p></div></div><div class="mo-action-row"><button class="life-btn primary" data-mo-movie="watched" type="button">✓ Watched</button><button class="life-btn" data-mo-movie="seen" type="button">Seen before</button><button class="life-btn" data-mo-movie="pick" type="button">Reroll</button></div></div>';
}
function showCard(){
 const db=L.load(),day=new Date().getDay(),s=db.library.find(x=>x.id===db.tvRotation?.[String(day)]&&x.type==='show');
 if(!s)return '<div class="mo-today-body"><span class="mo-kicker">'+names[day].toUpperCase()+' · TV</span><h3>Make your lineup</h3><p>Assign one show to each day and keep it until the series is finished.</p><button type="button" data-mo-nav="tv" class="life-btn primary">Set today’s show ↗</button></div>';
 const done=s.status==='completed';
 return '<div class="mo-today-body"><span class="mo-kicker">'+names[day].toUpperCase()+' · TONIGHT’S SHOW</span><div class="mo-mini-media"><div class="mo-mini-poster" data-mo-media="show" data-title="'+es(s.title)+'">▣</div><div><h3>'+es(s.title)+'</h3><p>'+(done?'Finished this show. Choose the next series.':'Next: Season '+(Number(s.season)||1)+' · Episode '+(Number(s.episode)||1))+'</p></div></div>'+
 (done?'<button type="button" data-mo-nav="tv" class="life-btn primary">Change rotation ↗</button>':'<button class="life-btn primary" type="button" data-action="episode" data-id="'+es(s.id)+'">✓ Watched · Next Episode</button>')+'</div>';
}
function syncPage(){
 const tab=new URLSearchParams(location.search).get('tab')||'today';
 dock.hidden=tab!=='today';
 const read=document.getElementById('mo-read-pick');
 if(read){
  const {month,monthName}=book();
  read.innerHTML=month?'<div class="mo-reading-preview"><div class="books-cover" data-title="'+es(month.title)+'" data-author="'+es(month.author||'')+'">'+es(month.title.slice(0,2))+'</div><div><span class="mo-kicker">'+monthName.toUpperCase()+' 2027 · BOOK OF THE MONTH</span><h3>'+es(month.title)+'</h3><p>'+es(month.author||'')+'</p><a class="life-btn primary" href="./bookshelf.html">Browse books by category ↗</a></div></div>':'';
  window.MOBookCovers?.enhance(read);
 }
}
function render(){const day=names[new Date().getDay()];
 dock.innerHTML='<div class="mo-today-heading"><span class="mo-kicker">MY LIBRARY · '+day.toUpperCase()+'</span><h2>Something good, already picked.</h2><p>Your show, your book, and a movie if you feel like it. No endless browsing.</p></div>'+
 '<div class="mo-today-feature"><div class="mo-today-card mo-today-show"><div class="mo-card-emblem">▣</div>'+showCard()+'</div>'+
 '<div class="mo-today-card mo-today-book"><div class="mo-card-emblem">✧</div>'+booksHtml()+'</div>'+
 '<div class="mo-today-card mo-today-film"><div class="mo-card-emblem">▶</div>'+movieCard()+'</div></div>';window.MOBookCovers?.enhance(dock);window.MOMediaArt?.enhance(dock);syncPage();
}
function changeMovie(action){
 const movie=L.load().library.find(x=>x.id===chosenMovie);
 if(action==='pick'){const pool=moviePool().filter(x=>x.id!==chosenMovie),list=pool.length?pool:moviePool();
 if(!list.length){chosenMovie='';render();return}chosenMovie=list[Math.floor(Math.random()*list.length)].id;
 try{localStorage.setItem('moos_movie_pick_v1',chosenMovie)}catch(e){}render();return;}
 if(!movie)return;
 if(action==='watched'||action==='seen'){const status=action==='watched'?'completed':'seen';const changed={...movie,status,newToMe:status==='completed',completedDate:status==='completed'?L.date():''};L.upsert('library',changed);L.syncLibrary(changed);chosenMovie='';try{localStorage.removeItem('moos_movie_pick_v1')}catch(e){}render();}
}
dock.addEventListener('click',e=>{const nav=e.target.closest('[data-mo-nav]');if(nav){document.querySelector('[data-tab="'+nav.dataset.moNav+'"]')?.click();$('today-show')?.scrollIntoView({block:'center',behavior:'smooth'});return}
 const action=e.target.closest('[data-mo-movie]');if(action)changeMovie(action.dataset.moMovie);});
window.addEventListener('mo:change',()=>setTimeout(render,0));
document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))queueMicrotask(syncPage)});
window.addEventListener('popstate',syncPage);
render();
})();