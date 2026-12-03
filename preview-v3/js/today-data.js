/*
 * MO OS 2.0 — PUBLIC sample routine only.
 * This file is intentionally generic because GitHub Pages is public.
 * Do not paste your real work schedule or sensitive details here.
 * Use "Load my routine" inside MO OS to import your private JSON file
 * into localStorage on your iPhone/Mac instead.
 */
const SAMPLE_DAY = [
  {id:'sample-morning',start:'07:00',end:'09:00',type:'core',title:'Start the day',detail:'Breakfast and one small first step.',easy:'Drink some water.'},
  {id:'sample-focus',start:'09:00',end:'16:00',type:'optional',title:'Focus window',detail:'Choose one priority for today.',easy:'Open the first thing you need.'},
  {id:'sample-reset',start:'16:00',end:'18:00',type:'optional',title:'Quick reset',detail:'A short break or a small household task.',easy:'Reset one surface for five minutes.'},
  {id:'sample-evening',start:'18:00',end:'22:00',type:'optional',title:'Dinner and downtime',detail:'Take care of dinner and choose a relaxing activity.',easy:'Pick the easiest food option and rest.'}
];
window.MO_TODAY_DATA = {
  version:1,
  week:Object.fromEntries(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((name,index)=>[
    index,{name,theme:'SAMPLE DAY · LOAD YOUR PRIVATE ROUTINE',tasks:SAMPLE_DAY.map(task=>({...task}))}
  ]))
};
