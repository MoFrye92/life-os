/* MO OS Lifestyle v3.1. Content first: one clear action before any data-entry form. */
(()=>{'use strict';const L=window.MOLife,C=window.MO_CURATED;if(!L||!C)return;
 const page=location.pathname.split('/').pop();const $=id=>document.getElementById(id);
 const normalize=s=>String(s||'').toLowerCase().replace(/[’']/g,'').trim();
 const relativePage=p=>'./'+p;
 // Film queue should already be full on first visit; never overwrite existing records.
 function ensureMovies(){
  const db=L.load();if(db.settings.curatedFiftyInstalled)return;
  L.change(s=>{
   const present=new Set(s.library.filter(x=>x.type==='movie').map(x=>normalize(x.title)));
   C.movies.forEach(x=>{if(present.has(normalize(x.title)))return;
    s.library.push({id:L.uid(),type:'movie',title:x.title,genre:x.genre,year:x.year,wiki:x.wiki,status:'queue',newToMe:true,fromCurated:true,rating:'',notes:'',completedDate:''});
   });
   s.settings.curatedFiftyInstalled=true;
  });
 }
 if(page==='library.html')ensureMovies();
 const movieCount=()=>L.load().library.filter(x=>x.type==='movie'&&x.fromCurated);
 const pill=(t)=>'<span class="tail-pill">'+L.esc(t)+'</span>';
 const wallColors=['#43402c','#362d21','#223d3b','#543829','#383048','#464023','#283b3a','#422c30','#394331','#4c372c'];
 const colorFor=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return wallColors[h%wallColors.length]};
 function movieCard(item){const title=L.esc(item.title);const completed=item.status==='completed',seen=item.status==='seen';return `<article class="film-tile" data-film="${L.esc(item.id)}"><div class="film-art" data-wiki="${L.esc(item.wiki||'')}" style="--art:${colorFor(item.title)}"><span class="film-year">${L.esc(item.year||'')}</span><div class="film-title">${title}</div><small>${L.esc(item.genre||'FILM')}</small>${completed?'<span class="film-done">WATCHED ✓</span>':seen?'<span class="film-done">SEEN BEFORE</span>':''}</div><div class="film-info"><strong>${title}</strong><div class="film-actions">${!completed&&!seen?`<button data-film-action="watched" data-id="${L.esc(item.id)}">Watched</button><button data-film-action="seen" data-id="${L.esc(item.id)}">Seen before</button>`:`<button data-film-action="undo" data-id="${L.esc(item.id)}">Undo</button>`}</div></div></article>`}
 function filmWall(){const host=$('movie-panel');if(!host)return;
  const section=document.createElement('section');section.className='tail-film-section';section.innerHTML=`<div class="tail-heading"><div><p class="tail-overline">PICKED FOR YOUR 2027 DISCOVERY</p><h3>50 movies. Zero browsing spiral.</h3><p>These are recommendations, not assumptions about what you've seen. Tell MO OS which ones you already know.</p></div><button class="life-btn primary" type="button" id="film-pick">Pick a movie</button></div><div class="film-controls"><label>Find a genre<select id="film-genre"><option value="all">All ten categories</option>${[...new Set(C.movies.map(x=>x.genre))].map(x=>`<option value="${L.esc(x)}">${L.esc(x)}</option>`).join('')}</select></label><label>Search <input type="search" id="film-search" placeholder="Movie title"></label></div><div class="film-stats" id="film-stats"></div><div id="film-spotlight"></div><div class="film-wall" id="film-wall"></div>`;
  host.insertBefore(section,host.firstChild);
  const list=()=>L.load().library.filter(x=>x.type==='movie'&&x.fromCurated);
  const posterCache=new Map();
  const loadPoster=async art=>{const wiki=art.dataset.wiki;if(!wiki||art.dataset.loaded==='1')return;art.dataset.loaded='1';try{
   let src=posterCache.get(wiki);if(!src){const args=new URLSearchParams({action:'query',prop:'pageimages',titles:wiki,pithumbsize:'380',pilicense:'free',format:'json',origin:'*'});
     const controller=new AbortController();const stop=setTimeout(()=>controller.abort(),4500);let resp;try{resp=await fetch('https://en.wikipedia.org/w/api.php?'+args.toString(),{signal:controller.signal});}finally{clearTimeout(stop)}
     if(!resp.ok)return;const json=await resp.json();const first=Object.values(json.query?.pages||{})[0];src=first?.thumbnail?.source;if(src&&/^https:\/\/(?:upload\.wikimedia\.org|en\.wikipedia\.org)\//.test(src))posterCache.set(wiki,src);else src='';}
   if(!src||!art.isConnected)return;const im=document.createElement('img');im.className='film-poster';im.alt='';im.loading='lazy';im.src=src;im.onerror=()=>im.remove();art.prepend(im);
  }catch{ /* Strong typographic covers remain the offline fallback. */ }};
  const observePosters=()=>{const arts=[...$('film-wall').querySelectorAll('.film-art[data-wiki]')];if(!window.IntersectionObserver){arts.slice(0,6).forEach(loadPoster);return;}
   const ob=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){ob.unobserve(entry.target);loadPoster(entry.target);}}),{rootMargin:'300px'});arts.forEach(a=>ob.observe(a));};
  const render=()=>{const all=list(),g=$('film-genre').value,search=normalize($('film-search').value);$('film-stats').innerHTML=pill(`${all.filter(x=>x.status==='completed').length} watched for 2027`)+pill(`${all.filter(x=>x.status==='seen').length} already seen`)+pill(`${all.filter(x=>x.status==='queue').length} still to explore`);
  const items=all.filter(x=>(g==='all'||x.genre===g)&&normalize(x.title).includes(search));$('film-wall').innerHTML=items.map(movieCard).join('')||L.noData('Nothing matches. Choose another genre.');observePosters();};
  $('film-genre').addEventListener('change',render);$('film-search').addEventListener('input',render);
  $('film-wall').addEventListener('click',e=>{const b=e.target.closest('[data-film-action]');if(!b)return;const all=L.load().library,x=all.find(x=>x.id===b.dataset.id);if(!x)return;
   const status=b.dataset.filmAction==='watched'?'completed':b.dataset.filmAction==='seen'?'seen':'queue';const changed={...x,status,newToMe:status==='seen'?false:true,completedDate:status==='completed'?L.date():''};L.upsert('library',changed);L.syncLibrary(changed);render();});
  $('film-pick').onclick=()=>{const pool=list().filter(x=>x.status==='queue');if(!pool.length){$('film-spotlight').innerHTML='<p class="life-muted">You have worked through this list. That is worth celebrating.</p>';return;}
    const x=pool[Math.floor(Math.random()*pool.length)];$('film-spotlight').innerHTML=`<div class="film-feature"><span class="tail-overline">YOUR NEXT MOVIE</span><h3>${L.esc(x.title)}</h3><p>${L.esc(x.genre)} · ${L.esc(x.year)}</p><a class="life-btn gold" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(x.title+' movie where to watch')}">Find where to watch ↗</a><button class="life-btn" id="film-repick">Another movie</button></div>`;$('film-repick').onclick=$('film-pick').onclick;$('film-spotlight').scrollIntoView({block:'nearest',behavior:'smooth'});
   };
  render();
 }
 function libraryStart(){const host=document.querySelector('.life-tabs');if(!host)return;const db=L.load();const d=new Date().getDay();const assigned=db.library.find(x=>x.id===db.tvRotation[String(d)]);const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
 const panel=document.createElement('section');panel.className='tail-library-start';panel.innerHTML=`<span class="tail-overline">YOUR ENTERTAINMENT, DECIDED</span><h2>${assigned?L.esc(assigned.title):'Your next screen is waiting.'}</h2><p>${assigned?`${names[d]}’s show. Pick up where you left off, or choose a movie instead.`:'You picked twelve shows for your rotation. Load your private choices once to bring them here.'}</p><div class="tail-quick"><button id="library-tv-now" type="button">Today's TV show ↗</button><button id="library-film-now" type="button">Pick tonight's movie ↗</button></div>`;
 host.parentElement.insertBefore(panel,host);
 panel.querySelector('#library-tv-now').onclick=()=>{document.querySelector('[data-tab="tv"]')?.click();$('today-show')?.scrollIntoView({behavior:'smooth',block:'center'});};
 panel.querySelector('#library-film-now').onclick=()=>{document.querySelector('[data-tab="movies"]')?.click();$('film-pick')?.click();};
}
 function bookShelf(){const host=$('book-panel');if(!host)return;const div=document.createElement('section');div.className='tail-book-shelf';div.innerHTML='<p class="tail-overline">12 IDEAS FOR YOUR READING YEAR</p><h3>Pick a book, not a commitment.</h3><div class="book-strip">'+C.books.map(x=>`<article class="book-reco"><span class="book-monogram">${L.esc(x.title.split(' ').slice(0,2).map(w=>w[0]).join(''))}</span><strong>${L.esc(x.title)}</strong><small>${L.esc(x.author)}</small><button class="life-btn tiny" data-save-book="${L.esc(x.title)}">Add to queue</button></article>`).join('')+'</div>';
  host.append(div);div.addEventListener('click',e=>{const b=e.target.closest('[data-save-book]');if(!b)return;const x=C.books.find(x=>x.title===b.dataset.saveBook);if(!x)return;const found=L.load().library.some(a=>a.type==='book'&&normalize(a.title)===normalize(x.title));if(!found)L.upsert('library',{type:'book',title:x.title,artist:x.author,status:'queue',newToMe:true});b.textContent='In your queue ✓';b.disabled=true;});
 }
 function tvIntro(){const host=$('tv-panel');if(!host)return;const div=document.createElement('div');div.className='tv-starter-note';div.innerHTML='<span class="tail-overline">YOUR OLD-SCHOOL TV SCHEDULE</span><h3>One show per day. Keep it until it’s done.</h3><p>The rotation is steady. Two or three episodes when you feel like watching, no homework or forced weekly changes.</p>';
  host.insertBefore(div,host.firstChild);
 }
 function exploreCards(){const root=$('pick-result')||$('travel-wishlist');if(!root||document.querySelector('.tail-idea-section'))return;
  const section=document.createElement('section');section.className='tail-idea-section';const adventures=page==='adventures.html';const trips=L.load().experiences.filter(x=>x.status==='wishlist'&&(x.tags||[]).some(t=>['weekend','state-trip','international'].includes(t)));
  const travelDefault=[{title:'Weekend by train',category:'Getaway',note:'Choose a reachable place, explore on foot, and come home when you like. No date assigned.'},{title:'One new state this quarter',category:'State travel',note:'Pick a destination when your calendar and budget agree.'},{title:'A culture-first city getaway',category:'Arts & travel',note:'Explore food, galleries and live performances without a packed itinerary.'},{title:'International trip idea',category:'International',note:'Research first. Save the destination when you actually choose it.'}];
  const mainIdeas=adventures?C.adventures:[...trips.slice(0,2).map(t=>({title:t.title,category:t.tags?.includes('state-trip')?'State travel':'Weekend trip',note:t.notes||'Wishlist idea. No date chosen.'})),...travelDefault].slice(0,4);
  section.innerHTML='<div class="tail-heading"><div><p class="tail-overline">START HERE</p><h2>'+(adventures?'Something you might actually enjoy.':'Places and experiences on your radar.')+'</h2><p>These are ideas, not bookings or scheduled obligations.</p></div>'+(adventures?'<button class="life-btn gold" id="adventure-one-tap">Pick for me</button>':'')+'</div><div class="tail-idea-grid">'+mainIdeas.slice(0,adventures?8:4).map((x,i)=>`<article class="tail-idea" style="--idea:${wallColors[i%wallColors.length]}"><div class="idea-art"><span aria-hidden="true">${['◉','▧','↗','☕','♬','◈','★','▤'][i]}</span><small>${L.esc(x.category)}</small></div><div class="idea-copy"><h3>${L.esc(x.title)}</h3><p>${L.esc(x.note)}</p>${adventures?`<button class="life-btn tiny" data-adventure-pick="${i}">Save this idea</button>`:''}</div></article>`).join('')+'</div>';
  if(adventures){const before=document.querySelector('.life-actions');(before||root).parentElement.insertBefore(section,before||root);section.querySelector('#adventure-one-tap')?.addEventListener('click',()=>{$('pick-button')?.click();$('pick-result')?.scrollIntoView({behavior:'smooth',block:'center'});});section.addEventListener('click',e=>{const b=e.target.closest('[data-adventure-pick]');if(!b)return;const x=mainIdeas[Number(b.dataset.adventurePick)];document.getElementById('new-adventure')?.click();const title=$('a-title');if(!title)return;title.value=x.title;$('a-notes').value=x.note;$('a-duration').value=x.duration;$('a-status').value='wishlist';const t=x.category==='Food'?'food':x.category==='Photography'?'photography':x.category==='Arts'?'museum':'local';$('a-type').value=t;});}
  else{document.querySelector('.life-hero')?.insertAdjacentElement('afterend',section);}
 }
 function studioNudge(){const area=document.querySelector('.life-grid');if(!area)return;const section=document.createElement('section');section.className='tail-studio-start';const week=(()=>{try{const x=JSON.parse(localStorage.getItem('mo-os-preview-private-week-v1')||'null');return Array.isArray(x?.week)?x.week:Array.isArray(x)?x:null}catch{return null}})();
 const hobby=week?.[new Date().getDay()]?.hobby;section.innerHTML=`<div class="tail-overline">YOUR CREATIVE SPACE</div><h2>${hobby?`Today's enjoyment: ${L.esc(hobby)}`:'Start where your curiosity takes you.'}</h2><p>Photography, LEGO, coding, puzzles, crafts and writing are already in your idea bank. You do not need to build a list first.</p><button class="life-btn gold" id="studio-one-tap">Give me one creative idea</button><div class="tail-creative-shortcuts"><button type="button" data-creative="Photography">📷 Photo walk</button><button type="button" data-creative="Lego">▦ Quick LEGO build</button><button type="button" data-creative="Coding">⌘ Small coding project</button></div>`;
 area.parentElement.insertBefore(section,area);section.querySelector('#studio-one-tap').onclick=()=>{$('create-button')?.click();$('creative-result')?.scrollIntoView({behavior:'smooth',block:'center'});};section.addEventListener('click',e=>{const b=e.target.closest('[data-creative]');if(!b)return;document.querySelector('[data-hobby="'+b.dataset.creative+'"]')?.click();$('create-button')?.click();$('creative-result')?.scrollIntoView({block:'center',behavior:'smooth'});});
 }
 function discoveryNudge(){const area=$('goal-grid');if(!area)return;const div=document.createElement('section');div.className='tail-discovery-start';
 div.innerHTML='<span class="tail-overline">YOUR 2027 STARTING LINEUP</span><h2>Less tracking. More experiences.</h2><p>You already have fifty movie suggestions ready and a TV rotation you can import. The goals update as you finish things.</p><div class="tail-quick"><a href="library.html?tab=movies">Pick a movie ↗</a><a href="adventures.html">Plan an adventure ↗</a><a href="studio.html">Create something ↗</a></div>';
 const before=document.querySelector('.life-actions');(before||area).parentElement.insertBefore(div,before||area);
 }
 function maintenanceNudge(){const area=$('maintenance-tabs');if(!area)return;const section=document.createElement('section');section.className='tail-maintenance-start';section.innerHTML='<p class="tail-overline">MAKE THE NEXT THING EASIER</p><h2>Care that fits your energy.</h2><p>Your morning, your evening, your hair and nails, faith and actual rest. Choose one step, or choose the easier version.</p><div class="tail-quick"><button id="care-start-easy" type="button">Give me easy mode</button><button id="care-start-rest" type="button">I need rest</button></div>';
  const before=document.querySelector('.life-panel');(before||area).parentElement.insertBefore(section,before||area);$('care-start-easy').onclick=()=>{$('easy-care').click();$('easy-care-result').scrollIntoView({block:'center'})};$('care-start-rest').onclick=()=>{const b=[...area.querySelectorAll('[data-section]')].find(x=>x.dataset.section==='Rest & reset');b?.click();$('care-random').click();$('care-pick').scrollIntoView({block:'center'})};
 }
 document.addEventListener('DOMContentLoaded',()=>{
  if(page==='library.html'){filmWall();bookShelf();tvIntro();libraryStart();}
  if(page==='adventures.html'||page==='133-lifestyle.html')exploreCards();
  if(page==='studio.html')studioNudge();
  if(page==='chapter-35.html')discoveryNudge();
  if(page==='maintenance.html')maintenanceNudge();
 });
})();
