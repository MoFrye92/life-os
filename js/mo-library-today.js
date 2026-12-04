/* Today-first My Library: show, one active book, and a film pick. */
(()=>{'use strict';
const L=window.MOLife,$=id=>document.getElementById(id),seed=window.MO_BOOK_SEED||[];
if(!$('today-show')||!L)return;
const es=L.esc;
const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const old=document.querySelector('.tail-library-start');if(old)old.remove();
 document.querySelector('.tail-book-shelf')?.remove();
 const starterShows=['Game of Thrones',"The Handmaid's Tale",'Matlock','Will Trent',"It's Always Sunny in Philadelphia",'Tracker','Paradise','The Big Bang Theory','Abbott Elementary','This Is Us','The Rookie','9-1-1'];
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
function activeMonth(){
 const d=new Date(),year=d.getFullYear(),month=d.getMonth()+1;
 return year===2026&&month===12?'2026-12':year===2027?'2027-'+String(month).padStart(2,'0'):'2026-12';
}
function monthName(){
 const m=activeMonth();return new Date(Number(m.slice(0,4)),Number(m.slice(5,7))-1,15).toLocaleString('en-US',{month:'long'})+' '+m.slice(0,4);
}
function book(){
 try{
  const state=JSON.parse(localStorage.getItem('moos_bookshelf_v1')||'null');
  const all=[...seed,...(state?.extras||[])].map(x=>({...x,...(state?.overrides?.[x.id]||{})}));
  const active=all.find(x=>x.status==='active');
  const month=activeMonth(),idx=Number(month.slice(5,7))-1;
  let monthBook;
  if(month==='2026-12'){
   const id=localStorage.getItem('moos_bookshelf_december_2026_v1')||'';
   monthBook=all.find(x=>x.id===id)||null;
  }else{
   const titles=['Why Am I Like This?','The Wedding People','Welcome to AuDHD',"How Y'all Doing?",'Finlay Donovan Is Killing It','Finding Me','Worthy','Black Girls Must Die Exhausted','Think Faster, Talk Smarter','10 Rules for the Perfect Murder','Black AF History','I Will Teach You to Be Rich'];
   const picks=state?.challenge?.length?state.challenge:titles.map(t=>seed.find(x=>x.title===t)?.id).filter(Boolean);
   monthBook=all.find(x=>x.id===picks[idx])||null;
  }
  return {current:month==='2026-12'?(monthBook||active):(active||monthBook),active:month==='2026-12'?((monthBook||active)?.status==='active'):!!active,month:monthBook,monthName:monthName()};
 }catch{return {current:null,active:false,month:null,monthName:monthName()}}
}
function booksHtml(){
 const {current:x,active,monthName:label}=book();
 if(!x)return '<div class="mo-today-body"><span class="mo-kicker">'+label.toUpperCase()+' · BOOK OF THE MONTH</span><h3>Choose your monthly book</h3><p>Your Bookshelf has your owned titles organized by category.</p><a href="./bookshelf.html" class="life-btn primary">Choose a book ↗</a></div>';
 return '<div class="mo-today-body"><span class="mo-kicker">'+(active?'CURRENT BOOK':label.toUpperCase()+' · BOOK OF THE MONTH')+'</span>'+
 '<div class="mo-today-reading"><div class="books-cover" data-title="'+es(x.title)+'" data-author="'+es(x.author||'')+'">'+es((x.title||'BK').slice(0,2).toUpperCase())+'</div>'+
 '<div><h3>'+es(x.title)+'</h3><p>'+es(x.author||'')+(active?' · '+(Number(x.chapter)||0)+' chapters completed':' · Featured this month')+'</p><a href="./bookshelf.html" class="life-btn primary">'+(active?'Continue book':'See monthly book')+' ↗</a></div></div></div>';
}
function moviePool(){return L.load().library.filter(x=>x.type==='movie'&&x.status==='queue'&&(x.newToMe||x.fromCurated))}
function movieCard(){
 if(activeMonth()==='2026-12'){
  const R=window.MORewatch,pick=R?.selected()||(R?.collection().length?R.pick():null);
  if(!pick)return '<div class="mo-today-body"><span class="mo-kicker">DECEMBER 2026 · FAMILIAR MOVIES</span><h3>Your rewatch collection</h3><p>December movies draw only from titles you previously saved as watched or safe, not the new-to-me 50.</p><a class="life-btn primary" href="./watching.html">Open My Safe Movies ↗</a></div>';
  return '<div class="mo-today-body"><span class="mo-kicker">DECEMBER · REWATCH ROULETTE</span>'+
   '<div class="mo-mini-media"><div class="mo-mini-poster" data-mo-media="movie" data-title="'+es(pick.title)+'" data-wiki="'+es(pick.wiki||'')+'" data-year="'+es(pick.year||'')+'">▶</div>'+
   '<div><h3>'+es(pick.title)+'</h3><p>Random familiar movie · '+(R?.collection().length||1)+' saved choices</p></div></div>'+
   '<div class="mo-action-row"><button class="life-btn primary" data-mo-movie="pick" type="button">🎲 Pick another rewatch</button><a class="life-btn" href="./watching.html">My Safe Movies</a></div></div>';
 }
 const db=L.load();let monthId='';try{monthId=JSON.parse(localStorage.getItem('moos_movie_months_v1')||'{}')?.[activeMonth()]||''}catch{}
 const pick=db.library.find(x=>x.id===(monthId||chosenMovie)&&x.type==='movie');
 if(!pick)return '<div class="mo-today-body"><span class="mo-kicker">'+monthName().toUpperCase()+' · MOVIE OF THE MONTH</span><h3>Choose a movie</h3><p>Select from your 2027 collection, including Black Film.</p><a class="life-btn primary" href="./library.html?tab=movies">Browse movies ↗</a></div>';
 return '<div class="mo-today-body"><span class="mo-kicker">'+monthName().toUpperCase()+' · MOVIE OF THE MONTH</span><div class="mo-mini-media"><div class="mo-mini-poster" data-mo-media="movie" data-title="'+es(pick.title)+'" data-wiki="'+es(pick.wiki||'')+'" data-year="'+es(pick.year||'')+'">▶</div><div><h3>'+es(pick.title)+'</h3><p>'+es(pick.genre||'Film')+'</p></div></div><div class="mo-action-row">'+(pick.status==='queue'?'<button class="life-btn primary" data-mo-movie="watched" type="button">✓ Watched</button><button class="life-btn" data-mo-movie="seen" type="button">Seen before</button>':'<span class="mo-kicker">'+(pick.status==='completed'?'✓ Watched':'Already seen')+'</span>')+'<button class="life-btn" data-mo-movie="pick" type="button">Another film</button></div></div>';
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
function decemberWeek(){
 if(activeMonth()!=='2026-12')return '';
 const db=L.load(),days=[1,2,3,4,5,6,0],start=window.MORewatch?.decemberShows||[];
 const cards=days.map((d,i)=>{
  const show=db.library.find(x=>x.type==='show'&&x.id===db.tvRotation?.[String(d)])||
   db.library.find(x=>x.type==='show'&&x.title.toLowerCase()===String(start[i]?.title||'').toLowerCase());
  const title=show?.title||start[i]?.title||'Choose a show';
  return '<a class="mo-december-show" href="./library.html?tab=tv"><div class="mo-tv-poster" data-mo-media="show" data-title="'+es(title)+'"><span class="mo-tv-fallback">▣</span></div><span class="mo-december-day">'+names[d]+(d===new Date().getDay()?' · Today':'')+'</span><strong>'+es(title)+'</strong></a>';
 }).join('');
 return '<section class="mo-december-week"><div class="mo-panel-head"><div><span class="mo-kicker">DECEMBER 2026 · SEVEN SHOWS</span><h3>Your old-school TV week</h3><p>One show each day. Continue episodes until it’s finished.</p></div><a class="life-btn tiny" href="./library.html?tab=tv">Manage rotation ↗</a></div><div class="mo-december-show-rail">'+cards+'</div></section>';
}
function render(){const day=names[new Date().getDay()];
 dock.innerHTML='<div class="mo-today-heading"><span class="mo-kicker">MY LIBRARY · '+day.toUpperCase()+'</span><h2>Something good, already picked.</h2><p>Your show, your book, and a movie if you feel like it. No endless browsing.</p></div>'+
 '<div class="mo-today-feature"><div class="mo-today-card mo-today-show"><div class="mo-card-emblem">▣</div>'+showCard()+'</div>'+
 '<div class="mo-today-card mo-today-book"><div class="mo-card-emblem">✧</div>'+booksHtml()+'</div>'+
 '<div class="mo-today-card mo-today-film"><div class="mo-card-emblem">▶</div>'+movieCard()+'</div></div>'+decemberWeek();window.MOBookCovers?.enhance(dock);window.MOMediaArt?.enhance(dock);syncPage();
}
function changeMovie(action){
 if(activeMonth()==='2026-12'){if(action==='pick'){window.MORewatch?.pick();render()}return}

 let id=chosenMovie;try{id=JSON.parse(localStorage.getItem('moos_movie_months_v1')||'{}')?.[activeMonth()]||chosenMovie}catch{}
 const movie=L.load().library.find(x=>x.id===id);
 if(action==='pick'){let prev=chosenMovie;try{prev=JSON.parse(localStorage.getItem('moos_movie_months_v1')||'{}')?.[activeMonth()]||prev}catch{}
 const pool=moviePool().filter(x=>x.id!==prev),list=pool.length?pool:moviePool();
 if(!list.length){chosenMovie='';render();return}chosenMovie=list[Math.floor(Math.random()*list.length)].id;
 try{localStorage.setItem('moos_movie_pick_v1',chosenMovie)}catch(e){}render();return;}
 if(!movie)return;
 if(action==='watched'||action==='seen'){const status=action==='watched'?'completed':'seen';const changed={...movie,status,newToMe:status==='completed',completedDate:status==='completed'?L.date():''};L.upsert('library',changed);L.syncLibrary(changed);chosenMovie='';try{localStorage.removeItem('moos_movie_pick_v1')}catch(e){}render();}
}
dock.addEventListener('click',e=>{const nav=e.target.closest('[data-mo-nav]');if(nav){document.querySelector('[data-tab="'+nav.dataset.moNav+'"]')?.click();$('today-show')?.scrollIntoView({block:'center',behavior:'smooth'});return}
 const action=e.target.closest('[data-mo-movie]');if(action)changeMovie(action.dataset.moMovie);});
window.addEventListener('mo:change',()=>setTimeout(render,0));
window.addEventListener('mo:monthly-change',render);
window.addEventListener('mo:december-rewatch',render);
document.addEventListener('click',e=>{if(e.target.closest('[data-tab]'))queueMicrotask(syncPage)});
window.addEventListener('popstate',syncPage);
render();
})();