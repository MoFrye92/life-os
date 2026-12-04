/* MO OS Bookshelf — real covers via Open Library, only when title matches. */
(()=>{'use strict';
const KEY='moos_bookshelf_covers_v1';
let cache={};try{cache=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
const normalize=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const key=(t,a)=>normalize(t)+'|'+normalize(a);
const pending=new Set(),queue=[];let busy=0;
function write(){try{localStorage.setItem(KEY,JSON.stringify(cache))}catch(e){}}
async function lookup(t,a){const k=key(t,a);if(Object.prototype.hasOwnProperty.call(cache,k)){const old=cache[k];if(typeof old==='string'&&old)return old;if(old&&typeof old==='object'&&Date.now()-old.time<86400000)return old.url||'';}
try{
const query='https://openlibrary.org/search.json?title='+encodeURIComponent(t)+(a?'&author='+encodeURIComponent(a):'')+'&fields=title,author_name,cover_i&limit=8';
const res=await fetch(query,{mode:'cors'});if(!res.ok)throw Error('cover unavailable');
const docs=(await res.json()).docs||[];
const exact=docs.find(d=>normalize(d.title)===normalize(t)&&d.cover_i&&( !a || (d.author_name||[]).some(n=>normalize(n)===normalize(a)||normalize(n).includes(normalize(a))||normalize(a).includes(normalize(n)))));
const cover=exact?'https://covers.openlibrary.org/b/id/'+exact.cover_i+'-M.jpg':'';
cache[k]={url:cover,time:Date.now()};write();return cover;
}catch(e){return ''}
}
function fill(el,url){if(!el.isConnected||!url||el.querySelector('img'))return;const img=document.createElement('img');img.src=url;img.alt=el.dataset.title+' book cover';img.loading='lazy';img.decoding='async';img.onerror=()=>img.remove();el.append(img)}
async function process(){while(busy<3&&queue.length){let el=queue.shift();if(!el?.isConnected)continue;busy++;const t=el.dataset.title,a=el.dataset.author;lookup(t,a).then(url=>{if(url)document.querySelectorAll('.books-cover[data-title]').forEach(node=>{if(key(node.dataset.title,node.dataset.author)===key(t,a))fill(node,url)})}).finally(()=>{pending.delete(key(t,a));busy--;process()})}}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const el=entry.target,k=key(el.dataset.title,el.dataset.author);if(k in cache){const old=cache[k],url=typeof old==='string'?old:old?.url;if(url){fill(el,url);continue}if(old?.time&&Date.now()-old.time<86400000)continue}if(!pending.has(k)){pending.add(k);queue.push(el);process()}}},{rootMargin:'160px'}):null;
function enhance(root=document){root.querySelectorAll('.books-cover[data-title]:not([data-cover-ready])').forEach(el=>{el.dataset.coverReady='1';const k=key(el.dataset.title,el.dataset.author);if(k in cache && (typeof cache[k]==='string'?cache[k]:cache[k]?.url))fill(el,typeof cache[k]==='string'?cache[k]:cache[k]?.url);else if(observer)observer.observe(el);else if(!pending.has(k)){pending.add(k);queue.push(el);process()}})}
window.MOBookCovers={enhance};
})();