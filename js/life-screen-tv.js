/* MO OS | 2027 screen schedule. Keeps all watch history on this device. */
(function () {
'use strict';
var L=window.MOLife;
if(!L)return;
var catalog=[
['Game of Thrones',[10,10,10,10,10,10,7,6],true,'HBO Max','The battle for Westeros. Rewatch and finish the original story.'],
['The Big Bang Theory',[17,23,23,24,24,24,24,24,24,24,24,24],true,'HBO Max','Science, friendships and comfort comedy.'],
["The Handmaid's Tale",[10,13,13,10,10,10],true,'Hulu','Finish the complete six-season dystopian drama.'],
['Will Trent',[13,10,18,18],false,'Hulu','Clever investigations and characters with depth.'],
["It's Always Sunny in Philadelphia",[7,10,15,13,12,13,13,10,10,10,10,10,10,10,8,8,8,10],false,'Hulu','Your Philly-based comedy marathon.'],
['Matlock',[19,16],false,'Check options','Kathy Bates leads a smart, twisty legal drama.'],
['Abbott Elementary',[13,22,14,22,22,7],false,'Hulu','The Philadelphia school comedy.'],
['Tracker',[13,20,22,8],false,'Check options','Missing-person cases and a new mystery every week.'],
['Paradise',[8,8],false,'Hulu','Secrets and political intrigue.'],
['This Is Us',[18,18,18,18,16,18],true,'Hulu','Family, memory and emotional stories.'],
['The Rookie',[20,20,14,22,22,10,18,18],false,'Hulu','Police procedural with humor and heart.'],
['9-1-1',[10,18,18,14,18,18,10,18,18,6],false,'Hulu','Fast-moving emergency stories and found family.'],
['House of the Dragon',[10,8,8],false,'HBO Max','Return to Westeros after Game of Thrones.'],
['A Knight of the Seven Kingdoms',[6],false,'HBO Max','A smaller adventure in the same fantasy world.']
];
var byTitle=Object.fromEntries(catalog.map(function(c){return [key(c[0]),{title:c[0],seasons:c[1],finished:c[2],service:c[3],summary:c[4]}]}));
var starting={0:'Abbott Elementary',1:'Game of Thrones',2:'The Big Bang Theory',3:"The Handmaid's Tale",4:'Will Trent',5:"It's Always Sunny in Philadelphia",6:'Matlock'};
var days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
var selectedDay=null;
function key(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');}
function date(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function esc(s){return L.esc(s);}
function clamp(n,min,max){return Math.max(min,Math.min(max,Number(n)||0));}
function counts(x){var c=Array.isArray(x.seasonCounts)?x.seasonCounts:byTitle[key(x.title)]?.seasons;return (c||[]).map(Number).filter(n=>Number.isInteger(n)&&n>0&&n<=60);}
function total(c){return c.reduce((sum,n)=>sum+n,0);}
function position(counts,n){var rest=Math.max(0,n);for(var s=0;s<counts.length;s++){if(rest<counts[s])return{season:s+1,episode:rest+1};rest-=counts[s];}return{season:counts.length||1,episode:counts[counts.length-1]||1,done:true};}
function inferred(x,c){var watched=clamp(x.watchedEpisodes,0,total(c));if(watched===0 && ((Number(x.season)||1)>1||(Number(x.episode)||1)>1)){watched=c.slice(0,Math.max(0,Number(x.season)-1)).reduce((a,b)=>a+b,0)+Math.max(0,(Number(x.episode)||1)-1);}return clamp(watched,0,total(c));}
function ensure(){var db=L.load(),need=!db.settings.tv2027Seeded || catalog.some(c=>!db.library.some(x=>x.type==='show'&&key(x.title)===key(c[0])));if(!need)return;
 L.change(function(s){
 catalog.forEach(function(c){var x=s.library.find(x=>x.type==='show'&&key(x.title)===key(c[0]));if(!x){var k=byTitle[key(c[0])];x={id:L.uid(),type:'show',title:c[0],status:'queue',season:1,episode:1,watchedEpisodes:0,seasonCounts:k.seasons.slice(),newToMe:!['Game of Thrones',"The Handmaid's Tale",'Matlock'].includes(c[0]),completedDate:''};s.library.push(x);}else if(!counts(x).length)x.seasonCounts=c[1].slice();});
 Object.keys(starting).forEach(function(d){if(!s.tvRotation[d]){var t=s.library.find(x=>x.type==='show'&&key(x.title)===key(starting[d]));if(t)s.tvRotation[d]=t.id;}});
 s.settings.tv2027Seeded=true;
 });}
function current(){var db=L.load(),dow=selectedDay===null?new Date().getDay():selectedDay,id=db.tvRotation[dow],show=db.library.find(x=>x.id===id),c=show?counts(show):[];return{db:db,dow:dow,show:show,c:c,watched:show?inferred(show,c):0};}
function updateShow(id,fn){var changed;L.change(function(s){var x=s.library.find(x=>x.id===id);if(x){fn(x,s);changed={...x};}});if(changed)L.syncLibrary(changed);}
function logEpisodes(n){var p=current(),x=p.show;if(!x)return;var left=total(p.c)-p.watched;if(left<1){note('All known episodes logged. You can update the season counts when new episodes arrive.');return;}var add=Math.min(n,left),now=date();
 updateShow(x.id,function(z,s){var v=p.watched+add;var next=position(p.c,v);z.watchedEpisodes=v;z.season=next.season;z.episode=next.episode;z.caughtUp=v===total(p.c);if(v===total(p.c)&&byTitle[key(x.title)]?.finished){z.status='completed';z.completedDate=now;}else{z.status='active';z.completedDate='';}
 s.tvHistory=s.tvHistory||[];s.tvHistory.push({id:L.uid(),showId:z.id,date:now,from:p.watched,to:v,count:add});s.tvHistory=s.tvHistory.slice(-1500);
 s.tvSkipped=s.tvSkipped||{};delete s.tvSkipped[now];});render();
}
function undo(){var p=current(),x=p.show;if(!x)return;var history=(p.db.tvHistory||[]).filter(x=>x.showId===p.show.id);var last=history[history.length-1];if(!last){note('Nothing to undo for this show.');return;}
 updateShow(x.id,function(z,s){var v=last.from;z.watchedEpisodes=v;var next=position(counts(z),v);z.season=next.season;z.episode=next.episode;z.caughtUp=false;z.status='active';z.completedDate='';s.tvHistory=(s.tvHistory||[]).filter(e=>e.id!==last.id);});render();
}
function skip(){var p=current();if(!p.show)return;L.change(function(s){s.tvSkipped=s.tvSkipped||{};s.tvSkipped[date()]={showId:p.show.id,day:p.dow};});render();}
function unskip(){L.change(s=>{if(s.tvSkipped)delete s.tvSkipped[date()];});render();}
function setShow(day,id){L.change(function(s){if(id)s.tvRotation[day]=id;else delete s.tvRotation[day];});render();}
function saveStartingPoint(){var p=current(),s=Number(document.getElementById('tv-start-season')?.value),e=Number(document.getElementById('tv-start-episode')?.value);if(!p.show||!p.c[s-1]||e<1||e>p.c[s-1])return;var n=p.c.slice(0,s-1).reduce((a,b)=>a+b,0)+e-1;
 updateShow(p.show.id,function(x,db){x.watchedEpisodes=n;x.season=s;x.episode=e;x.status='active';x.caughtUp=false;x.completedDate='';db.tvHistory=(db.tvHistory||[]).filter(h=>h.showId!==x.id);});render();note('Saved your next episode: S'+s+' E'+e+'.');}
function saveCounts(){var p=current(),raw=document.getElementById('tv-episode-counts')?.value||'',nums=raw.split(',').map(x=>Number(x.trim()));if(!p.show||!nums.length||nums.length>35||nums.some(x=>!Number.isInteger(x)||x<1||x>60)){note('Enter episodes per season, separated by commas, such as 10, 10, 8.');return;}
 updateShow(p.show.id,function(x){x.seasonCounts=nums;var v=inferred(x,nums);x.watchedEpisodes=clamp(v,0,total(nums));var next=position(nums,x.watchedEpisodes);x.season=next.season;x.episode=next.episode;x.caughtUp=x.watchedEpisodes>=total(nums);if(x.status==='completed'&&!x.caughtUp){x.status='active';x.completedDate='';}});render();note('Season counts updated.');}
function note(m){var e=document.getElementById('tv-live-note');if(e){e.textContent=m;}}
function poster(host){if(!host)return;var img=host.querySelector('img[data-tv-poster]');if(!img||img.dataset.started)return;img.dataset.started='1';var title=img.dataset.tvPoster;fetch('https://api.tvmaze.com/singlesearch/shows?q='+encodeURIComponent(title)).then(r=>r.ok?r.json():null).then(data=>{var url=data?.image?.medium;if(url&&url.startsWith('https://')&&img.isConnected)img.src=url;}).catch(()=>{});}
function showCard(p){var x=p.show,c=p.c,n=p.watched,t=total(c),pos=position(c,n),left=Math.max(0,t-n),skipped=p.db.tvSkipped?.[date()]?.showId===x?.id;var all=p.db.library.filter(y=>y.type==='show');var queue=all.filter(y=>y.id!==x?.id&&y.status!=='completed');var available=queue.filter(y=>!Object.values(p.db.tvRotation).includes(y.id));
var title=x?x.title:'Choose a show';var info=byTitle[key(title)]||{};var service=info.service||'Check availability';
return '<div class="mo-screen-kicker">📺 '+days[p.dow].toUpperCase()+' / '+(p.dow===new Date().getDay()?'SHOW OF THE DAY':'YOUR ASSIGNED SHOW')+'</div>'+
 '<div class="mo-tv-card"><div class="mo-tv-poster">'+(x?'<img data-tv-poster="'+esc(x.title)+'" alt="" loading="lazy">':'')+'<span>MO OS<br>TELEVISION</span></div><div class="mo-tv-copy"><h3>'+esc(title)+'</h3><p>'+esc(info.summary||'A show from your weekly lineup.')+'</p><div class="mo-tv-meta">'+(x?(pos.done?'All known episodes watched':'Season '+pos.season+' · Episode '+pos.episode+' up next'):'No assignment')+'</div><div class="mo-tv-meta">'+n+' / '+(t||'?')+' episodes watched'+(t?' · '+Math.round(n/t*100)+'%':'')+'</div><div class="mo-progress"><span style="width:'+(t?Math.round(n/t*100):0)+'%"></span></div>'+ (x?'<p class="mo-tv-sub">'+(left?left+' remaining · about '+Math.ceil(left/3)+'–'+Math.ceil(left/2)+' viewing days at 2–3 episodes':'You are caught up with the known episodes.')+'</p>':'')+(x?'<div class="mo-tv-link-line"><span>'+esc(service)+' · check availability</span><a class="mo-small-link" href="https://www.justwatch.com/us/search?q='+encodeURIComponent(x.title)+'" target="_blank" rel="noopener noreferrer">Where to watch ↗</a><a class="mo-small-link" href="https://www.rottentomatoes.com/search?search='+encodeURIComponent(x.title)+'" target="_blank" rel="noopener noreferrer">Ratings ↗</a></div>':'')+'</div></div>'+
 (skipped?'<div class="mo-skip-state">Tonight skipped. Your episodes haven’t moved. <button data-tv="unskip">Undo skip</button></div>':'')+
 '<div class="mo-tv-buttons">'+(x?'<button class="mo-main-button" data-tv="watch" data-n="1" '+(!left?'disabled':'')+'>✓ Watched 1 episode</button><button data-tv="watch" data-n="2" '+(!left?'disabled':'')+'>+2</button><button data-tv="watch" data-n="3" '+(!left?'disabled':'')+'>+3</button>'+(p.dow===new Date().getDay()?'<button data-tv="skip" '+(skipped?'disabled':'')+'>Skip tonight</button>':'')+'<button data-tv="undo">Undo last</button>':'')+'</div>'+
 '<div class="mo-tv-manage"><label for="tv-show-select">'+days[p.dow]+' assigned show</label><select id="tv-show-select">'+all.map(y=>'<option value="'+esc(y.id)+'" '+(x?.id===y.id?'selected':'')+'>'+esc(y.title)+'</option>').join('')+'</select>'+
 (x?'<details><summary>Set where I left off / edit episodes</summary><p class="mo-muted">Starting an unfinished rewatch? Set the next episode; it will count earlier episodes as already watched.</p><div class="mo-tv-fields"><label>Season <select id="tv-start-season">'+c.map((n,i)=>'<option value="'+(i+1)+'" '+(i+1===pos.season?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><label>Next episode <select id="tv-start-episode"></select></label><button data-tv="set-start">Save position</button></div><label class="mo-count-label">Episodes in each season<input id="tv-episode-counts" value="'+c.join(', ')+'" aria-label="Episodes in each season" autocapitalize="off"></label><button data-tv="save-counts">Update episode counts</button><p class="mo-muted">Counts reflect known seasons through December 2026. For airing series, add new episodes as they are released.</p></details>':'')+'</div>';
}
function cardDays(db){var t=days.map(function(day,d){var x=db.library.find(y=>y.id===db.tvRotation[d]);var c=x?counts(x):[];var n=x?inferred(x,c):0;var p=c.length?position(c,n):{season:1,episode:1};return '<button class="mo-day-chip '+(d===(selectedDay===null?new Date().getDay():selectedDay)?'is-today':'')+'" data-tv-day="'+d+'"><span>'+day.slice(0,3)+'</span><strong>'+esc(x?.title||'Unassigned')+'</strong><small>'+(x?'S'+p.season+' E'+p.episode:'Choose')+'</small></button>';});return '<h3 class="mo-second-heading">Your weekly lineup</h3><p class="mo-muted">Each day keeps its show until you change it. Skips never change your episode.</p><div class="mo-day-grid">'+t.join('')+'</div>';}
function render(){if(!document.getElementById('mo-tv-tracker'))return;var p=current(),host=document.getElementById('mo-tv-tracker');host.innerHTML=showCard(p)+cardDays(p.db)+'<div id="tv-live-note" class="mo-muted" role="status"></div>';
 var sel=host.querySelector('#tv-start-season'),ep=host.querySelector('#tv-start-episode');if(sel&&ep){var fill=()=>{var p=current(),n=p.c[Number(sel.value)-1]||0,chosen=position(p.c,p.watched),v=Number(sel.value)===chosen.season?chosen.episode:1;ep.innerHTML=Array.from({length:n},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===v?'selected':'')+'>'+(i+1)+'</option>').join('');};sel.onchange=fill;fill();}
 poster(host);
}
function initLibrary(){var panel=document.getElementById('tv-panel');if(!panel)return;ensure();var h=document.createElement('section');h.id='mo-tv-tracker';h.className='mo-entertainment';h.setAttribute('aria-label','Daily TV watch tracker');panel.insertBefore(h,panel.firstChild);document.body.classList.add('mo-tracker-ready');
 h.addEventListener('click',function(e){var b=e.target.closest('[data-tv],[data-tv-day]');if(!b)return;if(b.dataset.tvDay!==undefined){var d=Number(b.dataset.tvDay);selectedDay=d;render();panel.querySelector('#mo-tv-tracker')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 var a=b.dataset.tv;if(a==='watch')logEpisodes(Number(b.dataset.n)||1);if(a==='skip')skip();if(a==='unskip')unskip();if(a==='undo')undo();if(a==='set-start')saveStartingPoint();if(a==='save-counts')saveCounts();});
 h.addEventListener('change',function(e){if(e.target.id==='tv-show-select')setShow(selectedDay===null?new Date().getDay():selectedDay,e.target.value);});render();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});window.addEventListener('mo:change',()=>{if(!document.hidden)render();});
}
function todayPanel(){var root=document.getElementById('app');if(!root)return;var p=current(),x=p.show,c=p.c,n=p.watched,pos=position(c,n);var film=window.MOMovie2027?.pick(new Date());var on2027=new Date().getFullYear()===2027;
 var holder=root.querySelector('#mo-today-entertainment');if(holder)return;
 var area=document.createElement('section');area.id='mo-today-entertainment';area.className='mo-today-entertainment';
 area.innerHTML='<p class="eyebrow">YOUR ENTERTAINMENT · ALREADY CHOSEN</p><div class="mo-today-picks"><a href="./pages/library.html?tab=tv" class="mo-today-pick"><span class="mo-pick-icon">📺</span><span><small>SHOW OF THE DAY · '+days[p.dow]+'</small><strong>'+esc(x?.title||'Your TV rotation')+'</strong><em>'+(x?(pos.done?'All known episodes watched':'Next: S'+pos.season+' E'+pos.episode+' · '+n+' logged'):'Choose a show')+'</em></span><b>↗</b></a><a href="./pages/library.html?tab=movies" class="mo-today-pick"><span class="mo-pick-icon">🍿</span><span><small>MOVIE OF THE WEEK'+(film&&on2027?' · WEEK '+film.week:'')+'</small><strong>'+esc(film?.title||'Your 2027 challenge')+'</strong><em>'+(on2027?'Your calendar week, not a random pick':'2027 starts January 1')+'</em></span><b>↗</b></a></div>';
 var hub=root.querySelector('.life-hub');if(!hub)return;var hero=root.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',area);else root.insertBefore(area,hub); 
}
function initToday(){var root=document.getElementById('app');if(!root)return;var scheduled=false;var draw=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;todayPanel();});};var observer=new MutationObserver(draw);observer.observe(root,{childList:true});draw();document.addEventListener('visibilitychange',()=>{if(!document.hidden){root.querySelector('#mo-today-entertainment')?.remove();draw();}});}
document.addEventListener('DOMContentLoaded',function(){if(document.getElementById('tv-panel'))initLibrary();if(document.getElementById('app')){ensure();initToday();}});
window.MOTV2027={counts:counts,position:position,seed:ensure,current:current};
})();