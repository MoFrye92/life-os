/* MO OS maintenance: optional care plans, last done, and gentle next up. */
(()=>{'use strict';
const L=window.MOLife,$=id=>document.getElementById(id),hero=document.querySelector('.life-hero');
if(!L||!hero||!$('maintenance-tabs'))return;
const esc=L.esc;
const areas=['Grooming','Wellness','Appointments','Personal Resets'];
const examples=[['Undercut upkeep','Grooming'],['Stretch & mobility','Wellness'],['Dental check-in','Appointments'],['A quiet personal reset','Personal Resets']];
const day=L.date();
const safeDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'')?s:'';
const addDays=(d,n)=>{const a=new Date(d+'T12:00:00');a.setDate(a.getDate()+n);return [a.getFullYear(),String(a.getMonth()+1).padStart(2,'0'),String(a.getDate()).padStart(2,'0')].join('-')};
const list=()=>L.load().maintenance.items||[];
let category='All';
const panel=document.createElement('section');panel.className='mo-maintenance-dashboard';hero.after(panel);
panel.innerHTML='<div class="mo-page-hero"><span class="mo-kicker">CARE / NO GUILT</span><h2>Keep yourself good.</h2><p>Hair, wellness, appointments, and a reset when you need one. No streaks. No overdue shame.</p></div>'+
'<div class="mo-maintenance-stats" id="mo-care-stats"></div>'+
'<section class="life-panel" id="mo-apple-shortcuts"><div class="mo-panel-head"><div><span class="mo-kicker">APPLE SHORTCUTS · ONE TAP</span><h2>Open your phone apps.</h2></div></div><p class="life-muted">Set up these three exact shortcut names once on your iPhone. Then these buttons will run them directly.</p><div class="mo-feature-grid"><a class="mo-card mo-shortcut-card" href="shortcuts://run-shortcut?name=MO%20OS%20Movement"><strong>Movement</strong><small>Open Apple Fitness</small></a><a class="mo-card mo-shortcut-card" href="shortcuts://run-shortcut?name=MO%20OS%20Household"><strong>Household</strong><small>Apple Reminders</small></a><a class="mo-card mo-shortcut-card" href="shortcuts://run-shortcut?name=MO%20OS%20Appointment"><strong>Appointments</strong><small>Add to Apple Calendar</small></a></div><p class="life-hint">These open native Shortcuts. MO OS does not automatically read their data or sync completed items.</p></section>'+
'<div class="mo-panel-head" style="margin:22px 0 10px"><div><span class="mo-kicker">YOUR PERSONAL CARE</span><h2>What needs attention?</h2></div><button class="life-btn primary" id="mo-add-care">+ Add care</button></div>'+
'<div class="mo-care-categories" id="mo-care-categories"></div><div id="mo-care-list"></div>'+
'<section class="life-panel"><span class="mo-kicker">START SIMPLE</span><h2>Quick add an idea</h2><p class="life-muted">Optional ideas, not automatic obligations.</p><div class="mo-action-row" id="mo-care-suggestions"></div></section>'+
'<section class="life-panel"><span class="mo-kicker">APPLE CALENDAR HANDOFF</span><h2>Put it on the calendar.</h2><p class="life-muted">A dated care item can be exported as a calendar event. Your PWA does not automatically create reminders or send background alerts.</p><p class="life-hint">Upcoming reminders appear when you open MO OS.</p></section>'+
'<dialog class="life-modal" id="mo-care-dialog"><button type="button" class="life-btn tiny modal-close" id="mo-care-close">Close ✕</button><h2>Maintenance item</h2><form class="life-form" id="mo-care-form"><input type="hidden" id="mo-care-id"><div class="life-field wide"><label for="mo-care-title">What needs care?</label><input required id="mo-care-title" maxlength="140"></div><div class="life-field"><label for="mo-care-category">Area</label><select id="mo-care-category">'+areas.map(a=>'<option>'+a+'</option>').join('')+'</select></div><div class="life-field"><label for="mo-care-repeat">Repeat (optional)</label><select id="mo-care-repeat"><option value="0">No repeat</option><option value="7">Weekly</option><option value="14">Every 2 weeks</option><option value="21">Every 3 weeks</option><option value="30">About monthly</option><option value="90">About quarterly</option><option value="180">About 6 months</option><option value="365">About yearly</option></select></div><div class="life-field"><label for="mo-care-last">Last done (optional)</label><input type="date" id="mo-care-last"></div><div class="life-field"><label for="mo-care-next">Next appointment / date (optional)</label><input type="date" id="mo-care-next"></div><div class="life-field wide"><label for="mo-care-notes">Notes (optional)</label><textarea id="mo-care-notes" maxlength="1000" placeholder="Where, what to bring, or anything worth remembering"></textarea></div><button type="submit" class="life-btn primary">Save care item</button></form></dialog>';
const extras=document.createElement('details');extras.className='mo-care-legacy';extras.innerHTML='<summary>Additional daily care & reflections</summary>';
let cursor=panel.nextElementSibling;while(cursor&&cursor.id!=='notice'){const next=cursor.nextElementSibling;if(cursor.tagName==='DIALOG'&&cursor.id==='mo-care-dialog'){cursor=next;continue;}if(cursor.classList.contains('life-panel')||cursor.classList.contains('life-grid')||cursor.classList.contains('life-section')||cursor.id==='maintenance-tabs'){extras.append(cursor)}cursor=next}
panel.after(extras);
function due(x){const last=safeDate(x.lastDone),next=safeDate(x.nextDate);const n=Number(x.repeatDays)||0;return next||last&&n? (next||addDays(last,n)):next||''}
function status(x){const t=due(x);if(!t)return 'Whenever you like';if(x.snoozedUntil&&x.snoozedUntil>day)return 'Paused until '+x.snoozedUntil;if(t<day)return 'Ready when you are';if(t===day)return 'Available today';return 'Next: '+t}
function render(){const rows=list();const upcoming=rows.filter(x=>{const t=due(x);return t&&t<=addDays(day,14)&&(!x.snoozedUntil||x.snoozedUntil<=day)});
 $('mo-care-stats').innerHTML=[['Upcoming',upcoming.length],['Things I care for',rows.length],['Last-done notes',rows.filter(x=>x.lastDone).length]].map(([k,v])=>'<div class="mo-card"><strong class="mo-stat">'+v+'</strong><small>'+k+'</small></div>').join('');
 $('mo-care-categories').innerHTML=['All',...areas].map(a=>'<button type="button" data-care-filter="'+esc(a)+'" aria-pressed="'+(category===a)+'">'+esc(a)+'</button>').join('');
 const active=rows.filter(x=>category==='All'||x.category===category).sort((a,b)=>{const x=due(a)||'9999',y=due(b)||'9999';return x.localeCompare(y)});
 $('mo-care-list').innerHTML=active.length?active.map(x=>'<div class="mo-care-row"><div><span class="mo-eyebrow">'+esc(x.category||'Personal Resets')+'</span><h3>'+esc(x.title)+'</h3><p>'+esc(status(x))+(x.lastDone?' · Last done '+esc(x.lastDone):'')+'</p>'+(x.notes?'<small>'+esc(x.notes)+'</small>':'')+'</div><div class="mo-care-actions"><button class="life-btn primary tiny" data-care-done="'+esc(x.id)+'">✓ Done</button><button class="life-btn tiny" data-care-later="'+esc(x.id)+'">Not now</button><button class="life-btn tiny" data-care-edit="'+esc(x.id)+'">Edit</button>'+(due(x)?'<button class="life-btn tiny" data-care-cal="'+esc(x.id)+'">Calendar</button>':'')+'</div></div>').join(''):'<div class="life-empty">Nothing here yet. Add one thing you want to remember.</div>';
 const set=new Set(rows.map(x=>x.title.toLowerCase()));$('mo-care-suggestions').innerHTML=examples.filter(x=>!set.has(x[0].toLowerCase())).map(x=>'<button type="button" class="life-btn tiny" data-care-suggest="'+esc(x[0])+'">'+esc(x[0])+'</button>').join('')||'<p class="mo-faded">You already added these starters.</p>';
}
function open(id='',preset){const x=list().find(v=>v.id===id)||preset||{};const keys={id:'mo-care-id',title:'mo-care-title',category:'mo-care-category',repeatDays:'mo-care-repeat',lastDone:'mo-care-last',nextDate:'mo-care-next',notes:'mo-care-notes'};for(const [k,v]of Object.entries(keys))$(v).value=x[k]??(k==='category'?'Grooming':k==='repeatDays'?0:'');$('mo-care-dialog').showModal();}
$('mo-add-care').onclick=()=>open();$('mo-care-close').onclick=()=>$('mo-care-dialog').close();
$('mo-care-form').onsubmit=e=>{e.preventDefault();const id=$('mo-care-id').value||L.uid(),old=list().find(x=>x.id===id)||{};
 const item={...old,id,title:$('mo-care-title').value.trim().slice(0,140),category:$('mo-care-category').value,repeatDays:Number($('mo-care-repeat').value)||0,lastDone:$('mo-care-last').value,nextDate:$('mo-care-next').value,notes:$('mo-care-notes').value.trim().slice(0,1000)};
 if(!item.title)return;L.change(db=>{db.maintenance.items??=[];const i=db.maintenance.items.findIndex(x=>x.id===id);if(i<0)db.maintenance.items.push(item);else db.maintenance.items[i]=item});$('mo-care-dialog').close();render();}
function ics(x){const t=due(x);if(!t)return;const clean=s=>String(s||'').replace(/[\n\r;]/g,' ').replace(/,/g,'\\,');
 const next=addDays(t,1);const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MO OS//Personal Maintenance//EN','BEGIN:VEVENT','UID:'+x.id+'@mo-os','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
 'DTSTART;VALUE=DATE:'+t.replace(/-/g,''),'DTEND;VALUE=DATE:'+next.replace(/-/g,''),'SUMMARY:'+clean(x.title),'DESCRIPTION:'+clean(x.notes||'Personal maintenance from MO OS'),'END:VEVENT','END:VCALENDAR'];
 const blob=new Blob([lines.join('\r\n')],{type:'text/calendar'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mo-os-'+x.id+'.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
panel.addEventListener('click',e=>{
 const filter=e.target.closest('[data-care-filter]');if(filter){category=filter.dataset.careFilter;render();return}
 const suggest=e.target.closest('[data-care-suggest]');if(suggest){const item=examples.find(x=>x[0]===suggest.dataset.careSuggest);if(item)open('',{title:item[0],category:item[1]});return}
 const find=attr=>e.target.closest('['+attr+']')?.getAttribute(attr);
 const done=find('data-care-done'),later=find('data-care-later'),edit=find('data-care-edit'),cal=find('data-care-cal');
 if(edit){open(edit);return}
 if(cal){const x=list().find(x=>x.id===cal);if(x)ics(x);return}
 if(done||later){const id=done||later;L.change(db=>{const x=(db.maintenance.items||[]).find(v=>v.id===id);if(!x)return;if(done){x.lastDone=day;x.nextDate='';x.snoozedUntil='';}else x.snoozedUntil=addDays(day,7);});render();}
});
window.addEventListener('mo:change',()=>setTimeout(render,0));
render();
})();