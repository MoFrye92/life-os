/* User-approved book swaps, applied once without clearing saved reading history. */
(()=>{'use strict';
const KEY='moos_bookshelf_v1',FLAG='moos_bookshelf_swaps_jun_oct_2027_v1';
try{
 if(localStorage.getItem(FLAG)==='done')return;
 const seed=window.MO_BOOK_SEED||[];
 const bookId=t=>seed.find(x=>x.title===t)?.id;
 const swaps=[
  ['Born a Crime','Finding Me'],
  ['A Simple Favor','10 Rules for the Perfect Murder']
 ];
 if(swaps.some(([a,b])=>!bookId(a)||!bookId(b)))return;
 const state=JSON.parse(localStorage.getItem(KEY)||'null');
 if(state&&Array.isArray(state.challenge)){
  let next=[...state.challenge];
  for(const [oldTitle,newTitle] of swaps){
   const oldId=bookId(oldTitle),newId=bookId(newTitle),idx=next.indexOf(oldId);
   if(idx>=0){if(next.includes(newId))next.splice(idx,1);else next[idx]=newId;}
  }
  state.challenge=next;
  localStorage.setItem(KEY,JSON.stringify(state));
 }
 localStorage.setItem(FLAG,'done');
}catch(e){/* Preserve existing saved state on error. */}
})();