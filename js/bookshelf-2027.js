/* Apply the user's confirmed previous reads and 2027 twelve-book plan exactly once.
   Runs after books-data.js, before bookshelf.js. Keeps other book progress and notes. */
(()=>{
'use strict';
const KEY='moos_bookshelf_v1',MIGRATION='moos_bookshelf_2027_confirmed_v1';
if(localStorage.getItem(MIGRATION)==='done')return;
const seed=window.MO_BOOK_SEED||[];
const id=title=>seed.find(x=>x.title===title)?.id;
const plan=[
'Why Am I Like This?',
'The Wedding People',
'Welcome to AuDHD',
"How Y'all Doing?",
'Finlay Donovan Is Killing It',
'Born a Crime',
'Worthy',
'Black Girls Must Die Exhausted',
'Think Faster, Talk Smarter',
'A Simple Favor',
'Black AF History',
'I Will Teach You to Be Rich'
];
const read=['The Next Conversation','My Sister, the Serial Killer','The Let Them Theory'];
if(!plan.every(id)||!read.every(id))return;
try{
 const stored=JSON.parse(localStorage.getItem(KEY)||'null');
 const db=stored&&typeof stored==='object'?stored:{overrides:{},extras:[],challenge:[]};
 if(!db.overrides||typeof db.overrides!=='object')db.overrides={};
 if(!Array.isArray(db.extras))db.extras=[];
 // The user explicitly approved this 12-title plan, replacing the prior starter picks.
 db.challenge=plan.map(id);
 for(const title of read){
  const bookId=id(title),old=db.overrides[bookId]||{};
  db.overrides[bookId]={...old,status:'completed',completedDate:'',readBefore2027:true};
 }
 localStorage.setItem(KEY,JSON.stringify(db));
 const core=window.MOLife;
 if(core?.change){
  core.change(legacy=>{
   if(!Array.isArray(legacy.library))return;
   for(const title of read){
    let book=legacy.library.find(x=>x.type==='book'&&String(x.title||'').toLowerCase()===title.toLowerCase());
    if(!book){book={id:core.uid(),type:'book',title,status:'completed',completedDate:'',progress:100};legacy.library.push(book);}
    else {book.status='completed';book.completedDate='';book.progress=100;}
   }
   if(Array.isArray(legacy.experiences))legacy.experiences=legacy.experiences.filter(x=>!(x.category==='book'&&read.some(t=>String(x.title||'').toLowerCase()===t.toLowerCase())));
  });
 }
 localStorage.setItem(MIGRATION,'done');
}catch(e){/* Never discard a person's existing saved progress if storage is unavailable. */}
})();