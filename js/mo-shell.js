/* MO OS crest-edition shared navigation and brand presence. No user data writes. */
(()=>{'use strict';
const shell=document.querySelector('.life-shell');if(!shell)return;
const file=location.pathname.split('/').pop();
const pages=[
 ['chapter-35.html','Chapter 35','chapter'],
 ['adventures.html','Adventures','adventures'],
 ['133-lifestyle.html','1-3-3 Lifestyle','travel'],
 ['studio.html','The Studio','studio'],
 ['library.html','My Library','library'],
 ['maintenance.html','Maintenance','maintenance']
];
const active=file==='bookshelf.html'?'library.html':file;
const current=pages.find(x=>x[0]===active);
if(!current)return;
document.body.dataset.moPage=current[2];
const bar=document.createElement('div');bar.className='mo-brandline';
bar.innerHTML='<span>MO OS / THE CREST EDITION</span> &nbsp; Built Different. Together.';
const top=shell.querySelector('.life-top');if(top)top.after(bar);
const nav=document.createElement('nav');nav.className='mo-module-nav';nav.setAttribute('aria-label','MO OS lifestyle pages');
nav.innerHTML=pages.map(([url,label])=>'<a href="./'+url+'"'+(url===active?' aria-current="page"':'')+'>'+label+'</a>').join('');
const lead=shell.querySelector('.life-lead');if(lead)lead.after(nav);else bar.after(nav);
const footer=document.createElement('div');footer.className='mo-pledge';
footer.innerHTML='<b>REBEL</b> · INSPIRE · CREATE · EVOLVE <span aria-hidden="true">✧</span> <b>MO OS</b>';
const oldFoot=shell.querySelector('.life-foot');if(oldFoot)oldFoot.before(footer);else shell.append(footer);
})();