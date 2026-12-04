(()=>{"use strict";
const menu=window.MO_WEEKLY_MENU,fit=window.MO_FIT_CHECK_DATA,images=window.MO_FIT_CHECK_IMAGES;
function outfit(d){const n=new Date(d+"T12:00:00").getDay(),m=Number(d.slice(5,7)),weather=[11,12,1,2,3].includes(m)?"Cold":[6,7,8].includes(m)?"Hot":"Warm",lane=[3,4].includes(n)?"Work":"Casual",pool=fit.looks.filter(x=>x.occasion===lane&&x.weather===weather),i=([0,1,2,0,1,3,4][n]+Math.floor((Date.parse(d+"T12:00:00Z")-Date.UTC(2026,11,1))/604800000))%pool.length,look=pool[(i+pool.length)%pool.length];return {...look,summary:[look.top,look.bottom,look.shoes,look.layer==="None"?"":look.layer,look.extras].filter(Boolean).join(" · "),image:images[look.id]||fit.inspiration[lane+"|"+weather]?.image||""}}
function meals(d){return Object.fromEntries(Object.entries(menu.days[new Date(d+"T12:00:00").getDay()]||{}).map(([k,id])=>[k,menu.recipes[id]?.name||""]))}
function recipe(title){return Object.values(menu.recipes).find(x=>x.name.toLowerCase()===String(title||"").toLowerCase())||null}
function mealImage(title){const r=recipe(title);return r?.image?.startsWith("../images/meals/")?r.image.replace("../","./"):""}
window.MODefaults={outfit,meals,recipe,mealImage};
})();