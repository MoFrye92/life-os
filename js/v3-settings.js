/* MO OS v3 Phase 1: export only. No routine edits or data deletion. */
(()=>{'use strict';
const KEY='mo-os-preview-private-week-v1';
const status=document.getElementById('settings-status');
const button=document.getElementById('export-routine');
let raw=null;
try{raw=localStorage.getItem(KEY);}catch{}
if(!raw){status.textContent='No private routine stored in this browser. Import it from Today first.';button.disabled=true;return;}
try{
 const parsed=JSON.parse(raw);
 const week=Array.isArray(parsed)?parsed:parsed?.week;
 if(!Array.isArray(week)||week.length!==7)throw Error('Wrong shape');
 status.textContent='Your private Q1 routine is saved on this device.';
 button.addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(parsed,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download='MO-OS-private-routine-backup.json';
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });
}catch{status.textContent='Stored routine is unreadable. Reimport your private file from Today.';button.disabled=true;}
})();
