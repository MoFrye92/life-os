/* MO OS 2026 December entertainment sandbox.
 * Only active Dec 1-31, 2026. Uses isolated device storage.
 * Never writes to 2027 Chapter 35, movie records, or TV rotation.
 */
(function(){
'use strict';
const KEY='moos_december_test_2026';
const SHOWS=[
 {title:'The Good Doctor',counts:[18,18,20,20,18,22,10],summary:'Shaun Murphy and the hospital team. Medical-drama comfort.',search:'The Good Doctor'},
 {title:'The Blacklist',counts:[22,22,23,22,22,22,19,22,22,22],summary:'Raymond Reddington, mysteries, and a long-running criminal network.',search:'The Blacklist'},
 {title:'Law & Order: SVU',counts:[22,21,23,25,25,23,22,22,19,22,24,24,23,24,24,23,23,21,24,24,20,16,22,22,13,22,21,7],summary:'Olivia Benson and the Special Victims Unit.',search:'Law & Order: Special Victims Unit',ongoing:true},
 {title:'How to Get Away with Murder',counts:[15,15,15,15,15,15],summary:'Annalise Keating and her students in a twisty legal drama.',search:'How to Get Away with Murder'},
 {title:'Scandal',counts:[7,22,18,22,21,16,18],summary:'Olivia Pope, Washington politics and complicated loyalty.',search:'Scandal'},
 {title:'The Resident',counts:[14,23,20,14,23,13],summary:'Medical drama about the people inside Chastain Park Memorial.',search:'The Resident'},
 {title:'The Hunting Wives',counts:[8,8],summary:'Secrets, friendship and danger in a glossy, twisty drama.',search:'The Hunting Wives'}
];
const FILMS=[
 {title:'Game Night',year:2018,description:'A game-night party goes spectacularly off the rails.',wiki:'Game Night (film)',range:'Dec 1–6',start:'2026-12-01'},
 {title:'Girls Trip',year:2017,description:'Four friends reunite in New Orleans for a wild weekend.',wiki:'Girls Trip',range:'Dec 7–13',start:'2026-12-07'},
 {title:'Knives Out',year:2019,description:'A detective untangles a wealthy family’s impossible mystery.',wiki:'Knives Out',range:'Dec 14–20',start:'2026-12-14'},
 {title:'The Woman King',year:2022,description:'A powerful, action-packed story of the Agojie warriors.',wiki:'The Woman King',range:'Dec 21–27',start:'2026-12-21'},
 {title:'The Wiz',year:1978,description:'A visually rich Black musical journey through Oz.',wiki:'The Wiz (film)',range:'Dec 28–31',start:'2026-12-28'}
];
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DEFAULT_DAYS={1:SHOWS[0].title,2:SHOWS[1].title,3:SHOWS[2].title,4:SHOWS[3].title,5:SHOWS[4].title,6:SHOWS[5].title,0:SHOWS[6].title};
let selectedDay=null,storageIssue='',cachedPosters=new Map();
const e=s=>window.MOLife?.esc(s)||String(s||'').replace(/[&<>"]/g,'');
const localDate=d=>{d=d||new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const active=d=>{let day=localDate(d);return day>='2026-12-01'&&day<='2026-12-31';};
const initial=()=>({version:1,assignment:{...DEFAULT_DAYS},episodes:{},history:[],skips:{},movies:{}});
function load(){try{const raw=JSON.parse(localStorage.getItem(KEY)||'null');return raw?.version===1?{...initial(),...raw}:initial();}catch{return initial();}}
function save(db){try{localStorage.setItem(KEY,JSON.stringify(db));storageIssue='';return true;}catch{storageIssue='Changes could not be saved in this browser.';return false;}}
function change(fn){const db=load();fn(db);return save(db);}
const currentDay=()=>selectedDay===null?new Date().getDay():selectedDay;
const byTitle=t=>SHOWS.find(s=>s.title===t);
const getShow=(db,day)=>byTitle(db.assignment[day])||null;
const counts=(db,s)=>db.episodes[s.title]?.counts||s.counts;
const sum=a=>a.reduce((a,b)=>a+b,0);
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,Number(n)||0));
function nextEpisode(arr,n){let rest=clamp(n,0,sum(arr));for(let i=0;i<arr.length;i++){if(rest<arr[i])return{season:i+1,episode:rest+1};rest-=arr[i];}return{season:arr.length,episode:arr[arr.length-1],caughtUp:true};}
function tvForDay(day){const db=load(),show=getShow(db,day);if(!show)return{db,show:null,day};const a=counts(db,show),watched=clamp(db.episodes[show.title]?.watched,0,sum(a));return{db,show,day,a,watched,pos:nextEpisode(a,watched),total:sum(a),left:sum(a)-watched};}
function filmForDate(d){const day=localDate(d);return FILMS.reduce((picked,f)=>day>=f.start?f:picked,FILMS[0]);}
function today(d){d=d||new Date();const t=tvForDay(d.getDay()),m=filmForDate(d);return{show:t.show?.title||'No show assigned',position:t.pos,watched:t.watched||0,day:DAYS[d.getDay()],film:m.title,filmRange:m.range,filmStatus:load().movies[m.title]?.status||'queue'};}
function writeEpisodes(n){const t=tvForDay(currentDay());if(!t.show||t.left===0)return;const add=Math.min(n,t.left),before=t.watched;
if(!change(db=>{let s=db.episodes[t.show.title]||{};s.watched=before+add;s.counts=t.a;db.episodes[t.show.title]=s;db.history.push({id:String(Date.now())+'-'+Math.random().toString(36).slice(2),show:t.show.title,from:before,to:s.watched,date:localDate(),day:currentDay()});db.history=db.history.slice(-500);delete db.skips[localDate()];}))return;render();}
function undo(){const t=tvForDay(currentDay());if(!t.show)return;const idx=t.db.history.map(x=>x.show).lastIndexOf(t.show.title);if(idx===-1)return message('Nothing logged yet for this show.');
if(!change(db=>{const h=db.history.splice(idx,1)[0];let s=db.episodes[h.show]||{};s.watched=h.from;db.episodes[h.show]=s;}))return;render();}
function skip(){const t=tvForDay(currentDay());if(t.day!==new Date().getDay())return;if(!change(db=>{db.skips[localDate()]={title:t.show?.title};}))return;render();}
function setStart(){const t=tvForDay(currentDay());if(!t.show)return;const season=Number(document.getElementById('dec-start-season')?.value),ep=Number(document.getElementById('dec-start-episode')?.value);
if(!t.a[season-1]||ep<1||ep>t.a[season-1])return message('Choose a valid season and episode.');
const n=sum(t.a.slice(0,season-1))+ep-1;if(!change(db=>{db.episodes[t.show.title]={watched:n,counts:t.a};db.history=db.history.filter(h=>h.show!==t.show.title);}))return;render();message('Saved S'+season+' E'+ep+' as your next episode.');}
function updateCounts(){const t=tvForDay(currentDay());if(!t.show)return;const raw=document.getElementById('dec-counts')?.value||'',numbers=raw.split(',').map(x=>Number(x.trim()));if(!numbers.length||numbers.length>35||numbers.some(n=>!Number.isInteger(n)||n<1||n>60))return message('Enter a comma-separated number for each season.');
if(!change(db=>{db.episodes[t.show.title]={watched:clamp(t.watched,0,sum(numbers)),counts:numbers};}))return;render();}
function message(text){const m=document.getElementById('mo-dec-message');if(m)m.textContent=text||storageIssue;}
function showCard(t){const show=t.show||SHOWS[0],watched=t.watched||0,total=t.total||sum(show.counts),pos=t.pos||{season:1,episode:1},left=t.left??total;const skipped=t.day===new Date().getDay()&&t.db.skips[localDate()]?.title===show.title;
return '<div class="mo-screen-kicker">📺 DECEMBER TEST · '+DAYS[t.day].toUpperCase()+'</div>'+
'<div class="mo-tv-card"><div class="mo-tv-poster"><img alt="" data-tv-demo-poster="'+e(show.search)+'" loading="lazy"><span>MO OS<br>TELEVISION</span></div><div class="mo-tv-copy"><h3>'+e(show.title)+'</h3><p>'+e(show.summary)+'</p><div class="mo-tv-meta">'+(pos.caughtUp?'All known episodes watched':'Next · S'+pos.season+' E'+pos.episode)+'</div><div class="mo-tv-meta">'+watched+' / '+total+' episodes logged</div><div class="mo-progress"><span style="width:'+Math.round(100*watched/total)+'%"></span></div><p class="mo-tv-sub">'+(left?'About '+Math.ceil(left/3)+'–'+Math.ceil(left/2)+' viewing nights left at 2–3 episodes.':'Caught up with available episodes.')+'</p><a class="mo-small-link" href="https://www.justwatch.com/us/search?q='+encodeURIComponent(show.search)+'" target="_blank" rel="noopener noreferrer">Where to watch ↗</a></div></div>'+
(skipped?'<div class="mo-skip-state">Skipped today. Your episode progress stayed put. <button data-dec-action="unskip">Undo skip</button></div>':'')+
'<div class="mo-tv-buttons"><button class="mo-main-button" data-dec-action="watch" data-n="1" '+(!left?'disabled':'')+'>✓ Watched 1</button><button data-dec-action="watch" data-n="2" '+(!left?'disabled':'')+'>+2 episodes</button><button data-dec-action="watch" data-n="3" '+(!left?'disabled':'')+'>+3 episodes</button>'+(t.day===new Date().getDay()?'<button data-dec-action="skip" '+(skipped?'disabled':'')+'>Skip today</button>':'')+'<button data-dec-action="undo">Undo last</button></div>'+
'<div class="mo-tv-manage"><label>Show assigned to '+DAYS[t.day]+'</label><select id="mo-dec-assignment">'+SHOWS.map(s=>'<option value="'+e(s.title)+'" '+(t.show?.title===s.title?'selected':'')+'>'+e(s.title)+'</option>').join('')+'</select><details><summary>Set where I left off / edit episode counts</summary><p class="mo-muted">For shows you already know, choose the next episode. Earlier episodes will be counted in this test only.</p><div class="mo-tv-fields"><label>Season<select id="dec-start-season">'+t.a.map((n,i)=>'<option value="'+(i+1)+'" '+(pos.season===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><label>Next episode<select id="dec-start-episode"></select></label><button data-dec-action="set-start">Save position</button></div><label class="mo-count-label">Episodes per season<input id="dec-counts" value="'+t.a.join(', ')+'"></label><button data-dec-action="counts">Update counts</button></details></div>';
}
function weekdays(db){return '<h3 class="mo-second-heading">Your 7 comfort shows</h3><p class="mo-muted">Tap a day to log episodes for that show. They stay on the same days for December.</p><div class="mo-day-grid">'+DAYS.map((day,d)=>{const s=getShow(db,d),w=s?tvForDay(d):null;return '<button class="mo-day-chip '+(d===currentDay()?'is-today':'')+'" data-dec-day="'+d+'"><span>'+day.slice(0,3)+'</span><strong>'+e(s?.title||'Unassigned')+'</strong><small>'+(w?.pos?.caughtUp?'Caught up':w?.pos?'S'+w.pos.season+' E'+w.pos.episode:'Choose')+'</small></button>';}).join('')+'</div>';}
function tvRender(){const panel=document.getElementById('mo-december-tv');if(!panel)return;const day=currentDay(),t=tvForDay(day);panel.innerHTML='<div class="mo-dec-intro"><strong>December 2026 · test run</strong><p>Practice with the shows you love. January’s 2027 rotation is saved separately and takes over automatically.</p>'+(day!==new Date().getDay()?'<button class="mo-dec-return" data-dec-action="today">↩ Back to today</button>':'')+'</div>'+showCard(t)+weekdays(t.db)+'<p id="mo-dec-message" class="mo-muted" role="status">'+e(storageIssue)+'</p>';
const season=panel.querySelector('#dec-start-season'),episode=panel.querySelector('#dec-start-episode');if(season&&episode){const fill=()=>{const s=Number(season.value),count=t.a[s-1]||0,p= s===t.pos.season?t.pos.episode:1;episode.innerHTML=Array.from({length:count},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===p?'selected':'')+'>'+(i+1)+'</option>').join('');};season.addEventListener('change',fill);fill();}
const img=panel.querySelector('img[data-tv-demo-poster]');if(img){fetch('https://api.tvmaze.com/singlesearch/shows?q='+encodeURIComponent(img.dataset.tvDemoPoster)).then(r=>r.ok?r.json():null).then(obj=>{const url=obj?.image?.medium;if(url?.startsWith('https://')&&img.isConnected)img.src=url;}).catch(()=>{});}
}
function moviePoster(holder){if(!holder||holder.dataset.loaded)return;holder.dataset.loaded='1';const title=holder.dataset.wiki;
if(cachedPosters.has(title)){let url=cachedPosters.get(title);if(url){const img=new Image();img.alt='';img.src=url;holder.prepend(img);}return;}
const param=new URLSearchParams({action:'query',prop:'pageimages',titles:title,pithumbsize:'380',format:'json',origin:'*'});
fetch('https://en.wikipedia.org/w/api.php?'+param.toString()).then(r=>r.ok?r.json():null).then(obj=>{const page=Object.values(obj?.query?.pages||{})[0],src=page?.thumbnail?.source;if(src&&/^https:\/\/upload\.wikimedia\.org\//.test(src)){cachedPosters.set(title,src);if(holder.isConnected){const img=new Image();img.alt='';img.loading='lazy';img.src=src;holder.prepend(img);}}}).catch(()=>{});
}
function movieRender(){const panel=document.getElementById('mo-december-movies');if(!panel)return;const db=load(),current=filmForDate(),done=FILMS.filter(f=>db.movies[f.title]?.status==='watched').length;
panel.innerHTML='<div class="mo-dec-intro"><strong>December 2026 · movie test</strong><p>Five familiar movies to test the buttons. None will count toward Chapter 35 or your 2027 50.</p></div><div class="mo-movie-hero"><div class="mo-screen-kicker">🍿 DECEMBER TEST MOVIES</div><div class="mo-movie-hero-row"><strong>'+done+' <span>/ 5 logged</span></strong><small>Try marking films watched</small></div><div class="mo-progress"><span style="width:'+done*20+'%"></span></div></div><div class="mo-movie-list">'+FILMS.map((f,i)=>{const status=db.movies[f.title]?.status,focus=current.title===f.title;return '<article class="mo-film-card '+(focus?'mo-current-week':'')+'"><div class="mo-film-poster" data-wiki="'+e(f.wiki)+'"><strong>'+e(f.title)+'</strong></div><div class="mo-film-info"><div class="mo-film-upper"><span>'+e(f.range)+'</span>'+(focus?'<b>THIS WEEK</b>':'')+'</div><h3>'+e(f.title)+'</h3><p class="mo-film-details">'+f.year+' · Practice movie</p><p class="mo-film-summary">'+e(f.description)+'</p><div class="mo-film-links"><a href="https://www.justwatch.com/us/search?q='+encodeURIComponent(f.title)+'" target="_blank" rel="noopener noreferrer">Where to watch ↗</a></div><div class="mo-film-actions">'+(status==='watched'?'<span class="mo-done-tag">✓ Watched (test)</span>':'')+'<button data-dec-movie="'+e(f.title)+'">'+(status==='watched'?'Undo':'✓ Mark watched')+'</button></div></div></article>';}).join('')+'</div><p class="mo-movie-hint">December is practice mode. January begins the real challenge and resets to 0 of 50.</p>';
panel.querySelectorAll('.mo-film-poster[data-wiki]').forEach(moviePoster);}
function render(){if(!active())return;tvRender();movieRender();updateToday();}
function updateToday(){if(!active())return;const holder=document.getElementById('mo-today-entertainment');if(!holder)return;
const picks=holder.querySelectorAll('.mo-today-pick');if(picks.length<2)return;const info=today();const tv=picks[0],movie=picks[1],p=info.position;
const val=[
[tv.querySelector('small'),'DECEMBER TEST · '+info.day.toUpperCase()+' SHOW'],
[tv.querySelector('strong'),info.show],
[tv.querySelector('em'),p?.caughtUp?'All known episodes logged':'Next S'+(p?.season||1)+' E'+(p?.episode||1)+' · '+info.watched+' logged'],
[movie.querySelector('small'),'DECEMBER TEST · MOVIE OF THE WEEK'],
[movie.querySelector('strong'),info.film],
[movie.querySelector('em'),info.filmRange+(info.filmStatus==='watched'?' · Watched ✓':'')]
];val.forEach(([el,text])=>{if(el&&el.textContent!==text)el.textContent=text;});}
function init(){if(!active())return;document.body.classList.add('mo-december-mode');
const tv=document.getElementById('tv-panel'),movies=document.getElementById('movie-panel');if(tv){const h=document.createElement('section');h.id='mo-december-tv';h.className='mo-entertainment';tv.insertBefore(h,tv.firstChild);
h.addEventListener('click',ev=>{const day=ev.target.closest('[data-dec-day]');if(day){selectedDay=Number(day.dataset.decDay);tvRender();h.scrollIntoView({behavior:'smooth',block:'start'});return;}const b=ev.target.closest('[data-dec-action]');if(!b)return;const a=b.dataset.decAction;if(a==='today'){selectedDay=null;render();return;}if(a==='watch')writeEpisodes(Number(b.dataset.n)||1);else if(a==='undo')undo();else if(a==='skip')skip();else if(a==='unskip'){change(db=>delete db.skips[localDate()]);render();}else if(a==='set-start')setStart();else if(a==='counts')updateCounts();});
h.addEventListener('change',ev=>{if(ev.target.id==='mo-dec-assignment'){change(db=>{db.assignment[currentDay()]=ev.target.value;});render();}});}
if(movies){const h=document.createElement('section');h.id='mo-december-movies';h.className='mo-entertainment';movies.insertBefore(h,movies.firstChild);h.addEventListener('click',ev=>{const b=ev.target.closest('[data-dec-movie]');if(!b)return;change(db=>{const status=db.movies[b.dataset.decMovie]?.status==='watched'?'queue':'watched';db.movies[b.dataset.decMovie]={status,date:status==='watched'?localDate():''};});render();});}
if(document.getElementById('app')){const root=document.getElementById('app');const obs=new MutationObserver(()=>{if(active())updateToday();});obs.observe(root,{childList:true,subtree:true});}
render();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});}
window.MODecember={active,today,filmForDate,shows:SHOWS,films:FILMS,nextEpisode,load};
document.addEventListener('DOMContentLoaded',init);
})();