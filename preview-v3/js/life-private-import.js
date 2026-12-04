/* Private, on-device 2027 choices import. This source contains no user-specific choices. */
(()=>{'use strict';
 const L=window.MOLife;if(!L)return;
 const KEY='moos_private_choices_imported_v1';
 window.MOPrivate={
  imported:()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}},
  import:async(file)=>{
   if(!file||file.size>150000)throw Error('The selection file is too large.');
   const raw=JSON.parse(await file.text());
   if(raw.format!=='mo-os-private-2027-seed'||raw.version!==1||!Array.isArray(raw.media?.tv)||raw.media.tv.length>40)throw Error('This is not a valid 2027 choices file.');
   const shows=raw.media.tv.filter(x=>typeof x.title==='string'&&x.title.trim().length>0&&x.title.length<180);
   const imported=[];
   L.change(db=>{
    for(const x of shows){
     let existing=db.library.find(item=>item.type==='show'&&item.title.toLowerCase()===x.title.toLowerCase());
     if(!existing){existing={id:L.uid(),type:'show',title:x.title.trim(),status:'queue',season:1,episode:1,watchedEpisodes:0,rewatch:!!x.rewatch,newToMe:!x.rewatch};db.library.push(existing);}
     imported.push(existing);
    }
    // The seven assignments are proposed placements, not rigid requirements.
    const rotation=Array.isArray(raw.media.rotation)?raw.media.rotation.slice(0,7):[];
    const days=[1,2,3,4,5,6,0];
    rotation.forEach((title,i)=>{const found=imported.find(x=>x.title===title);if(found&&!db.tvRotation[String(days[i])])db.tvRotation[String(days[i])]=found.id;});
    const adventures=Array.isArray(raw.ideas?.travel)?raw.ideas.travel.slice(0,30):[];
    adventures.forEach(x=>{if(!x||typeof x.title!=='string'||x.title.length>160)return;
     const title=x.title.trim();if(!title||db.experiences.some(e=>e.title.toLowerCase()===title.toLowerCase()))return;
     const tags=[x.type==='weekend'?'weekend':'state-trip'];
     db.experiences.push({id:L.uid(),kind:'adventure',category:tags[0],type:tags[0],tags,title,status:'wishlist',date:'',state:/^[A-Z]{2}$/.test(x.state||'')?x.state:'',location:'',notes:String(x.notes||'').slice(0,700),company:'solo'});
    });
    const eventIdeas=Array.isArray(raw.ideas?.events)?raw.ideas.events.slice(0,30):[];
    eventIdeas.forEach(x=>{if(!x||typeof x.title!=='string'||x.title.length>160)return;
      const type=['concert','comedy','theater','sport','museum','local'].includes(x.type)?x.type:'local';
      const title=x.title.trim();if(!title||db.experiences.some(e=>e.title.toLowerCase()===title.toLowerCase()))return;
      db.experiences.push({id:L.uid(),kind:'adventure',type,category:type,tags:[type],title,status:'wishlist',date:'',location:'',state:'',notes:String(x.notes||'').slice(0,700)});
    });
    const rediscovery=Array.isArray(raw.ideas?.rediscovery)?raw.ideas.rediscovery.slice(0,30):[];
    rediscovery.forEach(name=>{if(typeof name!=='string'||!name.trim()||name.length>160)return;
      const title=name.trim();if(db.experiences.some(e=>e.category==='rediscovery'&&e.title.toLowerCase()===title.toLowerCase()))return;
      db.experiences.push({id:L.uid(),category:'rediscovery',tags:['rediscovery'],title,status:'wishlist',date:'',notes:'An interest to explore again, without a deadline.'});
    });
    db.settings.private2027Import=true;
   });
   try{localStorage.setItem(KEY,'1')}catch{}
   window.dispatchEvent(new CustomEvent('mo:personalized'));
   return `${imported.length} show choices and your experience ideas are ready. Your existing entries were kept.`;
  }
 };
 document.addEventListener('DOMContentLoaded',()=>{
  if(!['library.html','chapter-35.html'].includes(location.pathname.split('/').pop()))return;
  const host=document.querySelector('.life-hero');if(!host||document.getElementById('my-choices-import'))return;
  if(window.MOPrivate.imported())return;
  const section=document.createElement('section');section.className='personal-import';section.id='my-choices-import';
  section.innerHTML='<div><strong>Bring in your 2027 choices.</strong><p>One file imports your 12 planned TV shows and travel ideas. It stays on this phone, not on public GitHub.</p></div><label class="life-btn gold" for="choices-file">Load my choices</label><input type="file" id="choices-file" class="tail-visually-hidden" accept=".json,application/json"><p id="choices-status" role="status"></p>';
  host.insertAdjacentElement('afterend',section);
  section.querySelector('input').addEventListener('change',async e=>{
   try{const result=await window.MOPrivate.import(e.target.files[0]);section.querySelector('#choices-status').textContent=result;setTimeout(()=>location.reload(),500)}catch(err){section.querySelector('#choices-status').textContent=err.message||'Could not import that file.'}
  });
 });
})();
