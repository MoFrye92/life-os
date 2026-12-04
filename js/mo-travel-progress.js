/* 1-3-3 goals: 1 monthly, 3 out of state each quarter, 3 international in 2027–2029. */
(()=>{'use strict';
const L=window.MOLife,$=id=>document.getElementById(id);
if(!$('travel-months')||!L)return;
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const tag=(x,t)=>(x.tags||[]).includes(t)||x.type===t;
const isScheduled=x=>x.status==='planned'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date||'');
const isDone=x=>x.status==='completed'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date||'');
const isYear=(x,yr)=>String(x.date||'').slice(0,4)===String(yr);
const stateTrip=x=>((x.state&&x.state!=='NJ')||(tag(x,'state-trip')&&!x.state&&x.country&&x.country!=='United States'))&&!(tag(x,'international')&&x.country&&x.country!=='United States');
function render(){
 const yr=Number($('travel-year')?.value)||2027,all=L.load().experiences;
 const adventures=all.filter(x=>Array.isArray(x.tags)&&x.tags.some(t=>['weekend','state-trip','international'].includes(t)));
 const completed=adventures.filter(isDone),scheduled=adventures.filter(isScheduled);
 $('travel-months').innerHTML=months.map((name,i)=>{
  const date=String(yr)+'-'+String(i+1).padStart(2,'0');
  const done=completed.filter(x=>x.date.startsWith(date)&&tag(x,'weekend')),next=scheduled.filter(x=>x.date.startsWith(date)&&tag(x,'weekend'));
  const state=done.length?'Complete':next.length?'Scheduled':'Open';
  return '<div class="life-month"><span class="mo-eyebrow">'+name+'</span><div class="mo-stat">'+done.length+' <small>/ 1</small></div>'+
   '<small>'+state+' · '+next.length+' scheduled</small>'+(done[0]?'<small>✓ '+L.esc(done[0].title)+'</small>':next[0]?'<small>→ '+L.esc(next[0].title)+'</small>':'')+
   '<a class="life-btn tiny" href="./adventures.html?'+(yr===2027&&i<3?'board=':'month=')+date+'">Pick adventure ↗</a></div>';
 }).join('');
 $('travel-quarters').innerHTML=Array.from({length:4},(_,i)=>{
  const quarter=x=>Math.ceil(Number(String(x.date).slice(5,7))/3)===i+1;
  const done=completed.filter(x=>isYear(x,yr)&&quarter(x)&&stateTrip(x)),planned=scheduled.filter(x=>isYear(x,yr)&&quarter(x)&&stateTrip(x));
  return '<div class="life-card"><span class="mo-eyebrow">QUARTER '+(i+1)+'</span><div class="mo-stat">'+done.length+' <small>/ 3</small></div>'+
  '<small>'+planned.length+' scheduled · '+done.length+' completed</small><div class="life-progress"><span style="width:'+Math.min(100,done.length/3*100)+'%"></span></div>'+
  '<a class="life-btn tiny" href="./adventures.html">Find an out-of-state trip ↗</a></div>';
 }).join('');
 const start=2027,end=2029;const inCycle=x=>Number(String(x.date||'').slice(0,4))>=start&&Number(String(x.date||'').slice(0,4))<=end;
 const abroad=x=>tag(x,'international')&&x.country&&x.country!=='United States'&&x.country!=='USA';
 const doneIntl=completed.filter(x=>inCycle(x)&&abroad(x)),planIntl=scheduled.filter(x=>inCycle(x)&&abroad(x));
 const cycles=$('cycle-start');if(cycles){cycles.value=start;cycles.disabled=true;cycles.setAttribute('aria-label','International travel cycle fixed at 2027–2029');}
 const cycleLabel=cycles?.closest('label');const text=cycleLabel?.querySelector('span');if(text)text.textContent='Locked first cycle';
 $('cycle-visual').innerHTML='<div class="mo-travel-cycle"><span class="mo-kicker">2027 — 2029</span><div class="mo-stat">'+doneIntl.length+' <small>/ 3 international adventures</small></div>'+
 '<p class="life-muted">'+planIntl.length+' scheduled · '+doneIntl.length+' completed</p>'+
 '<div class="life-progress"><span style="width:'+Math.min(100,doneIntl.length/3*100)+'%"></span></div>'+
 '<p class="life-hint">One trip can also count toward another qualifying goal. This is a three-year target, not three trips every year.</p></div>';
}
window.addEventListener('mo:change',()=>setTimeout(render,0));
$('travel-year')?.addEventListener('change',()=>setTimeout(render,0));
render();
})();