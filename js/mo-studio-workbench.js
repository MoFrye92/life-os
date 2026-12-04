/* The Studio: three distinct actions — Roulette, Workbench, Idea Vault. */
(()=>{'use strict';
const L=window.MOLife,host=document.querySelector('.life-shell'),anchor=document.getElementById('hobby-tiles');
if(!L||!anchor)return;
const KEY='moos_studio_vault_v1',esc=L.esc,$=id=>document.getElementById(id);
function load(){try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
let ideas=load();
const front=document.createElement('section');front.className='mo-studio-front';
const oldHero=host.querySelector('.life-hero');oldHero?.after(front);
front.innerHTML='<div class="mo-page-hero"><span class="mo-kicker">CREATE / NO PRESSURE</span><h2>Make something.</h2><p>Find one idea, pick up your project, or capture the thought before it disappears.</p></div>'+
'<div class="mo-feature-grid"><button class="mo-card mo-studio-shortcut" id="mo-studio-roulette" type="button"><span>✳</span><strong>Creative Roulette</strong><small>Give me one thing to make.</small></button>'+
'<button class="mo-card mo-studio-shortcut" id="mo-studio-bench-link" type="button"><span>▤</span><strong>The Workbench</strong><small>Continue exactly where I left off.</small></button>'+
'<button class="mo-card mo-studio-shortcut" id="mo-studio-vault-link" type="button"><span>✦</span><strong>The Idea Vault</strong><small>Capture it without committing.</small></button></div>'+
'<section class="life-panel" id="mo-studio-workbench"><div class="mo-panel-head"><div><span class="mo-kicker">THE WORKBENCH</span><h2>Pick up where you left off.</h2></div><button class="life-btn tiny" type="button" id="mo-studio-add-project">+ Project</button></div><div id="mo-studio-projects"></div></section>'+
'<section class="life-panel" id="mo-studio-vault"><div class="mo-panel-head"><div><span class="mo-kicker">THE IDEA VAULT</span><h2>Save a spark.</h2></div><span class="life-small" id="mo-idea-count"></span></div><form id="mo-idea-form" class="mo-idea-form"><label class="visually-hidden" for="mo-idea-text">New creative idea</label><input type="text" id="mo-idea-text" maxlength="180" required placeholder="A photo, a build, a random thought…"><button class="life-btn primary" type="submit">+ Add</button></form><div id="mo-idea-list"></div></section>';
const creative=anchor.closest('.life-panel'); // hobby detail itself; leave existing selected-hobby tool available
const oldGrid=oldHero?.nextElementSibling===front?front.nextElementSibling:null;
if(oldGrid?.classList.contains('life-grid')){const extra=document.createElement('details');extra.className='mo-extra-tools';extra.innerHTML='<summary>More creative tools</summary>';oldGrid.before(extra);extra.append(oldGrid)}
function render(){const items=L.load().projects.filter(x=>x.status==='active'||x.status==='paused');
 $('mo-studio-projects').innerHTML=items.length?items.map(x=>'<div class="mo-work-row"><div><strong>'+esc(x.title)+'</strong><small>'+esc(x.hobby||'Creative')+' · '+(x.status==='active'?'In progress':'Paused')+'</small><p>'+(x.nextStep?'<b>Next: </b>'+esc(x.nextStep):'Add your next step so future-you knows where to begin.')+'</p></div><div class="mo-action-row"><button class="life-btn tiny" data-action="edit" data-id="'+esc(x.id)+'">Open</button><button class="life-btn tiny" data-mo-project="'+esc(x.id)+'" data-stage="'+(x.status==='active'?'paused':'active')+'">'+(x.status==='active'?'Pause':'Resume')+'</button></div></div>').join(''):'<p class="mo-faded">Nothing active yet. Pick a prompt or create a project whenever you feel ready.</p>';
 $('mo-idea-count').textContent=ideas.length+' ideas';
 $('mo-idea-list').innerHTML=ideas.length?ideas.slice().reverse().map(x=>'<div class="mo-work-row"><div><strong>'+esc(x.text)+'</strong></div><div class="mo-action-row"><button type="button" class="life-btn tiny" data-promote="'+esc(x.id)+'">Make project</button><button type="button" class="life-btn tiny" data-remove-idea="'+esc(x.id)+'" aria-label="Remove idea">Remove</button></div></div>').join(''):'<p class="mo-faded">Good ideas can stay ideas. Add them here and move on.</p>';
}
$('mo-studio-roulette').onclick=()=>{$('create-button')?.click();$('creative-result')?.scrollIntoView({behavior:'smooth',block:'center'})};
$('mo-studio-bench-link').onclick=()=>$('mo-studio-workbench')?.scrollIntoView({behavior:'smooth',block:'start'});
$('mo-studio-vault-link').onclick=()=>{$('mo-studio-vault')?.scrollIntoView({behavior:'smooth',block:'start'});$('mo-idea-text')?.focus()};
$('mo-studio-add-project').onclick=()=>$('new-project')?.click();
$('mo-idea-form').onsubmit=e=>{e.preventDefault();const text=$('mo-idea-text').value.trim();if(!text)return;ideas.push({id:L.uid(),text:text.slice(0,180),added:L.date()});try{localStorage.setItem(KEY,JSON.stringify(ideas))}catch(err){return alert('Could not save on this device.')} $('mo-idea-text').value='';render()};
front.addEventListener('click',e=>{
 const step=e.target.closest('[data-mo-project]');if(step){L.change(db=>{const p=db.projects.find(x=>x.id===step.dataset.moProject);if(p)p.status=step.dataset.stage});render();return}
 const del=e.target.closest('[data-remove-idea]');if(del){ideas=ideas.filter(x=>x.id!==del.dataset.removeIdea);localStorage.setItem(KEY,JSON.stringify(ideas));render();return}
 const promote=e.target.closest('[data-promote]');if(promote){const v=ideas.find(x=>x.id===promote.dataset.promote);if(!v)return;L.upsert('projects',{title:v.text,hobby:'Crafts',status:'active',progress:0,notes:'Captured in the Idea Vault',nextStep:'Choose a creative lane and the first small step.'});ideas=ideas.filter(x=>x.id!==v.id);localStorage.setItem(KEY,JSON.stringify(ideas));render();$('mo-studio-workbench')?.scrollIntoView({block:'start',behavior:'smooth'});}
});
window.addEventListener('mo:change',()=>setTimeout(render,0));
render();
})();