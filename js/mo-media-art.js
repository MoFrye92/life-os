/* MO OS media artwork, v1. TV: TVMaze CORS; films: Wikimedia pageimages (free + fair-use).
   Match the exact show title and prefer the page requested for film. No API keys. */
(()=>{'use strict';
const STORE='moos_media_art_v1',TTL=1000*60*60*24*12,NO_TTL=1000*60*60*18;
let cache={};try{cache=JSON.parse(localStorage.getItem(STORE)||'{}')||{}}catch{}
const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const jobs=[],waiting=new Map();let busy=0;
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(cache))}catch{}};
const safe=u=>/^https:\/\/(?:static\.tvmaze\.com|(?:upload|en)\.wikimedia\.org)\//i.test(String(u||''))?String(u):'';
async function imageFor(el){
 const kind=el.dataset.moMedia,title=el.dataset.title||'',wiki=el.dataset.wiki||'',year=el.dataset.year||'';
 if(!title)return '';
 if(kind==='show'){
  const r=await fetch('https://api.tvmaze.com/singlesearch/shows?q='+encodeURIComponent(title),{mode:'cors'});
  if(!r.ok)return '';
  const x=await r.json();
  return norm(x.name)===norm(title)?safe(x.image?.medium||x.image?.original):'';
 }
 if(kind==='movie' && wiki){
  const query=new URLSearchParams({action:'query',prop:'pageimages',titles:wiki,pithumbsize:'550',pilicense:'any',format:'json',origin:'*'});
  const r=await fetch('https://en.wikipedia.org/w/api.php?'+query.toString(),{mode:'cors'});
  if(!r.ok)return '';
  const page=Object.values((await r.json()).query?.pages||{})[0];
  const source=page?.thumbnail?.source;
  return page?.missing===undefined?safe(source):'';
 }
 return '';
}
function apply(el,url){if(!el.isConnected||!url||el.querySelector('img'))return;
 const img=document.createElement('img');
 img.src=url;img.alt=el.dataset.title+' '+(el.dataset.moMedia==='show'?'show poster':'movie poster');
 img.loading='lazy';img.decoding='async';img.className='mo-media-img';
 img.onerror=()=>img.remove();el.prepend(img);
}
function task(el){if(!el.isConnected)return;const key=[el.dataset.moMedia,el.dataset.wiki||'',norm(el.dataset.title),el.dataset.year||''].join('|');
 const old=cache[key];if(old&&Date.now()-old.t<(old.url?TTL:NO_TTL)){apply(el,old.url);return}
 if(waiting.has(key)){waiting.get(key).push(el);return}
 waiting.set(key,[el]);jobs.push({el,key});pump();
}
async function pump(){while(busy<3&&jobs.length){const {el,key}=jobs.shift();busy++;
 imageFor(el).then(url=>{cache[key]={url:url||'',t:Date.now()};save();for(const node of waiting.get(key)||[])apply(node,url)})
 .catch(()=>{}).finally(()=>{waiting.delete(key);busy--;pump()});
}}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting)continue;observer.unobserve(e.target);task(e.target)}},{rootMargin:'240px'}):null;
function enhance(root=document){root.querySelectorAll('[data-mo-media]:not([data-mo-art-ready])').forEach(el=>{
 el.dataset.moArtReady='1';if(observer)observer.observe(el);else task(el);
});}
window.MOMediaArt={enhance};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>enhance(),{once:true});else enhance();
})();