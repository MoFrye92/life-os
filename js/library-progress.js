/* MO OS Library: local canonical progress, using the existing Chapter 35 store. */
(()=>{
"use strict";
const L=window.MOLife,KEY="mediaLibraryV1",BOOK_KEY="moos_bookshelf_v1";
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const TV=["The Residence","The Good Doctor","The Blacklist","Law & Order: Special Victims Unit","How to Get Away with Murder","Scandal","The Hunting Wives"];
const QUEUE=["Game of Thrones","The Handmaid's Tale","Matlock","Will Trent","It's Always Sunny in Philadelphia","Tracker","Paradise","The Big Bang Theory","Abbott Elementary","This Is Us","The Rookie","9-1-1"];
const BOOKS=["The First Family","Why Am I Like This?","The Wedding People","Welcome to AuDHD","How Y'all Doing?","Finlay Donovan Is Killing It","Finding Me","Worthy","Black Girls Must Die Exhausted","Think Faster, Talk Smarter","10 Rules for the Perfect Murder","Black AF History","I Will Teach You to Be Rich"];
const READ=["The Next Conversation","My Sister, the Serial Killer","The Let Them Theory"];
const norm=s=>String(s||"").normalize("NFKD").replace(/[’']/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/^law order svu$/,"law order special victims unit");
const json=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
const films=()=>window.MO_CURATED?.movies||[];
const seed=()=>window.MO_BOOK_SEED||[];
const reserve=[
["Black Film","The Last Black Man in San Francisco",2019,"A man fights to hold onto his childhood home in a changing city."],
["Black Film","Miss Juneteenth",2020,"A former pageant winner prepares her daughter for the same competition."],
["Black Film","The Blackening",2022,"Friends on a getaway face a killer who tests their horror-movie knowledge."],
["Black Film","Beyond the Lights",2014,"A rising singer struggles to define her own life."],
["Black Film","A Thousand and One",2023,"A mother and son build a life together in New York."],
["Animation & Anime","The Breadwinner",2017,"A young Afghan girl disguises herself to support her family."],
["Animation & Anime","Wolfwalkers",2020,"A hunter's daughter befriends a girl with a mysterious connection to wolves."],
["Animation & Anime","The Tale of the Princess Kaguya",2013,"A magical young woman faces the expectations of court life."],
["Animation & Anime","Mary and Max",2009,"Two unlikely pen pals build a friendship across continents."],
["Animation & Anime","Kubo and the Two Strings",2016,"A young storyteller sets out on a magical quest."],
["Queer Film","Saving Face",2004,"A surgeon balances romance and family expectations."],
["Queer Film","The Incredibly True Adventure of Two Girls in Love",1995,"Two teenagers from different worlds fall in love."],
["Queer Film","The Miseducation of Cameron Post",2018,"A teenager finds friendship and solidarity at a conversion therapy center."],
["Queer Film","Pride",2014,"LGBTQ activists support striking miners in 1980s Britain."],
["Queer Film","The World to Come",2020,"Two women find intimacy and connection on the American frontier."],
["Romance","Sylvie's Love",2020,"A romance blossoms between a saxophonist and an aspiring television producer."],
["Romance","Love at First Sight",2023,"Two strangers meet on a flight and struggle to reconnect."],
["Romance","Plus One",2019,"Two friends attend a summer of weddings together."],
["Romance","The Lunchbox",2013,"A misdelivered lunch leads to an unexpected correspondence."],
["Romance","Enough Said",2013,"A divorced massage therapist navigates a complicated new relationship."],
["Cult Classics","Drop Dead Gorgeous",1999,"A mockumentary follows a small-town beauty pageant."],
["Cult Classics","Heathers",1988,"A student navigates a darkly comic high-school clique."],
["Cult Classics","Death Becomes Her",1992,"Two rivals pursue eternal youth with disastrous consequences."],
["Cult Classics","The Craft",1996,"Four teenagers discover the consequences of witchcraft."],
["Cult Classics","The Rocky Horror Picture Show",1975,"A stranded couple encounters an eccentric mansion full of surprises."],
["Action","Atomic Blonde",2017,"A spy navigates double crosses in Cold War Berlin."],
["Action","The Raid",2011,"A police team fights its way through a fortified apartment building."],
["Action","Widows",2018,"Four women plan a heist after their husbands' deaths."],
["Action","Baby Driver",2017,"A getaway driver tries to escape his criminal obligations."],
["Action","The Fall Guy",2024,"A stunt performer investigates a missing movie star."],
["Mystery & Thriller","The Invisible Guest",2016,"A businessman reconstructs events surrounding a murder accusation."],
["Mystery & Thriller","A Simple Favor",2018,"A blogger investigates the disappearance of her glamorous friend."],
["Mystery & Thriller","Missing",2023,"A teenager searches digitally for her missing mother."],
["Mystery & Thriller","The Gift",2015,"An acquaintance disrupts a couple's seemingly perfect life."],
["Mystery & Thriller","Decision to Leave",2022,"A detective develops a complicated bond with a suspect."],
["Documentaries","Crip Camp",2020,"A summer camp helps spark a disability rights movement."],
["Documentaries","The Janes",2022,"Activists recount an underground abortion care network."],
["Documentaries","Disclosure",2020,"Trans artists examine representation in film and television."],
["Documentaries","20 Feet from Stardom",2013,"Backup singers share stories of life behind the spotlight."],
["Documentaries","The Biggest Little Farm",2018,"A couple attempts to build a sustainable farm."],
["Comedy","The Heat",2013,"Two mismatched law enforcement officers investigate a drug operation."],
["Comedy","Barb and Star Go to Vista Del Mar",2021,"Two friends embark on a bizarre beach vacation."],
["Comedy","Theater Camp",2023,"The staff of a struggling theater camp try to keep it afloat."],
["Comedy","Quiz Lady",2023,"Sisters reunite for a chaotic game-show adventure."],
["Comedy","Book of Love",2022,"A novelist discovers his book has been radically rewritten for a new audience."],
["Music & Musicals","Sing Street",2016,"A Dublin teenager forms a band to impress a girl."],
["Music & Musicals","Hedwig and the Angry Inch",2001,"A rock singer tells the story of identity and heartbreak."],
["Music & Musicals","Hairspray",2007,"A teenager pursues a dance-show dream while confronting segregation."],
["Music & Musicals","Once",2007,"Two musicians write songs together in Dublin."],
["Music & Musicals","Jingle Jangle: A Christmas Journey",2020,"A young inventor helps restore her grandfather's confidence."]
].map(([genre,title,year,description],i)=>({id:"reserve-"+i,genre,title,year,description,wiki:title}));
function find(db,type,title){return db.library.find(x=>x.type===type&&norm(x.title)===norm(title))}
function put(db,type,title,fields={}){let x=find(db,type,title);if(!x){x={id:L.uid(),type,title,status:"queue",...fields};db.library.push(x)}else for(const [k,v] of Object.entries(fields))if(x[k]===undefined||x[k]===null||x[k]==="")x[k]=v;return x}
const get=(db,id)=>db.library.find(x=>x.id===id);
const excluded=x=>!x||["seen","not-interested"].includes(x.status)||(x.status==="completed"&&(!x.newToMe||!String(x.completedDate||"").startsWith("2027")));
function refill(db,st){const list=st.roster;const used=new Set(list);for(let i=0;i<list.length;i++){const old=get(db,list[i]);if(!excluded(old))continue;const candidate=[...reserve.filter(x=>x.genre===old?.genre),...reserve,...films()].find(m=>{const v=find(db,"movie",m.title);return !v||(!used.has(v.id)&&!excluded(v)&&v.status!=="completed"&&!v.comfort&&!["comfort","favorite"].includes(v.status))});if(candidate){const next=put(db,"movie",candidate.title,{...meta(candidate),newToMe:true,fromCurated:true});used.add(next.id);list[i]=next.id}}}
function meta(m){return {genre:m.genre,year:m.year,wiki:m.wiki||m.title,description:m.description||window.MOFilmDescriptions?.[m.id]||"",catalogId:m.id}}
function syncExperience(db,x){const tag=x.type==="show"?"show":x.type;const eligible=x.status==="completed"&&!!x.completedDate&&(tag==="book"?!x.readBefore2027:!!x.newToMe);if(!eligible)return;const old=db.experiences.find(v=>v.source==="library"&&v.sourceId===x.id||v.status==="completed"&&v.category===tag&&norm(v.title)===norm(x.title));if(old)return;db.experiences.push({id:"lib-"+x.id,source:"library",sourceId:x.id,category:tag,tags:[tag],title:x.title,status:"completed",date:x.completedDate,notes:x.notes||"",rating:x.rating||"",location:"",state:"",country:""})}
function init(){let db=L.load();if(db.settings[KEY])return db;const st={version:1,roster:[],pick:null,activeBook:null};const bs=json(BOOK_KEY,{}),oldWatch=json("mo-os-watching-v1",{});const watch=typeof watchCatalog!=="undefined"?watchCatalog:[];const watchedIds=new Set([...(oldWatch.watched||[]),...(oldWatch.safeMovies||[])]);const seen=new Set([...watch,...(oldWatch.custom||[])].filter(x=>x.type==="movie"&&watchedIds.has(x.id)).map(x=>norm(x.title)));
for(const m of films()){const x=put(db,"movie",m.title,{...meta(m),newToMe:true,fromCurated:true});if(seen.has(norm(x.title))||x.comfort||x.status==="comfort"||x.status==="favorite"){if(x.status!=="completed"){x.status="seen";x.newToMe=false}}st.roster.push(x.id)}
refill(db,st);const oldPick=localStorage.getItem("moos_movie_pick_v1");if(st.roster.includes(oldPick)&&!excluded(get(db,oldPick)))st.pick=oldPick;
for(const [i,t] of TV.entries()){const x=put(db,"show",t,{newToMe:false});const id=db.tvRotation[i];if(!get(db,id)||norm(get(db,id).title)==="the resident"&&i===0)db.tvRotation[i]=x.id}
for(const [i,t] of QUEUE.entries())put(db,"show",t,{rewatch:i<3,newToMe:i>=3});
for(const t of [...BOOKS,...READ]){const b=seed().find(y=>norm(y.title)===norm(t)),o=bs.overrides?.[b?.id]||{},x=put(db,"book",t,{artist:b?.author||"",bookSeedId:b?.id||"",...o});if(o.status&&x.status==="queue")x.status=o.status;if(o.chapter!==undefined&&x.chapter===undefined)x.chapter=o.chapter;if(READ.some(v=>norm(v)===norm(t))&&x.status!=="completed"){x.status="completed";x.readBefore2027=true;x.completedDate=""}if(x.status==="active"&&!st.activeBook)st.activeBook=x.id;syncExperience(db,x)}
if(!st.activeBook){const existing=db.library.find(x=>x.type==="book"&&x.status==="active");if(existing)st.activeBook=existing.id}
db.settings[KEY]=st;if(!L.save(db))throw Error("Could not initialize library storage.");return db}
function read(){return init()}
function change(fn){const db=read(),st=db.settings[KEY];fn(db,st);if(!L.save(db))throw Error("Progress could not be saved on this device.");return db}
const bookList=db=>BOOKS.map(t=>find(db,"book",t)).filter(Boolean);
function currentBook(db,d=L.date()){const st=db.settings[KEY],active=get(db,st.activeBook);if(active&&active.status!=="completed")return active;const existing=db.library.find(x=>x.type==="book"&&x.status==="active");if(existing)return existing;const books=bookList(db),month=d.slice(0,7),n=month==="2026-12"?0:month.startsWith("2027-")?Number(month.slice(5)):1;return books.slice(0,n+1).find(x=>x.status!=="completed")||books.slice(n+1).find(x=>x.status!=="completed")||null}
function showFor(db,day){return get(db,db.tvRotation[day])}
function queue(db){const used=new Set(Object.values(db.tvRotation));return QUEUE.map(t=>find(db,"show",t)).filter(x=>x&&!used.has(x.id)&&x.status!=="completed")}
const position=x=>!!(x&&Number(x.season)>0&&Number(x.episode)>0&&(x.positionConfirmed||Number(x.watchedEpisodes)>0||Number(x.season)>1||Number(x.episode)>1));
const count=(db,k)=>new Set(db.experiences.filter(x=>x.status==="completed"&&String(x.date).startsWith("2027")&&(x.category===k||x.tags?.includes(k))).map(x=>norm(x.title))).size;
function pick(another=false){return change((db,st)=>{const pool=st.roster.map(id=>get(db,id)).filter(x=>x&&!excluded(x)&&x.status!=="completed");const chosen=pool.find(x=>x.id===st.pick);if(chosen&&!another)return;const alt=pool.filter(x=>x.id!==st.pick);st.pick=(alt.length?alt[Math.floor(Math.random()*alt.length)]:pool[0])?.id||null})}
function movieAction(id,action,date=L.date()){return change((db,st)=>{const x=get(db,id);if(!x||x.type!=="movie"||!st.roster.includes(id)||x.status==="completed")return;if(action==="watched"){x.status="completed";x.newToMe=true;x.completedDate=date;syncExperience(db,x)}else{x.status=action==="seen"?"seen":"not-interested";x.newToMe=false;x.completedDate=""}refill(db,st);if(st.pick===id)st.pick=null})}
function setPosition(id,season,episode){if(!Number.isInteger(season)||!Number.isInteger(episode)||season<1||episode<1)throw Error("Enter valid season and episode numbers.");return change(db=>{const x=get(db,id);if(!x||x.type!=="show")return;x.season=season;x.episode=episode;x.positionConfirmed=true;x.status="active";x.lastEpisodeLogged=false})}
async function episode(id,metadata){const db=read(),x=get(db,id);if(!position(x)||x.status==="completed")throw Error("Set your viewing position first.");if(x.lastEpisodeLogged)throw Error("Last known episode already logged. Mark series complete or edit your position.");const prior=[x.season,x.episode];let next;try{next=await metadata(x)}catch{}if(!next&&Number(x.seasonLength)>0&&Number(x.episode)<Number(x.seasonLength))next={season:x.season,episode:Number(x.episode)+1};if(!next)throw Error("Could not verify the next episode. Edit your position to the next episode instead.");return change(d=>{const y=get(d,id);if(!y||Number(y.season)!==Number(prior[0])||Number(y.episode)!==Number(prior[1])||y.lastEpisodeLogged)return;y.watchedEpisodes=(Number(y.watchedEpisodes)||0)+1;y.positionConfirmed=true;y.status="active";if(next.end)y.lastEpisodeLogged=true;else{y.season=next.season;y.episode=next.episode;if(y.season!==prior[0])y.seasonLength=0}})}
function finishShow(id,date=L.date()){return change(db=>{const x=get(db,id);if(!x||x.type!=="show"||x.status==="completed")return;x.status="completed";x.completedDate=date;syncExperience(db,x)})}
function replaceShow(day,id){return change(db=>{const x=queue(db).find(y=>y.id===id);if(!x)throw Error("Choose an available queued show.");db.tvRotation[day]=id})}
function mirrorBook(x){try{const bs=json(BOOK_KEY,{overrides:{},extras:[],challenge:[]});const key=x.bookSeedId||seed().find(b=>norm(b.title)===norm(x.title))?.id;if(!key)return;bs.overrides=bs.overrides||{};bs.overrides[key]={...bs.overrides[key],status:x.status,chapter:x.chapter||0,progress:x.progress||0,completedDate:x.completedDate||"",readBefore2027:!!x.readBefore2027};localStorage.setItem(BOOK_KEY,JSON.stringify(bs))}catch{}}
function startBook(id){const db=change((d,st)=>{const x=get(d,id);if(!x||x.type!=="book"||x.status==="completed")return;for(const b of d.library)if(b.type==="book"&&b.status==="active"&&b.id!==id)b.status="paused";x.status="active";st.activeBook=id});for(const x of db.library.filter(x=>x.type==="book"&&(x.status==="active"||x.status==="paused")))mirrorBook(x);return db}
function bookProgress(id,patch){const db=change((d,st)=>{const x=get(d,id);if(!x||x.type!=="book"||x.status==="completed")return;for(const b of d.library)if(b.type==="book"&&b.status==="active"&&b.id!==id)b.status="paused";x.status="active";st.activeBook=id;if(patch.chapter!==undefined)x.chapter=patch.chapter;if(patch.progress!==undefined)x.progress=patch.progress});for(const x of db.library.filter(x=>x.type==="book"&&(x.id===id||x.status==="paused")))mirrorBook(x);return db}
function finishBook(id,date=L.date()){const db=change((d,st)=>{const x=get(d,id);if(!x||x.type!=="book"||x.status==="completed")return;x.status="completed";x.progress=100;x.completedDate=date;x.readBefore2027=false;syncExperience(d,x);if(st.activeBook===id)st.activeBook=null});const x=get(db,id);if(x)mirrorBook(x);return db}
window.MOLibraryProgress={KEY,DAYS,TV,QUEUE,BOOKS,norm,read,get,bookList,currentBook,showFor,queue,position,count,pick,movieAction,setPosition,episode,finishShow,replaceShow,startBook,bookProgress,finishBook,excluded};
})();