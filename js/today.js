/* MO OS 2.0 — Today dashboard. Independent of existing menus and modules. */
(() => {
  'use strict';
  let data = window.MO_TODAY_DATA;
  const $ = id => document.getElementById(id);
  const root = $('today-panel');
  if (!root) return;
  if (!data || !data.week) {
    $('today-focus-card').innerHTML = '<h2>Routine data unavailable</h2><p>Check js/today-data.js.</p>';
    return;
  }

  const escapeHTML = text => String(text ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[ch]);
  const pad = number => String(number).padStart(2,'0');
  const dayKey = date => `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
  const minuteOfDay = date => date.getHours() * 60 + date.getMinutes();
  const toMinutes = hhmm => {const [h,m]=hhmm.split(':').map(Number);return h*60+m;};
  const formatTime = hhmm => {
    const [h,m] = hhmm.split(':').map(Number);
    return `${h % 12 || 12}${m ? `:${pad(m)}` : ''} ${h < 12 ? 'AM':'PM'}`;
  };
  const validLink = value => typeof value === 'string' && /^pages\/[a-z0-9-]+\.html$/.test(value);
  const safeStorage = {
    cache: {},
    read(key) {try {const s=localStorage.getItem(key);return s === null ? this.cache[key] : JSON.parse(s);} catch {return this.cache[key];}},
    write(key, value) {this.cache[key]=value;try {localStorage.setItem(key,JSON.stringify(value));}catch{/* In-memory fallback for private browser restrictions */}},
    remove(key) {delete this.cache[key];try {localStorage.removeItem(key);}catch{/* No persistence available */}}
  };

  const PRIVATE_KEY = 'moos_private_routine_v2';
  function validPlan(plan) {
    if (!plan || typeof plan !== 'object' || !plan.week || typeof plan.week !== 'object') return false;
    const validTime = value => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    return Array.from({length:7}, (_,day) => plan.week[day]).every(day => {
      if (!day || !Array.isArray(day.tasks) || day.tasks.length > 30 || typeof day.theme !== 'string') return false;
      const ids = new Set();
      return day.tasks.every(task => {
        if (!task || typeof task !== 'object') return false;
        if (typeof task.id !== 'string' || !/^[a-z0-9-]{1,60}$/.test(task.id) || ids.has(task.id)) return false;
        ids.add(task.id);
        return validTime(task.start) && validTime(task.end) && task.start < task.end &&
          ['fixed','core','optional'].includes(task.type) &&
          ['title','detail','easy'].every(field => typeof task[field] === 'string' && task[field].length <= 300) &&
          (task.link === undefined || validLink(task.link));
      });
    });
  }
  let privateLoaded = false;
  const storedPlan = safeStorage.read(PRIVATE_KEY);
  if (validPlan(storedPlan)) {data = storedPlan;privateLoaded = true;}

  let date = new Date();
  let key = dayKey(date);
  let overwhelmed = false;
  let timer = safeStorage.read(`moos_timer_${key}`) || null;
  let records = safeStorage.read(`moos_today_${key}`) || {};

  const today = () => data.week[new Date().getDay()] || {name:'Today',theme:'Your routine',tasks:[]};
  const taskStatus = id => records[id] || {};
  const completed = task => taskStatus(task.id).status === 'done';
  const skipped = task => taskStatus(task.id).status === 'skipped';
  const clockStatus = (task, nowMinutes) => {
    if (completed(task)) return 'done';
    if (skipped(task)) return 'skipped';
    if (nowMinutes >= toMinutes(task.end)) return 'passed';
    if (nowMinutes < toMinutes(task.start)) return 'later';
    return 'now';
  };

  function syncDate() {
    const fresh = new Date();
    const freshKey = dayKey(fresh);
    date = fresh;
    if (freshKey !== key) {
      key = freshKey;
      timer = safeStorage.read(`moos_timer_${key}`) || null;
      records = safeStorage.read(`moos_today_${key}`) || {};
    }
    if (timer && (timer.until <= Date.now() || timer.day !== key)) {
      // Keep the completion notice only for the first 60 seconds after expiry.
      if (timer.day !== key || Date.now() - timer.until > 60000) {
        timer = null;
        safeStorage.remove(`moos_timer_${key}`);
      }
    }
  }

  function chooseFocus(tasks, nowMinutes) {
    const active = tasks.filter(task => clockStatus(task,nowMinutes) === 'now');
    // Fixed obligations outrank optional suggestions when windows overlap.
    const rank = type => ({fixed:0,core:1,optional:2})[type] ?? 3;
    active.sort((a,b) => rank(a.type)-rank(b.type) || toMinutes(a.start)-toMinutes(b.start));
    if (active.length) return {task:active[0],kind:'now'};
    const upcoming = tasks.filter(task => clockStatus(task,nowMinutes) === 'later')
      .sort((a,b) => toMinutes(a.start)-toMinutes(b.start));
    if (upcoming.length) return {task:upcoming[0],kind:'next'};
    return {task:null,kind:'clear'};
  }

  function persist() {safeStorage.write(`moos_today_${key}`,records);}
  function clearTimer() {timer=null;safeStorage.remove(`moos_timer_${key}`);}
  function setStatus(task, status) {
    if (!task || (task.type === 'fixed' && status === 'skipped')) return;
    const old = taskStatus(task.id).status;
    records[task.id] = {...taskStatus(task.id),status:old === status ? '' : status};
    if (timer && timer.taskId === task.id && records[task.id].status) clearTimer();
    persist();render();
  }
  function toggleEasy(task) {
    if (!task) return;
    const state = taskStatus(task.id);
    records[task.id] = {...state,easy:!state.easy};
    persist();render();
  }

  function actionButtons(task, mode='focus') {
    const id = escapeHTML(task.id);
    const compact = mode==='row' ? ' today-tiny' : '';
    const easyText = taskStatus(task.id).easy ? 'Show full version' : 'Easy version';
    return `<div class="today-actions ${compact}">
      <button type="button" class="today-action primary" data-act="done" data-id="${id}">✓ Done</button>
      <button type="button" class="today-action" data-act="easy" data-id="${id}">${escapeHTML(easyText)}</button>
      ${task.type !== 'fixed' ? `<button type="button" class="today-action quiet" data-act="skip" data-id="${id}">Skip today</button>` : ''}
      ${mode==='focus' ? `<button type="button" class="today-action outline" data-act="start" data-id="${id}">◷ Start 5 minutes</button>` : ''}
    </div>`;
  }

  function renderFocus(tasks, nowMinutes) {
    const focus = chooseFocus(tasks,nowMinutes);
    const {task,kind} = focus;
    $('today-focus-status').textContent = kind==='now' ? 'RIGHT NOW' : kind==='next' ? 'UP NEXT' : 'ALL CLEAR';
    const card = $('today-focus-card');
    if (!task) {
      card.innerHTML = `<h2>You're clear for today.</h2><p class="today-focus-description">No more routine windows are scheduled. Missed optional activities don't roll into a to-do pile.</p>`;
      return;
    }
    const note = kind==='next' ? `Nothing is scheduled right now. This window begins at ${formatTime(task.start)}.` : task.detail;
    const easy = taskStatus(task.id).easy;
    const label = easy ? `SMALLER VERSION · ${escapeHTML(task.title)}` : escapeHTML(task.title);
    const description = easy ? escapeHTML(task.easy || task.detail) : escapeHTML(note);
    card.innerHTML = `
      <div class="today-focus-time">${escapeHTML(formatTime(task.start))} – ${escapeHTML(formatTime(task.end))}<span class="today-kind">${task.type==='fixed' ? 'COMMITMENT' : task.type==='core' ? 'DAILY DEFAULT':'FLEXIBLE'}</span></div>
      <h2>${label}</h2>
      <p class="today-focus-description">${description}</p>
      ${easy && kind==='next' ? `<p class="today-focus-next">Starts at ${escapeHTML(formatTime(task.start))}. No need to begin early.</p>` : ''}
      ${validLink(task.link) ? `<a class="today-linked-module" href="${task.link}">Open related MO OS tool ↗</a>` : ''}
      ${kind==='now' ? actionButtons(task) : '<p class="today-wait-note">You have breathing room. The full plan is below if you want to look ahead.</p>'}`;
  }

  function renderSchedule(tasks,nowMinutes) {
    const groups = [{title:'MORNING',items:[]},{title:'DAYTIME',items:[]},{title:'EVENING',items:[]}];
    tasks.forEach(task => {
      const start = toMinutes(task.start);
      (start < 11*60 ? groups[0] : start < 17*60 ? groups[1] : groups[2]).items.push(task);
    });
    const labels={now:'Now',later:'Later',done:'Done',skipped:'Skipped',passed:'Window passed'};
    $('today-schedule').innerHTML = groups.filter(group=>group.items.length).map(group=>`
      <section class="today-period">
        <h3>${group.title}</h3>
        ${group.items.map(task=>{
          const status=clockStatus(task,nowMinutes);
          const easy=taskStatus(task.id).easy;
          return `<div class="today-task ${status==='now'?'is-now':''} ${status==='done'?'is-done':''} ${status==='passed'?'is-passed':''}">
            <div class="today-task-line"><span class="today-task-time">${escapeHTML(formatTime(task.start))}</span><span class="today-task-status status-${status}">${labels[status]}</span></div>
            <h4>${escapeHTML(task.title)}</h4>
            <p>${escapeHTML(easy ? (task.easy || task.detail) : task.detail)}</p>
            ${status==='now' ? actionButtons(task,'row') : ''}
            ${status==='later' ? `<div class="today-row-buttons"><button type="button" data-act="done" data-id="${escapeHTML(task.id)}">Mark done</button>${task.type==='fixed'?'':`<button type="button" data-act="skip" data-id="${escapeHTML(task.id)}">Skip</button>`}</div>` : ''}
            ${(status==='done'||status==='skipped') ? `<button class="today-undo" type="button" data-act="${status==='done'?'done':'skip'}" data-id="${escapeHTML(task.id)}">Undo ${status==='done'?'done':'skip'}</button>` : ''}
          </div>`;
        }).join('')}
      </section>`).join('');
  }

  function updateTimer() {
    const el = $('today-five-minute');
    if (!el) return;
    if (!timer || timer.day!==key) {el.hidden=true;el.innerHTML='';return;}
    const remain = Math.max(0,Math.ceil((timer.until-Date.now())/1000));
    if (remain===0) {
      el.hidden=false;
      el.innerHTML=`<span class="today-timer-label">Five minutes are up. That counts as showing up.</span><button type="button" data-act="stop-timer">Dismiss</button>`;
      return;
    }
    el.hidden=false;
    el.innerHTML=`<span class="today-timer-label">FOCUS TIMER</span><strong>${pad(Math.floor(remain/60))}:${pad(remain%60)}</strong><button type="button" data-act="stop-timer">Stop timer</button>`;
  }

  function render() {
    syncDate();
    const plan=today();
    const tasks=[...plan.tasks].sort((a,b)=>toMinutes(a.start)-toMinutes(b.start));
    const nowMinutes=minuteOfDay(date);
    const d=new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric'}).format(date);
    $('today-date').textContent=`${d.toUpperCase()}  /  ${plan.theme.toUpperCase()}`;
    const count=tasks.filter(completed).length;
    $('today-progress-label').textContent=`${count} of ${tasks.length} completed`;
    $('today-progress-fill').style.width=`${tasks.length ? (count/tasks.length*100) : 0}%`;
    $('today-progress-track').setAttribute('aria-valuenow',String(Math.round(tasks.length ? count/tasks.length*100:0)));
    $('today-items-count').textContent=`${tasks.length} windows · no catch-up`;
    $('today-data-status').textContent=privateLoaded ? 'Your 2027 routine is loaded' : 'Showing a sample routine';
    $('today-clear-routine').hidden=!privateLoaded;
    $('today-import-trigger').textContent=privateLoaded ? 'Change routine' : 'Load my routine';
    renderFocus(tasks,nowMinutes);
    renderSchedule(tasks,nowMinutes);
    $('today-schedule-wrap').hidden=overwhelmed;
    $('today-mode').textContent=overwhelmed?'← Show full day':'🫧 Overwhelmed?';
    $('today-mode').setAttribute('aria-pressed',String(overwhelmed));
    root.classList.toggle('is-overwhelmed',overwhelmed);
    updateTimer();
  }

  function setView(view) {
    const isToday=view==='today';
    $('today-panel').hidden=!isToday;
    $('explore-panel').hidden=isToday;
    $('show-today').classList.toggle('is-active',isToday);
    $('show-explore').classList.toggle('is-active',!isToday);
    $('show-today').setAttribute('aria-pressed',String(isToday));
    $('show-explore').setAttribute('aria-pressed',String(!isToday));
    window.scrollTo(0,0);
    if(isToday)render();
  }
  $('today-import-trigger').addEventListener('click',()=>$('today-import').click());
  $('today-import').addEventListener('change',async event => {
    const file=event.target.files && event.target.files[0];
    if (!file) return;
    const feedback=$('today-import-feedback');
    try {
      if (file.size > 200000) throw Error('File is too large for a routine.');
      const plan=JSON.parse(await file.text());
      if (!validPlan(plan)) throw Error('Routine format is not valid. Use the 2027 private JSON file.');
      data=plan;
      privateLoaded=true;
      safeStorage.write(PRIVATE_KEY,plan);
      records={};persist();clearTimer();
      feedback.textContent='Imported on this device. Not uploaded to GitHub.';
      render();
    } catch (error) {feedback.textContent=String(error.message || 'Cannot open this JSON file.');}
    event.target.value='';
  });
  $('today-clear-routine').addEventListener('click',()=>{
    privateLoaded=false;
    data=window.MO_TODAY_DATA;
    safeStorage.remove(PRIVATE_KEY);
    records={};persist();clearTimer();
    $('today-import-feedback').textContent='Switched back to the sample routine on this device.';
    render();
  });

  $('show-today').addEventListener('click',()=>setView('today'));
  $('show-explore').addEventListener('click',()=>setView('explore'));
  $('today-all-tools').addEventListener('click',()=>setView('explore'));
  $('today-mode').addEventListener('click',()=>{overwhelmed=!overwhelmed;render();});

  root.addEventListener('click',e=>{
    const button=e.target.closest('button[data-act]');
    if (!button) return;
    const act=button.dataset.act;
    if (act==='stop-timer') {clearTimer();updateTimer();return;}
    syncDate();
    const task=today().tasks.find(item=>item.id===button.dataset.id);
    if (!task) return;
    if (act==='done') setStatus(task,'done');
    if (act==='skip') setStatus(task,'skipped');
    if (act==='easy') toggleEasy(task);
    if (act==='start') {
      timer={until:Date.now()+5*60*1000,day:key,taskId:task.id};
      safeStorage.write(`moos_timer_${key}`,timer);
      updateTimer();
    }
  });

  // Re-evaluate current task every 30 seconds; timer is visual, not an OS notification.
  setInterval(()=>{syncDate();render();},30000);
  setInterval(updateTimer,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
  window.addEventListener('pageshow',()=>render());
  render();
})();
