/* MO OS | Today entertainment. Shared with My Library and Bookshelf.
   Does not create a second progress tracker; it reads the existing browser keys. */
(()=>{
'use strict';
const L=window.MOLife,C=window.MO_CURATED,B=window.MO_BOOK_SEED||[];
const app=document.getElementById('app');
if(!L||!app)return;
const $=id=>document.getElementById(id),esc=L.esc;
const MOVIE_KEY='moos_movie_pick_v1',SHELF_KEY='moos_bookshelf_v1';
const SHOWS=['Game of Thrones',"The Handmaid's Tale",'Matlock','Will Trent',"It's Always Sunny in Philadelphia",'Tracker','Paradise','The Big Bang Theory','Abbott Elementary','This Is Us','The Rookie','9-1-1'];
const weekdays=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').trim();
let ready=false;
function primeCatalog(){
 if(ready)return;
 ready=true;
 const db=L.load();
 const existingMovies=new Set(db.library.filter(x=>x.type==='movie').map(x=>norm(x.title)));
 const existingShows=new Set(db.library.filter(x=>x.type==='show').map(x=>norm(x.title)));
 const films=Array.isArray(C?.movies)?C.movies:[];
 const addMovies=db.settings?.curatedFiftyInstalled?[]:films.filter(x=>!existingMovies.has(norm(x.title)));
 const addShows=SHOWS.filter(x=>!existingShows.has(norm(x)));
 if(addMovies.length||addShows.length)L.change(s=>{
  for(const m of addMovies)s.library.push({
   id:L.uid(),type:'movie',title:m.title,year:m.year,genre:m.genre,wiki:m.wiki,
   status:'queue',fromCurated:true,newToMe:true,notes:'',rating:'',completedDate:''
  });
  for(const title of addShows)s.library.push({
   id:L.uid(),type:'show',title,status:'queue',season:1,episode:1,
   watchedEpisodes:0,totalEpisodes:0,newToMe:false
  });
  if(films.length)s.settings.curatedFiftyInstalled=true;
 });
 // Start with the seven shows already selected, without touching user-assigned days.
 if(!Object.values(L.load().tvRotation||{}).some(Boolean)){
  const seven=['Game of Thrones',"The Handmaid's Tale",'Matlock','Will Trent',"It's Always Sunny in Philadelphia",'Tracker','Paradise'];
  L.change(s=>{for(let d=0;d<seven.length;d++){const show=s.library.find(x=>x.type==='show'&&norm(x.title)===norm(seven[d]));if(show)s.tvRotation[String(d)]=show.id;}});
 }
}
function bookRows(){
 let state;try{state=JSON.parse(localStorage.getItem(SHELF_KEY)||'null')}catch{}
 const overrides=state?.overrides||{};
 const rows=[...B,...(Array.isArray(state?.extras)?state.extras:[])].map(b=>({...b,...(overrides[b.id]||{})}));
 return {rows,challenge:Array.isArray(state?.challenge)&&state.challenge.length?state.challenge:null};
}
function activeMonth(){
 const d=new Date(),year=d.getFullYear(),month=d.getMonth()+1;
 return year===2026&&month===12?'2026-12':year===2027?'2027-'+String(month).padStart(2,'0'):'2026-12';
}
function monthLabel(){
 const key=activeMonth(),year=key.slice(0,4),m=Number(key.slice(5,7));
 return new Date(Number(year),m-1,15).toLocaleString('en-US',{month:'long'})+' '+year;
}
function bookNow(){
 const {rows,challenge}=bookRows(),active=rows.find(x=>x.status==='active');
 const key=activeMonth();
 if(key!=='2026-12'&&active)return {book:active,active:true};
 if(key==='2026-12'){
  let chosen='';try{chosen=localStorage.getItem('moos_bookshelf_december_2026_v1')||''}catch{}
  const monthly=rows.find(x=>x.id===chosen)||null;
  return {book:monthly||active||null,active:monthly?.status==='active'||(!monthly&&!!active)};
 }
 const titles=['Why Am I Like This?','The Wedding People','Welcome to AuDHD',"How Y'all Doing?",'Finlay Donovan Is Killing It','Finding Me','Worthy','Black Girls Must Die Exhausted','Think Faster, Talk Smarter','10 Rules for the Perfect Murder','Black AF History','I Will Teach You to Be Rich'];
 const idx=Math.max(0,Number(key.slice(5,7))-1);
 const order=challenge||titles.map(t=>rows.find(x=>x.title===t)?.id).filter(Boolean);
 return {book:rows.find(x=>x.id===order[idx])||null,active:false};
}
function movieList(){
 return L.load().library.filter(x=>x.type==='movie'&&x.status==='queue'&&(x.newToMe||x.fromCurated));
}
function monthlyMovieId(){
 try{return JSON.parse(localStorage.getItem('moos_movie_months_v1')||'{}')?.[activeMonth()]||''}catch{return ''}
}
function selectedMovie(){
 if(activeMonth()==='2026-12'){const R=window.MORewatch;return R?.selected()||(R?.collection().length?R.pick():null)}
 const pool=movieList(),monthId=monthlyMovieId();let manual='';
 try{manual=localStorage.getItem(MOVIE_KEY)||''}catch{}
 return L.load().library.find(x=>x.type==='movie'&&x.id===monthId)||pool.find(x=>x.id===manual)||null;
}
function tvNow(){
 const db=L.load(),day=new Date().getDay(),assigned=db.library.find(x=>x.id===db.tvRotation?.[String(day)]&&x.type==='show');
 const queued=db.library.find(x=>x.type==='show'&&x.status!=='completed');
 return {day,assigned,preview:assigned||queued};
}
function cover(book){
 const initials=String(book.title||'Book').split(/\s+/).filter(x=>x.length>2).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'BK';
 const attrs='data-title="'+esc(book.title)+'" data-author="'+esc(book.author||'')+'"';
 const own=book.cover&&/^https:\/\//i.test(book.cover)?'<img src="'+esc(book.cover)+'" alt="'+esc(book.title)+' book cover" loading="lazy">':esc(initials);
 return '<div class="books-cover mo-home-cover" '+attrs+'>'+own+'</div>';
}
function filmHTML(){
 const m=selectedMovie();
 if(!m)return '<div class="mo-home-content"><h3>December rewatch movies</h3><p>Your movie choices come from films already saved as Watched or Safe. Open your original list on this device to add more.</p></div><div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/watching.html">My Safe Movies</a></div>';
 return '<div class="mo-home-content"><div class="mo-home-media-row"><div class="mo-home-poster" data-mo-media="movie" data-title="'+esc(m.title)+'" data-wiki="'+esc(m.wiki||'')+'" data-year="'+esc(m.year||'')+'">▶</div><div><h3>'+esc(m.title)+'</h3><p>'+esc(m.genre||'Movie')+(m.year?' · '+esc(m.year):'')+'</p></div></div></div>'+
 '<div class="mo-home-acts">'+(activeMonth()==='2026-12'?'<span class="mo-home-status">Familiar rewatch</span>':m.status==='completed'?'<span class="mo-home-status">✓ Watched this month</span>':'')+'<button type="button" class="mo-home-primary" data-home-action="pick-movie">'+(activeMonth()==='2026-12'?'🎲 Another rewatch':'Choose another')+'</button><a class="mo-home-link" href="./pages/library.html?tab=movies">Monthly movies</a></div>';
}
function bookHTML(){
 const {book,active}=bookNow();
 if(!book)return '<div class="mo-home-content"><h3>Choose your '+monthLabel()+' book</h3><p>One monthly book, one active read at a time.</p></div><div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/bookshelf.html">Choose a book</a></div>';
 return '<div class="mo-home-content"><div class="mo-home-art">'+cover(book)+'<div><h3>'+esc(book.title)+'</h3><p>'+(active?'Currently reading':'Book of the Month')+(book.author?' · '+esc(book.author):'')+'</p></div></div></div>'+
 '<div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/bookshelf.html">'+(active?'Continue book':'Choose this book')+'</a></div>';
}
function showHTML(){
 const {day,assigned,preview}=tvNow();
 if(!preview)return '<div class="mo-home-content"><h3>Set your TV rotation</h3><p>Give each weekday its own show. Keep it until you finish the series.</p></div><div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/library.html?tab=tv">Choose a show</a></div>';
 if(!assigned)return '<div class="mo-home-content"><h3>'+esc(preview.title)+'</h3><p>On your watchlist. Assign a show for '+weekdays[day]+' to use Next Episode here.</p></div>'+
 '<div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/library.html?tab=tv">Set today’s show</a></div>';
 if(assigned.status==='completed')return '<div class="mo-home-content"><h3>'+esc(assigned.title)+'</h3><p>Series marked finished. Choose the next one for '+weekdays[day]+'.</p></div><div class="mo-home-acts"><a class="mo-home-link mo-home-primary" href="./pages/library.html?tab=tv">Change show</a></div>';
 const season=Math.max(1,Number(assigned.season)||1),episode=Math.max(1,Number(assigned.episode)||1);
 return '<div class="mo-home-content"><div class="mo-home-media-row"><div class="mo-home-poster" data-mo-media="show" data-title="'+esc(assigned.title)+'">▣</div><div><h3>'+esc(assigned.title)+'</h3><p>Next: Season '+season+' · Episode '+episode+'</p></div></div></div>'+
 '<div class="mo-home-acts"><button type="button" class="mo-home-primary" data-home-action="next-episode" data-show="'+esc(assigned.id)+'">✓ Next episode</button><a class="mo-home-link" href="./pages/library.html?tab=tv">TV rotation</a></div>';
}
function decemberLineup(){
 if(activeMonth()!=='2026-12')return '';
 const db=L.load(),dayOrder=[1,2,3,4,5,6,0];
 const starter=window.MORewatch?.decemberShows||[];
 const items=dayOrder.map((day,index)=>{
  const x=db.library.find(x=>x.id===db.tvRotation?.[String(day)]&&x.type==='show');
  const label=weekdays[day];
  const title=x?.title||starter[index]?.title||'Choose a show';
  return '<a class="mo-december-show" href="./pages/library.html?tab=tv"><div class="mo-home-show-poster" data-mo-media="show" data-title="'+esc(title)+'">▣</div>'+
   '<span class="mo-december-day">'+label+(new Date().getDay()===day?' · Today':'')+'</span><strong>'+esc(title)+'</strong></a>';
 }).join('');
 return '<section class="mo-december-week"><div class="mo-home-head"><div><span class="mo-home-eyebrow">DECEMBER 2026 · ALL SEVEN SHOWS</span><h2>One show each weekday.</h2></div><a href="./pages/library.html?tab=tv">Manage TV ↗</a></div>'+
 '<div class="mo-december-show-rail">'+items+'</div></section>';
}
function mount(){
 if(!app.querySelector('#my-pages'))return; // Respect the intentionally minimal overwhelmed view.
 let section=$('mo-home-entertainment');
 if(!section){
  section=document.createElement('section');section.id='mo-home-entertainment';section.className='mo-home-entertainment';
  section.setAttribute('aria-labelledby','mo-home-media-title');
  const hero=app.querySelector('.hero');
  if(!hero)return;
  hero.after(section);
 }
 section.innerHTML=
 '<div class="mo-home-head"><div><span class="mo-home-eyebrow">'+monthLabel().toUpperCase()+' · MY LIBRARY</span><h2 id="mo-home-media-title">Picked for your downtime.</h2></div><a href="./pages/library.html">Open My Library ↗</a></div>'+
 '<div class="mo-home-media-grid">'+
 '<article class="mo-home-media tv"><span class="mo-home-art-symbol">▣</span><span class="mo-home-category">TV · '+weekdays[new Date().getDay()]+'</span>'+showHTML()+'</article>'+
 '<article class="mo-home-media book"><span class="mo-home-art-symbol">✦</span><span class="mo-home-category">Book of the Month</span>'+bookHTML()+'</article>'+
 '<article class="mo-home-media movie"><span class="mo-home-art-symbol">▶</span><span class="mo-home-category">'+(activeMonth()==='2026-12'?'December · Rewatch Roulette':'Movie of the Month')+'</span>'+filmHTML()+'</article>'+
 '</div>'+decemberLineup()+'<p class="mo-home-note">These use your My Library, original Watched collection and Bookshelf records. No completion is logged without your action.</p>';
 window.MOBookCovers?.enhance(section);window.MOMediaArt?.enhance(section);
}
function nextEpisode(id){
 const show=L.load().library.find(x=>x.id===id&&x.type==='show');
 if(!show||show.status==='completed')return;
 const season=Math.max(1,Number(show.season)||1),episode=Math.max(1,Number(show.episode)||1),max=Math.max(0,Number(show.seasonLength)||0);
 const rollover=max>0&&episode>=max;
 L.upsert('library',{...show,watchedEpisodes:(Number(show.watchedEpisodes)||0)+1,
  season:rollover?season+1:season,episode:rollover?1:episode+1
 });
 mount();
}
function pickAgain(){
 if(activeMonth()==='2026-12'){window.MORewatch?.pick();mount();return}
 const list=movieList();
 if(!list.length)return;
 const prior=selectedMovie()?.id;
 const candidates=list.filter(x=>x.id!==prior);
 const pool=candidates.length?candidates:list;
 const item=pool[Math.floor(Math.random()*pool.length)];
 try{localStorage.setItem(MOVIE_KEY,item.id);const choices=JSON.parse(localStorage.getItem('moos_movie_months_v1')||'{}');choices[activeMonth()]=item.id;localStorage.setItem('moos_movie_months_v1',JSON.stringify(choices))}catch{}
 mount();
}
app.addEventListener('click',event=>{
 const b=event.target.closest('[data-home-action]');
 if(!b)return;
 const action=b.dataset.homeAction;
 if(action==='next-episode')nextEpisode(b.dataset.show);
 if(action==='pick-movie')pickAgain();
});
window.MOHomeMedia={mount};
function readyMount(){primeCatalog();mount();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',readyMount,{once:true});
else readyMount();
window.addEventListener('mo:change',()=>{if($('mo-home-entertainment'))mount();});
window.addEventListener('pageshow',()=>mount());
})();