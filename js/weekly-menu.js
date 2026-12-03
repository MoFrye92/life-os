/* MO OS — Weekly menu / recipe viewer. No database, logins, or external dependencies. */
(() => {
  'use strict';
  const data = window.MO_WEEKLY_MENU;
  const weekView = document.getElementById('week-view');
  const recipeView = document.getElementById('recipe-view');
  const feedback = document.getElementById('share-feedback');
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const order = [1,2,3,4,5,6,0];
  const cats = ['breakfast','lunch','dinner'];
  const $ = id => document.getElementById(id);
  const make = (tag, className='', text='') => {const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;};
  if (!data || !Array.isArray(data.days) || data.days.length!==7 || !data.recipes) {
    weekView.replaceChildren(make('p','feedback','Menu data unavailable. Check js/weekly-menu-data.js.'));
    return;
  }
  const params = new URLSearchParams(location.search);
  let currentDay = /^[0-6]$/.test(params.get('day')||'')?Number(params.get('day')):new Date().getDay();
  let openId = null;
  let scrollOnReturn = false;
  function getRecipe(day,cat){const id=data.days[day]?.[cat];return typeof id==='string'?data.recipes[id]:null;}
  function photo(recipe,wide=false){
    const parent=make('div','meal-photo'+(wide?' wide':''));
    parent.append(make('span','emoji',recipe?.emoji||'🍽️'));
    const image=recipe?.image;
    if(typeof image==='string' && (image.startsWith('https://images.unsplash.com/') || /^\.\.\/images\/meals\/[a-z0-9._/-]+$/i.test(image))){
      const img=make('img');img.alt=`Photo inspiration: ${recipe.name}`;img.loading=wide?'eager':'lazy';img.src=image;
      img.addEventListener('error',()=>img.remove());parent.append(img);
    }
    return parent;
  }
  const titleOf = (day,cat)=>getRecipe(day,cat)?.name || 'Not picked yet';
  function setFeedback(message){feedback.textContent=message;}
  function renderWeek(){
    $('week-title').textContent=data.weekLabel||'Your weekly table.';
    $('week-note').textContent=data.note||'Breakfast, lunch, and dinner. Easy to share.';
    const tabs=$('day-strip');tabs.replaceChildren();
    order.forEach(index=>{
      const btn=make('button','day-tab');btn.type='button';btn.setAttribute('aria-pressed',String(index===currentDay));
      btn.append(document.createTextNode(days[index].slice(0,3).toUpperCase()),make('span','day-sub',index===new Date().getDay()?'Today':'View'));
      btn.addEventListener('click',()=>{currentDay=index;updateHistory({day:currentDay});renderWeek();$('selected-day-heading').scrollIntoView({block:'nearest'});});tabs.append(btn);
    });
    $('selected-day-heading').textContent=days[currentDay]+"'s meals.";
    const cards=$('meal-cards');cards.replaceChildren();
    cats.forEach(cat=>{
      const recipe=getRecipe(currentDay,cat);
      const card=make('button','meal-card');card.type='button';
      card.setAttribute('aria-label',`${cat}: ${recipe?.name||'Not picked yet'}. View recipe`);
      card.append(photo(recipe));
      const info=make('span','meal-info');
      info.append(make('span','meal-type',cat.toUpperCase()),make('span','meal-name',recipe?.name||'Not picked yet'),make('span','meal-desc',recipe?.description||'Choose a meal for this day.'));
      info.append(make('span','meal-time',recipe?.minutes?`${recipe.minutes} min · VIEW RECIPE ↗`:'VIEW DETAILS ↗'));
      card.append(info);
      card.addEventListener('click',()=>{
        const id=data.days[currentDay]?.[cat];if(id&&data.recipes[id])showRecipe(id,true);else setFeedback('This meal is not set yet.');
      });
      cards.append(card);
    });
    const overview=$('week-overview');overview.replaceChildren();
    order.forEach(index=>{
      const link=make('a','week-row');link.href=`?day=${index}`;
      const top=make('div','week-day');top.append(make('span','',days[index]),make('span','',index===currentDay?'•':'↗'));link.append(top);
      link.append(make('p','week-row-summary',`Breakfast: ${titleOf(index,'breakfast')} · Lunch: ${titleOf(index,'lunch')} · Dinner: ${titleOf(index,'dinner')}`));
      link.addEventListener('click',event=>{event.preventDefault();currentDay=index;updateHistory({day:currentDay});renderWeek();$('selected-day-heading').scrollIntoView({behavior:'smooth',block:'start'});});
      overview.append(link);
    });
  }
  function updateHistory(q){const url=new URL(location.href);url.search='';Object.entries(q).forEach(([k,v])=>url.searchParams.set(k,String(v)));history.pushState(null,'',url);}
  function showWeek(shouldPush=false){
    openId=null;recipeView.hidden=true;weekView.hidden=false;
    renderWeek();if(shouldPush)updateHistory({day:currentDay});
    if(scrollOnReturn){window.scrollTo({top:0});scrollOnReturn=false;}
  }
  function makeList(tag,items){const list=make(tag);(items||[]).forEach(item=>list.append(make('li','',item)));return list;}
  function showRecipe(id,shouldPush=false){
    const recipe=data.recipes[id];if(!recipe){showWeek();return;}
    openId=id;weekView.hidden=true;recipeView.hidden=false;
    const content=$('recipe-content');content.replaceChildren();
    const heading=make('section','recipe-hero');heading.append(photo(recipe,true));
    const copy=make('div','recipe-hero-text');copy.append(make('p','eyebrow',recipe.category?.toUpperCase()||'RECIPE'));
    const title=make('h2','',recipe.name);title.id='recipe-title';copy.append(title);
    copy.append(make('p','',recipe.description||''));
    const chips=make('div','recipe-meta');
    chips.append(make('span','recipe-chip',recipe.minutes?`${recipe.minutes} min`:'No cooking'),make('span','recipe-chip',`Serves ${recipe.servings||'varies'}`));copy.append(chips);
    heading.append(copy);content.append(heading);
    const actions=make('div','recipe-actions');
    const share=make('button','share-main','Share this recipe ↗');share.type='button';share.addEventListener('click',()=>shareUrl(new URL(`?recipe=${encodeURIComponent(id)}`,location.href).href,recipe.name));
    actions.append(share);content.append(actions);
    if(Array.isArray(recipe.ingredients)&&recipe.ingredients.length){const panel=make('section','recipe-panel');panel.append(make('h3','','What you need'),makeList('ul',recipe.ingredients));content.append(panel);}
    if(Array.isArray(recipe.steps)&&recipe.steps.length){const panel=make('section','recipe-panel');panel.append(make('h3',"","Let's make it"),makeList('ol',recipe.steps));content.append(panel);}
    if(!recipe.ingredients?.length&&!recipe.steps?.length){const panel=make('section','recipe-panel');panel.append(make('h3','','No recipe needed'),make('p','','Enjoy the meal without cooking today.'));content.append(panel);}
    if(recipe.easy){const easy=make('div','recipe-easy');easy.append(make('strong','','EASY VERSION'),make('span','',recipe.easy));content.append(easy);}
    if(shouldPush)updateHistory({recipe:id});
    setFeedback('');window.scrollTo({top:0});
  }
  async function shareUrl(url,title){
    try{
      if(navigator.share){await navigator.share({title,url});return;}
      if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(url);setFeedback('Link copied. Send it to whoever is eating with you!');return;}
    }catch(e){if(e?.name==='AbortError')return;}
    // This fallback still permits copying on browsers that block clipboard access.
    window.prompt('Copy this link to share:',url);
  }
  $('share-week').addEventListener('click',()=>shareUrl(new URL('../pages/weekly-menu.html',location.href).href,"MO OS · This Week's Menu"));
  $('back-to-week').addEventListener('click',()=>{scrollOnReturn=true;showWeek(true);});
  window.addEventListener('popstate',()=>{
    const q=new URLSearchParams(location.search);
    const rid=q.get('recipe');
    if(rid&&data.recipes[rid]){showRecipe(rid,false);return;}
    currentDay=/^[0-6]$/.test(q.get('day')||'')?Number(q.get('day')):new Date().getDay();
    const kind=q.get('meal');const id=data.days[currentDay]?.[kind];
    if(cats.includes(kind)&&data.recipes[id])showRecipe(id,false);else showWeek(false);
  });
  // A dashboard meal tile opens that day's recipe immediately.
  const directRecipe=params.get('recipe');const kind=params.get('meal');
  if(directRecipe&&data.recipes[directRecipe])showRecipe(directRecipe,false);
  else if(cats.includes(kind)&&data.recipes[data.days[currentDay]?.[kind]])showRecipe(data.days[currentDay][kind],false);
  else showWeek(false);
})();
