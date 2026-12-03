/* MO OS 3.0 Phase 1 — read-only weekly preview.
   Uses exactly the existing Today private routine localStorage key.
   Never writes or edits the routine or Today progress. */
(() => {
  'use strict';
  const KEY='mo-os-preview-private-week-v1';
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const loaded=document.getElementById('week-loaded');
  const missing=document.getElementById('week-not-imported');
  const grid=document.getElementById('week-day-grid');
  const detail=document.getElementById('week-detail');
  let week=null;
  try {
    const raw=JSON.parse(localStorage.getItem(KEY)||'null');
    const value=Array.isArray(raw)?raw:raw?.week;
    const fields=['theme','work','home','dinner','movement','hobby','extra'];
    if(Array.isArray(value)&&value.length===7 && value.every(day=>day && typeof day==='object'&&fields.every(key=>typeof day[key]==='string'&&day[key].length<160)&&['WFH','Office','Off'].includes(day.work))) week=value;
  } catch { /* Device storage may be unavailable or corrupt. */ }
  if(!week){missing.hidden=false;return;}
  loaded.hidden=false;
  let selected=new Date().getDay();
  const make=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!=null)node.textContent=text;return node;};
  for(let i=0;i<7;i++){
    const day=week[i];
    const button=make('button','v3-day-card');button.type='button';button.setAttribute('aria-pressed',String(i===selected));
    button.append(make('span','v3-day-name',days[i]),make('span','v3-day-theme',day.theme||'Your day'));
    button.addEventListener('click',()=>{selected=i;draw();});grid.appendChild(button);
  }
  function draw(){
    const day=week[selected];detail.replaceChildren();
    detail.appendChild(make('h2','',days[selected]+' · '+(day.theme||'Your day')));
    const dl=make('dl');
    const rows=[['Work',day.work],['Home',day.home],['Dinner theme',day.dinner],['Movement',day.movement],['Enjoyment',day.hobby],['Extra',day.extra||'Open time']];
    if(typeof day.personal==='string'&&day.personal)rows.push(['Personal focus',day.personal]);
    if(typeof day.homeTitle==='string'&&day.homeTitle)rows.push(['Household focus',day.homeTitle]);
    for(const [name,value] of rows){dl.append(make('dt','',name),make('dd','',value));}
    detail.appendChild(dl);
    [...grid.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
  }
  draw();
})();
