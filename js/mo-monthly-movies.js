/* MO OS: month-by-month movie picks, December 2026 – December 2027.
   This is a lightweight featured movie, not a new watch history or 1-movie monthly limit. */
(()=>{
 'use strict';
 const L=window.MOLife,C=window.MO_CURATED;
 const KEY='moos_movie_months_v1';
 if(!L||!Array.isArray(C?.movies))return;
 const months=[{id:'2026-12',name:'December 2026'}];
 for(let m=1;m<=12;m++)months.push({id:'2027-'+String(m).padStart(2,'0'),name:new Date(2027,m-1,15).toLocaleString('en-US',{month:'long'})+' 2027'});
 const today=new Date(),actual=today.getFullYear()===2026&&today.getMonth()===11?'2026-12':today.getFullYear()===2027?'2027-'+String(today.getMonth()+1).padStart(2,'0'):'2026-12';
 const norm=s=>String(s||'').toLowerCase().replace(/[’']/g,'').trim();
 const esc=L.esc;
 let selected=actual;
 const load=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}};
 const persist=state=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}};
 function init(){
  const host=document.querySelector('#movie-panel .tail-film-section');
  if(!host||document.getElementById('mo-monthly-movies'))return;
  const section=document.createElement('section');section.className='mo-monthly-movie';
  section.id='mo-monthly-movies';
  const anchor=host.querySelector('.film-controls');
  if(anchor)anchor.before(section);else host.prepend(section);
  section.addEventListener('change',e=>{
   if(e.target.id==='mo-movie-month'){selected=e.target.value;render();return}
   if(e.target.id==='mo-movie-choice'){
    const value=e.target.value;
    const map=load();if(value)map[selected]=value;else delete map[selected];
    if(!persist(map))return;
    window.dispatchEvent(new Event('mo:monthly-change'));
    try{if(selected===actual){if(value)localStorage.setItem('moos_movie_pick_v1',value);else localStorage.removeItem('moos_movie_pick_v1')}}catch{}
    render();
   }
  });
  section.addEventListener('click',e=>{
   const btn=e.target.closest('[data-mo-movie-genre]');if(!btn)return;
   document.getElementById('film-genre').value=btn.dataset.moMovieGenre;
   document.getElementById('film-shelf-filter').value='all';
   document.getElementById('film-search').value='';
   document.getElementById('film-genre').dispatchEvent(new Event('change',{bubbles:true}));
   document.querySelector('#film-wall')?.scrollIntoView({block:'start',behavior:'smooth'});
  });
  render();
 }
 function render(){
  const section=document.getElementById('mo-monthly-movies');if(!section)return;
  const saved=load();const db=L.load();
  const all=db.library.filter(x=>x.type==='movie'&&x.fromCurated);
  const chosen=all.find(x=>x.id===saved[selected])||null;
  section.innerHTML='<div class="mo-monthly-head"><div><span class="mo-kicker">MOVIE OF THE MONTH</span><h3>A movie to look forward to.</h3><p>Pick a film for each month, starting December 2026. You can watch as many other movies as you want.</p></div></div>'+
  '<div class="mo-monthly-controls"><label>Month<select id="mo-movie-month">'+months.map(m=>'<option value="'+m.id+'" '+(m.id===selected?'selected':'')+'>'+m.name+'</option>').join('')+'</select></label>'+
  '<label>My movie pick<select id="mo-movie-choice"><option value="">Choose a film for this month</option>'+all.slice().sort((a,b)=>a.title.localeCompare(b.title)).map(x=>'<option value="'+esc(x.id)+'" '+(chosen?.id===x.id?'selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select></label></div>'+
  (chosen?'<div class="mo-monthly-picked"><div class="mo-monthly-poster" data-mo-media="movie" data-title="'+esc(chosen.title)+'" data-wiki="'+esc(chosen.wiki||'')+'" data-year="'+esc(chosen.year||'')+'">▶</div><div><span class="mo-kicker">'+esc(chosen.genre||'Film')+'</span><h4>'+esc(chosen.title)+'</h4><p>'+esc(chosen.year||'')+' · '+(chosen.status==='completed'?'Watched ✓':chosen.status==='seen'?'Seen before':'Ready when you are')+'</p></div></div>':
   '<p class="mo-monthly-empty">No film selected yet. Pick one from your 50-film collection, including Black Film.</p>')+
  '<button type="button" class="life-btn" data-mo-movie-genre="Black Film">Browse Black Films ('+all.filter(x=>x.genre==='Black Film').length+')</button>';
  window.MOMediaArt?.enhance(section);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
 window.addEventListener('mo:change',()=>{if(document.getElementById('mo-monthly-movies'))render()});
})();