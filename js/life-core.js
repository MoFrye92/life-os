/* MO OS Lifestyle Edition - Shared, private local records (v1).
 * Additive storage: does not read/write older MO OS keys.
 * Saved entries stay on this browser/device. This file contains public defaults only.
 */
(function(){
 'use strict';
 const KEY='moos_lifestyle_v1';
 const goals=[['movie','New-to-me movies',50],['book','Books',12],['show','Television shows',12],['new-state','New states',3],['solo','Solo dates',12],['weekend','Weekend adventures',12],['international','International trips',1],['skill','New skills',1]];
 const categories=[...goals.map(g=>g[0]),'food','restaurant','concert','comedy','theater','sport','museum','music','personal','rediscovery'];
 const labels=Object.fromEntries([...goals.map(g=>[g[0],g[1]]),['food','New food'],['restaurant','New restaurant'],['concert','Concert'],['comedy','Comedy show'],['theater','Theater'],['sport','Sporting event'],['museum','Museum'],['music','Music'],['personal','Personal experience'],['rediscovery','Rediscovery']]);
 const states={'AL':'Alabama','AK':'Alaska','AZ':'Arizona','AR':'Arkansas','CA':'California','CO':'Colorado','CT':'Connecticut','DE':'Delaware','FL':'Florida','GA':'Georgia','HI':'Hawaii','ID':'Idaho','IL':'Illinois','IN':'Indiana','IA':'Iowa','KS':'Kansas','KY':'Kentucky','LA':'Louisiana','ME':'Maine','MD':'Maryland','MA':'Massachusetts','MI':'Michigan','MN':'Minnesota','MS':'Mississippi','MO':'Missouri','MT':'Montana','NE':'Nebraska','NV':'Nevada','NH':'New Hampshire','NJ':'New Jersey','NM':'New Mexico','NY':'New York','NC':'North Carolina','ND':'North Dakota','OH':'Ohio','OK':'Oklahoma','OR':'Oregon','PA':'Pennsylvania','RI':'Rhode Island','SC':'South Carolina','SD':'South Dakota','TN':'Tennessee','TX':'Texas','UT':'Utah','VT':'Vermont','VA':'Virginia','WA':'Washington','WV':'West Virginia','WI':'Wisconsin','WY':'Wyoming'};
 const adventureTypes=['solo','local','weekend','food','photography','museum','concert','comedy','theater','sport','state-trip','international'];
 const adventureLabels=['Solo date','Local adventure','Weekend trip','Food experience','Photography outing','Museum / arts','Concert','Comedy','Theater','Sporting event','State travel','International travel'];
 const defaultDb=()=>({version:1,experiences:[],projects:[],library:[],tvRotation:{},settings:{goalYear:2027,targets:Object.fromEntries(goals.map(g=>[g[0],g[2]])),cycleStart:2027,statesVisited:{},countriesVisited:[],plans:{}},maintenance:{custom:[],checks:{},notes:[],intentions:[],water:{},smoking:{}}});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const uid=()=> typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
 const date=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 const month=(d)=>String(d||'').slice(0,7); const year=(d)=>String(d||'').slice(0,4);
 const validUrl=v=>{try{const u=new URL(String(v||''));return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
 const defaults=defaultDb();
 function load(){let raw;try{raw=JSON.parse(localStorage.getItem(KEY)||'null');}catch{};
   if(!raw||raw.version!==1||!Array.isArray(raw.experiences)||!Array.isArray(raw.projects)||!Array.isArray(raw.library))return defaultDb();
   return {...defaultDb(),...raw,settings:{...defaults.settings,...(raw.settings||{}),targets:{...defaults.settings.targets,...(raw.settings?.targets||{})}},maintenance:{...defaults.maintenance,...(raw.maintenance||{})},tvRotation:raw.tvRotation&&typeof raw.tvRotation==='object'?raw.tvRotation:{}};
 }
 let storageError='';
 function save(db){try{localStorage.setItem(KEY,JSON.stringify(db));storageError='';window.dispatchEvent(new CustomEvent('mo:change'));return true;}catch{storageError='Could not save on this device. Check storage settings and available space.';feedback(storageError);return false;}}
 function change(fn){const s=load();fn(s);save(s);return s;}
 function upsert(collection,entry){const id=entry.id||uid();change(db=>{const arr=db[collection];if(!Array.isArray(arr))return;const i=arr.findIndex(e=>e.id===id);const next={...entry,id};if(i>=0)arr[i]={...arr[i],...next};else arr.push(next);});return id;}
 function remove(collection,id){change(db=>{db[collection]=db[collection].filter(x=>x.id!==id);if(collection==='library'){for(const [day,val]of Object.entries(db.tvRotation))if(val===id)delete db.tvRotation[day];db.experiences=db.experiences.filter(x=>x.sourceId!==id);}if(collection==='experiences'){for(const [key,val]of Object.entries(db.settings.plans||{}))if(val===id)delete db.settings.plans[key];}});}
 // A single experience may satisfy several targets via tags. No second record is created.
 function match(x,tag){return x.category===tag||Array.isArray(x.tags)&&x.tags.includes(tag);}
 function completed(db,tag,yr){return db.experiences.filter(x=>x.status==='completed'&&year(x.date)===String(yr)&&match(x,tag));}
 function goalCount(db,tag,yr){const matches=completed(db,tag,yr);if(tag==='new-state')return new Set(matches.map(x=>x.state).filter(Boolean)).size;return matches.length;}
 function syncLibrary(item){change(db=>{db.experiences=db.experiences.filter(x=>x.source!=='library'||x.sourceId!==item.id);
   const tag=item.type==='movie'?'movie':item.type==='book'?'book':item.type==='show'?'show':'';
   if(item.status==='completed'&&tag&&(tag==='book'?!item.readBefore2027:!!item.newToMe)){db.experiences.push({id:'lib-'+item.id,source:'library',sourceId:item.id,category:tag,tags:[tag],title:item.title,status:'completed',date:item.completedDate||date(),notes:item.notes||'',rating:item.rating||'',location:'',state:'',country:''});}
 });}
 const opts=(items,selected='')=>items.map(([v,l])=>`<option value="${esc(v)}" ${String(selected)===String(v)?'selected':''}>${esc(l)}</option>`).join('');
 const btn=(txt,action,id='',css='')=>`<button type="button" class="${css}" data-action="${esc(action)}" ${id?`data-id="${esc(id)}"`:''}>${esc(txt)}</button>`;
 const noData=(s='Nothing added yet. Start with one idea.')=>`<div class="life-empty">${esc(s)}</div>`;
 function feedback(message){const e=document.getElementById('notice');if(e){e.textContent=message||storageError;e.hidden=!(message||storageError);}}
 function getForm(form){return Object.fromEntries(new FormData(form).entries());}
 const fileDownload=(name,obj)=>{const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500);};
 window.MOLife={KEY,goals,categories,labels,states,adventureTypes,adventureLabels,defaultDb,esc,uid,date,month,year,validUrl,load,save,change,upsert,remove,match,completed,goalCount,syncLibrary,opts,btn,noData,feedback,getForm,fileDownload};
})();
