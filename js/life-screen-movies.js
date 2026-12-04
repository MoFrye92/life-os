/* MO OS | Actual 2027 calendar-week movie challenge. 50 curated picks, no invented stream ratings. */
(function(){
'use strict';
var L=window.MOLife,C=window.MO_CURATED;
if(!L||!C)return;
var movies=C.movies||[],genres=C.categoryOrder||[],selected=0,seenPoster=new Map();
function esc(x){return L.esc(x);}
function norm(x){return String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,'');}
function utc(d){return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());}
var first=Date.UTC(2027,0,4),last=Date.UTC(2027,11,31);
function calendar(d){d=d||new Date();var t=utc(d);if(t<first)return{week:0,coming:true};if(t>last)return{week:53,ended:true};return{week:1+Math.floor((t-first)/604800000)};}
function dateRange(week){if(week<1)return 'Begins January 4';var from=new Date(first+(week-1)*604800000),to=new Date(first+(week*604800000)-86400000),f={month:'short',day:'numeric',timeZone:'UTC'},a=from.toLocaleDateString('en-US',f),b=to.toLocaleDateString('en-US',f);return a+' – '+b;}
function pick(d){var w=calendar(d);var x=movies[Math.max(0,(w.week||1)-1)]||null;return x?{...x,week:w.week||1,coming:!!w.coming,range:dateRange(w.week||1)}:null;}
function migrate(){var d=L.load();if(d.settings.movie2027CalendarVersion===1)return;
L.change(function(db){var included=new Set(movies.map(m=>norm(m.title)));db.library.forEach(function(x){if(x.type==='movie'&&x.fromCurated&&!included.has(norm(x.title))){x.fromCurated=false;x.legacySuggestion=true;}});
movies.forEach(function(m){var x=db.library.find(e=>e.type==='movie'&&norm(e.title)===norm(m.title));if(!x){x={id:L.uid(),type:'movie',title:m.title,year:m.year,genre:m.genre,wiki:m.wiki,status:'queue',newToMe:true,rating:'',notes:'',completedDate:'',fromCurated:true};db.library.push(x);}else{x.fromCurated=true;x.legacySuggestion=false;x.year=x.year||m.year;x.wiki=x.wiki||m.wiki;x.genre=m.genre;}});
db.settings.movie2027CalendarVersion=1;
});}
function records(){var db=L.load(),lookup=new Map(db.library.filter(x=>x.type==='movie').map(x=>[norm(x.title),x]));return movies.map((m,i)=>({...m,index:i,week:i+1,record:lookup.get(norm(m.title))}));}
function status(x){return x.record?.status||'queue';}
function movieCard(x){var s=status(x),checked=s==='completed',known=s==='seen',here=calendar(new Date()).week===x.week;
var url='https://www.justwatch.com/us/search?q='+encodeURIComponent(x.title);
return '<article class="mo-film-card '+(here?'mo-current-week':'')+' '+(checked?'mo-film-watched':'')+'">'+
 '<div class="mo-film-poster" data-wiki="'+esc(x.wiki||x.title)+'" data-title="'+esc(x.title)+'"><div class="mo-poster-type">'+esc(x.genre)+'</div><strong>'+esc(x.title)+'</strong></div>'+
 '<div class="mo-film-info"><div class="mo-film-upper"><span>WEEK '+x.week+' · '+dateRange(x.week)+'</span>'+(here?'<b>THIS WEEK</b>':'')+'</div><h3>'+esc(x.title)+'</h3><p class="mo-film-details">'+x.year+' · '+esc(x.genre)+'</p><p class="mo-film-summary">'+esc(x.description||'A new-to-you film for your movie challenge.')+'</p>'+
 '<div class="mo-film-links"><a href="'+url+'" target="_blank" rel="noopener noreferrer">Where to watch ↗</a> <a href="https://www.rottentomatoes.com/search?search='+encodeURIComponent(x.title)+'" target="_blank" rel="noopener noreferrer">RT rating ↗</a> <a href="https://www.imdb.com/find/?q='+encodeURIComponent(x.title)+'" target="_blank" rel="noopener noreferrer">IMDb ↗</a></div>'+
 '<div class="mo-film-actions">'+(checked?'<span class="mo-done-tag">✓ Watched</span>':known?'<span class="mo-done-tag">Seen before</span>':'')+
 '<button data-movie-act="'+(checked||known?'undo':'watched')+'" data-title="'+esc(x.title)+'">'+(checked||known?'Undo':'✓ Watched')+'</button>'+(!checked&&!known?'<button class="mo-outline" data-movie-act="seen" data-title="'+esc(x.title)+'">Already seen</button>':'')+'</div></div></article>';
}
function hero(x){var w=calendar(new Date()),completed=records().filter(y=>status(y)==='completed').length;var now=pick(new Date());
return '<section class="mo-movie-hero"><div class="mo-screen-kicker">🎬 THE 2027 MOVIE CHALLENGE</div><div class="mo-movie-hero-row"><strong>'+completed+' <span>/ 50 watched</span></strong><small>One movie per calendar week. Ten categories.</small></div><div class="mo-progress"><span style="width:'+(completed*2)+'%"></span></div><p>'+(w.coming?'Your first movie week begins January 4, 2027.':w.week>50?'You are in the catch-up weeks. Pick anything you missed.':'Week '+w.week+' · '+dateRange(w.week)+' · '+esc(now?.title||'Catch-up week'))+'</p></section>';}
function poster(card){if(!card||card.dataset.posted)return;card.dataset.posted='1';var wiki=card.dataset.wiki;if(!wiki)return;
function display(u){if(!u||!u.startsWith('https://')||!card.isConnected)return;var img=new Image();img.alt='';img.loading='lazy';img.referrerPolicy='no-referrer';img.src=u;img.onerror=function(){img.remove();};card.prepend(img);}
if(seenPoster.has(wiki)){display(seenPoster.get(wiki));return;}
var params=new URLSearchParams({action:'query',prop:'pageimages',titles:wiki,pithumbsize:'360',pilicense:'any',format:'json',origin:'*'});
fetch('https://en.wikipedia.org/w/api.php?'+params.toString()).then(r=>r.ok?r.json():null).then(json=>{var page=Object.values(json?.query?.pages||{})[0],u=page?.thumbnail?.source;if(u&&/^https:\/\/(?:upload\.wikimedia\.org|en\.wikipedia\.org)\//.test(u)){seenPoster.set(wiki,u);display(u);}}).catch(()=>{});
}
function posters(host){var arr=[...host.querySelectorAll('.mo-film-poster[data-wiki]')];if(!window.IntersectionObserver){arr.forEach(poster);return;}var obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){obs.unobserve(e.target);poster(e.target);}}),{rootMargin:'260px'});arr.forEach(x=>obs.observe(x));}
function render(){var host=document.getElementById('mo-movies-2027');if(!host)return;var items=records(),group=genres[selected];host.innerHTML=hero()+'<div class="mo-movie-heading"><h3>2027 watch order</h3><p>Categories in groups of five. The calendar picks your movie automatically.</p></div><nav class="mo-genre-switch" aria-label="Movie categories">'+genres.map((g,i)=>'<button class="'+(i===selected?'active':'')+'" data-genre="'+i+'" aria-pressed="'+(i===selected?'true':'false')+'">'+esc(g)+'</button>').join('')+'</nav><div class="mo-movie-subhead"><h3>'+esc(group)+'</h3><span>Weeks '+(selected*5+1)+'–'+(selected*5+5)+'</span></div><div class="mo-movie-list">'+items.filter(x=>x.genre===group).map(movieCard).join('')+'</div><p class="mo-movie-hint">Movie weeks use the real 2027 Monday–Sunday calendar, starting January 4. Weeks 51–52 are open for catch-up. Streaming links check availability; ratings are linked rather than invented.</p>';
posters(host);}
function changeTitle(title,act){var x=L.load().library.find(x=>x.type==='movie'&&norm(x.title)===norm(title));if(!x)return;var status=act==='watched'?'completed':act==='seen'?'seen':'queue',v={...x,status,newToMe:status!=='seen',completedDate:status==='completed'?L.date():''};L.upsert('library',v);L.syncLibrary(v);render();}
function init(){if(!document.getElementById('movie-panel'))return;migrate();var panel=document.getElementById('movie-panel'),h=document.createElement('section');h.id='mo-movies-2027';h.className='mo-entertainment';panel.insertBefore(h,panel.firstChild);document.body.classList.add('mo-movies-enhanced');var w=calendar(new Date()).week;selected=w>0&&w<=50?Math.floor((w-1)/5):0;
h.addEventListener('click',function(e){var g=e.target.closest('[data-genre]');if(g){selected=Number(g.dataset.genre);render();return;}var b=e.target.closest('[data-movie-act]');if(b)changeTitle(b.dataset.title,b.dataset.movieAct);});render();window.addEventListener('mo:change',()=>{if(!document.hidden)render();});}
document.addEventListener('DOMContentLoaded',init);
window.MOMovie2027={calendar:calendar,dateRange:dateRange,pick:pick,records:records};
})();