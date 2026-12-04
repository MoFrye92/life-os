/* MO OS crest-edition shared navigation and brand presence. No user data writes. */
(()=>{'use strict';
const shell=document.querySelector('.life-shell');if(!shell)return;
const file=location.pathname.split('/').pop();
const pages=[
 ['chapter-35.html','Chapter 35','chapter'],
 ['adventures.html','Adventures','adventures'],
 ['133-lifestyle.html','Travel 1-3-3','travel'],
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
const descriptions={
 'chapter-35.html':['Discovery & Rediscovery','Record your 2027 goals and progress. Movies, books, and shows are managed in My Library. Outings are managed in My Adventures.'],
 'adventures.html':['My Adventures','Pick a solo date or weekend adventure, choose a date, and mark it completed when you go. Your trips also appear in 1-3-3.'],
 '133-lifestyle.html':['Travel 1-3-3','Track one weekend adventure monthly, three out-of-state trips per quarter, and three international trips during 2027–2029.'],
 'studio.html':['The Studio','Creative Roulette for new ideas, the Workbench for active projects, and the Idea Vault for quick thoughts.'],
 'library.html':['My Library','Your daily TV rotation, movies, and active book. Open the Bookshelf to mark finished books or manage your 2027 list.'],
 'maintenance.html':['My Maintenance','Grooming, wellness, appointments, and personal resets. Optional repeats, last-done dates, and gentle upcoming reminders.'],
 'bookshelf.html':['My Bookshelf','Track your Audible collection, series, finished books and 2027 reading picks. Only one book is active at a time.']
};
const desc=descriptions[file]||descriptions[active];
if(desc){
 const context=document.createElement('div');context.className='mo-context';
 context.innerHTML='<strong>YOU ARE HERE · '+desc[0]+'</strong><p>'+desc[1]+'</p>';
 nav.after(context);
}
const footer=document.createElement('div');footer.className='mo-pledge';
footer.innerHTML='<b>REBEL</b> · INSPIRE · CREATE · EVOLVE <span aria-hidden="true">✧</span> <b>MO OS</b>';
const oldFoot=shell.querySelector('.life-foot');if(oldFoot)oldFoot.before(footer);else shell.append(footer);
})();