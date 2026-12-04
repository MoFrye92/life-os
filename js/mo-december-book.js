/* MO OS | User-confirmed December 2026 Book of the Month.
   Does not change 2027's twelve picks, reading progress or active-book status. */
(()=>{'use strict';
 const SELECTION='moos_bookshelf_december_2026_v1';
 const MIGRATION='moos_december_first_family_confirmed_v1';
 const seed=window.MO_BOOK_SEED||[];
 // This exact title already exists in the user's owned Audible collection.
 const book=seed.find(x=>x.title==='The First Family')||seed.find(x=>x.title==='First Family');
 if(!book)return;
 try{
  if(localStorage.getItem(MIGRATION)==='done')return;
  localStorage.setItem(SELECTION,book.id);
  localStorage.setItem(MIGRATION,'done');
  window.dispatchEvent(new Event('mo:december-book'));
 }catch(e){/* Leave saved reading data unchanged if storage is unavailable. */}
})();