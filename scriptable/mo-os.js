// MO OS companion v3.7 — keep installed script name "MO OS". No credentials or personal data included.
const WORLD="https://mofrye92.github.io/life-os/game.html";
const LAUNCH="scriptable:///run?scriptName=MO%20OS&world=1";
const CHAT="https://chatgpt.com/";
const VERSION="3.7";
const launch=route=>LAUNCH+"&route="+encodeURIComponent(route);
const shortcut=name=>"shortcuts://run-shortcut?name="+encodeURIComponent(name);
const REPO="MoFrye92/mo-os-save";
const TOKEN_KEY="mo-os-private-read-token-v1";
const CACHE="mo-os-game-save.json";
const fm=FileManager.local(), path=fm.joinPath(fm.documentsDirectory(),CACHE);
const c={bg:new Color("#121412"),panel:new Color("#293729"),sage:new Color("#A5B79C"),gold:new Color("#D9BF84"),ink:new Color("#F1F0E7")};
function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function readCache(){try{return JSON.parse(fm.readString(path))}catch{return null}}
function totals(s){if(!s||s.schemaVersion!==1||!Array.isArray(s.transactions))return null;let lp=0,xp=0;const ids=new Set();for(const t of s.transactions){if(!t.id||ids.has(t.id)||!Number.isSafeInteger(t.lp)||!Number.isSafeInteger(t.xp))return null;ids.add(t.id);lp+=t.lp;xp+=t.xp;if(lp<0||xp<0)return null}return {lp,xp}}
async function refresh(){
  if(!Keychain.contains(TOKEN_KEY))return {save:null,state:"Not connected"};
  let privateVerified=false;
  try{
    const headers={Authorization:"Bearer "+Keychain.get(TOKEN_KEY),Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
    const meta=new Request("https://api.github.com/repos/"+REPO);
    meta.headers=headers;meta.timeoutInterval=8;
    const repo=await meta.loadJSON();
    if(meta.response.statusCode!==200||repo.private!==true||repo.visibility!=="private")return {save:null,state:"Private access unavailable"};
    privateVerified=true;
    const r=new Request("https://api.github.com/repos/"+REPO+"/contents/game-save.json");
    r.headers={...headers,Accept:"application/vnd.github.raw+json"};r.timeoutInterval=8;
    const raw=await r.loadString();
    if([401,403,404].includes(r.response.statusCode))return {save:null,state:"Private access unavailable"};
    if(r.response.statusCode!==200)throw Error("Unable to read private save");
    const s=JSON.parse(raw);if(!totals(s)||!s.periods||!s.plans||!s.days)throw Error("Invalid save");
    const cached=readCache();
    if(cached?.updatedAt&&s.updatedAt&&Date.parse(s.updatedAt)<Date.parse(cached.updatedAt))throw Error("Older snapshot");
    fm.writeString(path,raw);
    return {save:s,state:"Refreshed"};
  }catch{return {save:privateVerified?readCache():null,state:"Offline / not refreshed"}}
}
function txt(stack,v,size,color,bold=false,lines=1){
  const t=stack.addText(String(v));t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);t.textColor=color;t.lineLimit=lines;t.minimumScaleFactor=0.72;return t
}
function button(row,title,url){
  const a=row.addStack();a.layoutVertically();a.backgroundColor=c.panel;a.cornerRadius=9;a.setPadding(6,8,6,8);a.url=url;txt(a,title,10,c.ink,true);return a
}
function privateLink(s,kind){
  const u=s?.periods?.links?.[kind];
  return typeof u==="string"&&/^https:\/\/chatgpt\.com\/(?:c\/[a-zA-Z0-9_-]+|g\/[a-zA-Z0-9_-]+\/c\/[a-zA-Z0-9_-]+)$/.test(u)?u:CHAT;
}
function dayData(s,d=new Date()){
  const key=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  const day=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d.getDay()];
  const r=(s?.periods?.routine?.[day]||"").split(" · ");
  const l=s?.periods?.library||{},saved=s?.plans?.[key]||{};
  const tv=(l.tvRotation||l.decemberTV||[]).find(x=>x.startsWith(day+" · "))?.split(" · ").slice(1).join(" · ");
  const book=key.startsWith("2026-12")?l.decemberBook:key.startsWith("2027-")?l.reading2027?.[d.getMonth()]?.split(" · ").slice(1).join(" · "):"";
  const sun=new Date(d);sun.setDate(sun.getDate()-sun.getDay());const wk=[sun.getFullYear(),String(sun.getMonth()+1).padStart(2,"0"),String(sun.getDate()).padStart(2,"0")].join("-");
  const movie=(l.movieWeekPlan||[]).find(x=>x.startsWith(wk+" · "))?.split(" · ").slice(1).join(" · ");
  const p={focus:r.length>=2?r[0]+" · "+r[1]:"",household:r[2],dinner:r[3],movement:r[4],enjoyment:r[5],extra:r[6],television:tv,book,...Object.fromEntries(Object.entries(saved).filter(([k,v])=>typeof v==="string"&&v.trim()))};
  return {key,day,p,movie:movie||"Pick in My Library",record:s?.days?.[key],office:d.getDay()===3||d.getDay()===4,weekend:d.getDay()===0||d.getDay()===6};
}
function currentBlock(d,info){
  const h=d.getHours()+d.getMinutes()/60,day=d.getDay();let rows;
  if(info.weekend)rows=[[0,"Rest"],[8,"Slow morning"],[10,"Home base"],[11,"Flexible time"],[day===6?13:16,"Personal time"],[17,"Dinner / personal time"],[19,"Unwind"],[21,"Wind down"]];
  else if(info.office)rows=[[0,"Rest"],[6,"Get ready for the office"],[8,"Office day"],[16,"Home base"],[17,"Dinner"],[18,"Personal time"],[21,"Wind down"]];
  else rows=[[0,"Rest"],[6,"Morning routine"],[8,"Work from home"],[16,"After-work reset"],[16.5,"Home base"],[17.5,"Dinner"],[18,"Personal time"],[21,"Wind down"]];
  let i=0;rows.forEach((r,j)=>{if(h>=r[0])i=j});
  return {now:rows[i][1],next:rows[i+1]?.[1]||"Rest"};
}
function level(s,xp){
  if(xp===null||xp===undefined)return "XP —";
  const rows=(s?.periods?.gameEconomy?.levels||[]).map(x=>x.split(" | ")).map(([n,t])=>[Number(n),t]).filter(x=>Number.isFinite(x[0])&&x[1]).sort((a,b)=>a[0]-b[0]);
  if(!rows.length)return xp+" XP";
  let i=0;rows.forEach((r,j)=>{if(xp>=r[0])i=j});return "LV "+String(i+1).padStart(2,"0")+" · "+xp+" XP";
}
function field(col,label,value,url){
  const a=col.addStack();a.layoutVertically();if(url)a.url=url;
  txt(a,label.toUpperCase(),8,c.sage,true);txt(a,value||"Not saved",12,c.ink,true);col.addSpacer(5);
}
function widget(result,family=config.widgetFamily||"large",d=new Date()){
  const w=new ListWidget();w.backgroundColor=c.bg;w.setPadding(12,13,12,13);w.url=launch("today");
  const s=result.save,b=totals(s),info=dayData(s,d),p=info.p,block=currentBlock(d,info);
  const head=w.addStack();head.centerAlignContent();txt(head,"MO OS.",20,c.ink,true);head.addSpacer();
  const points=head.addStack();points.layoutVertically();txt(points,b?b.lp+" LP":"LP —",14,c.gold,true);if(family!=="small")txt(points,level(s,b?.xp),9,c.sage,true);
  w.addSpacer(3);txt(w,d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}).toUpperCase()+" · "+(p.focus||"Today"),10,c.sage,true);
  w.addSpacer(5);const now=w.addStack();now.layoutVertically();now.backgroundColor=c.panel;now.cornerRadius=10;now.setPadding(6,8,6,8);now.url=launch("today");
  txt(now,s?"CURRENT TIME BLOCK":"CONNECT TO MO OS",8,c.gold,true);
  txt(now,s?block.now:"Open private connection",15,c.ink,true);
  if(s)txt(now,"Next · "+block.next,9,c.sage);
  if(family==="small"){w.addSpacer();txt(w,result.state,8,c.sage);w.refreshAfterDate=new Date(Date.now()+30*60*1000);return w}
  w.addSpacer(6);
  if(family==="large"){
    const grid=w.addStack(),left=grid.addStack();left.layoutVertically();left.size=new Size(0,0);
    field(left,"Fit Check",p.outfitTitle||p.outfit,launch("outfits"));
    field(left,"Dinner",p.dinner,launch("meals"));
    field(left,"Household",p.household,shortcut("MO OS Household"));
    field(left,"Extra",p.extra||"Optional reset",privateLink(s,"gamemaster"));
    grid.addSpacer(12);const right=grid.addStack();right.layoutVertically();
    field(right,"TV today",p.television,launch("tv-guide"));
    field(right,"Reading",p.book,launch("books"));
    field(right,"Movement",p.movement,shortcut("MO OS Movement"));
    field(right,"Enjoyment",p.enjoyment,privateLink(s,"studio"));
    const movie=w.addStack();movie.layoutVertically();movie.url=launch("movies");txt(movie,"MOVIE OF THE WEEK",8,c.gold,true);txt(movie,info.movie,12,c.ink,true);w.addSpacer(6);
  }else{
    const grid=w.addStack(),left=grid.addStack();left.layoutVertically();field(left,"Dinner",p.dinner,launch("meals"));grid.addSpacer(10);const right=grid.addStack();right.layoutVertically();field(right,"TV",p.television,launch("tv-guide"));
  }
  const links=w.addStack();button(links,"Today",launch("today"));links.addSpacer(5);button(links,"Game Master",privateLink(s,"gamemaster"));links.addSpacer(5);button(links,"Safe Mode",privateLink(s,"safemode"));
  w.addSpacer(3);const count=Array.isArray(info.record?.completed)?new Set(info.record.completed).size:null;
  txt(w,[result.state,count===null?"":count+" recorded activities"].filter(Boolean).join(" · "),8,c.sage);
  w.refreshAfterDate=new Date(Date.now()+30*60*1000);return w
}

async function connect(){const b=new Alert();b.title="Private connection";b.message="One-time read-only token, restricted to mo-os-save. Stored in iPhone Keychain only.";b.addSecureTextField("GitHub token","");b.addAction("Connect");b.addCancelAction("Cancel");if(await b.present()===0){const t=b.textFieldValue(0).trim();if(t)Keychain.set(TOKEN_KEY,t)}}
async function openWorld(route="world"){
  if(!Keychain.contains(TOKEN_KEY))await connect();
  const result=await refresh();
  const allowed=["today","world","game","library","tv-guide","movies","books","outfits","meals","routine","wallet","radar","save","safemode","house-maintenance","house-chores","house-admin"];
  if(!allowed.includes(route))route="today";
  const view=new WebView();await view.loadURL(WORLD+"?v="+VERSION+"#"+route);
  let ready=false;for(let i=0;i<20;i++){ready=await view.evaluateJavaScript("location.origin === 'https://mofrye92.github.io' && location.pathname === '/life-os/game.html' && typeof window.MOReceivePrivateSave === 'function'");if(ready)break;await new Promise(r=>Timer.schedule(250,false,r))}
  if(!ready)throw Error("Dashboard not available yet");
  if(result.save){const ok=await view.evaluateJavaScript("window.MOReceivePrivateSave("+JSON.stringify(result.save)+","+JSON.stringify(result.state)+")");if(!ok)throw Error("Private data validation failed")}
  await view.present(true)
}
if(config.runsInWidget){Script.setWidget(widget(await refresh()))}
else{
  try{
    if(args.queryParameters.world==="1")await openWorld(args.queryParameters.route||"world");
    else{
      const a=new Alert();a.title="MO OS";a.addAction("Open Today");a.addAction("Open My World");a.addAction("Open Game Master");a.addAction("Private connection");a.addAction("Preview large widget");a.addAction("Preview medium widget");a.addCancelAction("Close");
      const n=await a.presentSheet();
      if(n===0)await openWorld("today");if(n===1)await openWorld("world");
      if(n===2){const result=await refresh();Safari.open(privateLink(result.save,"gamemaster"))}
      if(n===3)await connect();if(n===4)await widget(await refresh(),"large").presentLarge();if(n===5)await widget(await refresh(),"medium").presentMedium();
    }
  }catch(err){const a=new Alert();a.title="MO OS connection";a.message=String(err.message||err);a.addAction("OK");await a.present()}
}

Script.complete();