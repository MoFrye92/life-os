/* MO OS game save v1 - no personal records included */
function emptySave(){return {schemaVersion:1,updatedAt:null,transactions:[],days:{},plans:{},goals:[],achievements:[],adventures:[],rules:[],rewards:[],season:null,periods:{}}}
function validate(s){
 const date=d=>typeof d==="string"&&/^\d{4}-\d\d-\d\d$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
 const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
 const str=x=>typeof x==="string"&&x.length<=2000;
 const fail=m=>{throw Error(m)};
 if(!obj(s)||s.schemaVersion!==1)fail("Unsupported game-save format.");
 if(s.updatedAt!==null&&(typeof s.updatedAt!=="string"||!Number.isFinite(Date.parse(s.updatedAt))))fail("Invalid save timestamp.");
 if(!Array.isArray(s.transactions)||s.transactions.length>10000)fail("Invalid transaction list.");
 const ids=new Set();let lp=0,xp=0;
 for(const t of s.transactions){
  if(!obj(t)||!str(t.id)||!t.id||ids.has(t.id)||!date(t.date)||!["earn","redeem","correction","opening"].includes(t.kind)||!Number.isSafeInteger(t.lp)||!Number.isSafeInteger(t.xp)||Math.abs(t.lp)>1000000||Math.abs(t.xp)>1000000||!str(t.title))fail("Invalid or duplicate transaction.");
  if(t.kind==="earn"&&(t.lp<0||t.xp<0)||t.kind==="redeem"&&(t.lp>=0||t.xp!==0)||t.kind==="opening"&&(t.lp<0||t.xp<0||ids.size>0))fail("Invalid transaction direction.");
  ids.add(t.id);lp+=t.lp;xp+=t.xp;
  if(lp<0||xp<0||!Number.isSafeInteger(lp)||!Number.isSafeInteger(xp))fail("Invalid negative balance.");
 }
 for(const k of ["days","plans","periods"])if(!obj(s[k]))fail("Missing "+k);
 for(const k of ["days","plans"])for(const [d,v] of Object.entries(s[k])){if(!date(d)||!obj(v))fail("Invalid dated "+k);for(const [key,val] of Object.entries(v)){if(k==="plans"&&key==="outfitPhoto"){if(typeof val!=="string"||val.length>160000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(val))fail("Invalid private outfit photo.");}else if(key==="completed"){if(!Array.isArray(val)||!val.every(str))fail("Invalid completed activities.");}else if(!str(val)&&val!==null)fail("Invalid daily field.");}}
 for(const [key,p] of Object.entries(s.periods)){if(!obj(p)||!str(key)||Object.values(p).some(v=>!str(v)&&!(Array.isArray(v)&&v.every(str))))fail("Invalid period plan.");}
 for(const k of ["goals","achievements","adventures","rules","rewards"])if(!Array.isArray(s[k])||s[k].length>2000||s[k].some(x=>!obj(x)))fail("Invalid "+k);
 for(const g of s.goals)if(!str(g.title)||(g.current!==null&&(!Number.isFinite(g.current)||g.current<0))||!Number.isFinite(g.target)||g.target<=0)fail("Invalid goal.");
 for(const r of s.rewards)if(!str(r.title)||!Number.isSafeInteger(r.cost)||r.cost<=0)fail("Invalid reward.");
 if(s.season!==null&&!obj(s.season))fail("Invalid season.");
 return s
}
function balances(s){return s.transactions.reduce((a,t)=>({lp:a.lp+t.lp,xp:a.xp+t.xp}),{lp:0,xp:0})}
function compatible(old,next){const m=new Map(next.transactions.map(t=>[t.id,t]));return old.transactions.every(t=>{const n=m.get(t.id);return n&&["id","date","kind","title","lp","xp"].every(k=>n[k]===t[k])})}
window.MOGame={emptySave,validate,balances,compatible};
