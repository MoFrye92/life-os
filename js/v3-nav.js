/* MO OS v3.0 Phase 1 · Single navigation catalog for new primary views.
   Legacy js/menus.js stays untouched until its replacement is complete. */
(() => {
  'use strict';
  const routes = [
    {id:'today', label:'Today', href:'index.html', icon:'home'},
    {id:'my-life', label:'My Life', href:'my-life.html', icon:'layers'},
    {id:'discover', label:'Discover', href:'discover.html', icon:'compass'},
    {id:'vibe', label:'Vibe', href:'vibe.html', icon:'music'},
    {id:'ceo', label:'CEO Mode', href:'ceo.html', icon:'briefcase'}
  ];
  // Non-interpolated vector paths. No external assets or remote icon services.
  const icons = {
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    layers:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    compass:'<circle cx="12" cy="12" r="9"/><path d="m15.7 8.3-2.7 6-4.7 1.4 2.7-6z"/>',
    music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13c5 3 13 3 18 0"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19 13 .8 1.2-1.7 3-1.4-.2a8 8 0 0 1-1.5.9l-.5 1.3h-3.4l-.5-1.3a8 8 0 0 1-1.5-.9l-1.4.2-1.7-3L7 13a8 8 0 0 1 0-2l-.8-1.2 1.7-3 1.4.2a8 8 0 0 1 1.5-.9l.5-1.3h3.4l.5 1.3a8 8 0 0 1 1.5.9l1.4-.2 1.7 3L19 11a8 8 0 0 1 0 2z"/>'
  };
  const svg=(name)=>`<svg class="v3-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
  function pageId() {
    const p=location.pathname.split('/').pop().toLowerCase();
    if (!p || p==='index.html') return 'today';
    if (p==='my-week.html') return 'my-life';
    return routes.find(r=>r.href===p)?.id || '';
  }
  function addBottomNav() {
    if(document.querySelector('.v3-bottom-nav')) return;
    const nav=document.createElement('nav');
    nav.className='v3-bottom-nav';
    nav.setAttribute('aria-label','MO OS primary navigation');
    const active=pageId();
    nav.innerHTML=routes.map(r=>`<a class="v3-nav-item${active===r.id?' is-active':''}" href="./${r.href}" ${active===r.id?'aria-current="page"':''}>${svg(r.icon)}<span>${r.label}</span></a>`).join('');
    document.body.classList.add('v3-has-nav');
    document.body.appendChild(nav);
  }
  function addSettingsLink(){
    const header=document.querySelector('main > header');
    if (!header || header.querySelector('.v3-settings-link')) return;
    const a=document.createElement('a');a.className='v3-settings-link';a.href='./settings.html';
    a.setAttribute('aria-label','Settings');a.title='Settings';a.innerHTML=svg('settings');
    const explore=header.querySelector('.explore-link');
    if (explore) header.insertBefore(a,explore); else header.appendChild(a);
  }
  function handleStuckDeepLink(){
    if(pageId()!=='today' || location.hash!=='#stuck') return;
    const button=document.getElementById('toggle');
    if(button && /stuck/i.test(button.textContent||'')) button.click();
    if(window.history && history.replaceState) history.replaceState(null,'',location.pathname+location.search);
  }
  window.MO_V3_ROUTES=Object.freeze(routes);
  document.addEventListener('DOMContentLoaded',()=>{addBottomNav();addSettingsLink();handleStuckDeepLink();});
})();
