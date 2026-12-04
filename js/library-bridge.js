/* Standalone Library integration; music and gaming continue to use their original renderer. */
(()=>{"use strict";const $=id=>document.getElementById(id),M=window.MOLibrary;
function draw(){const tab=new URLSearchParams(location.search).get("tab")||"today",media=["today","movies","tv","reading"].includes(tab);const root=$("functional-library");root.hidden=!media;if(!media)return;
for(const k of ["book-panel","movie-panel","tv-panel","add-library","random-title"])$(k).hidden=true;
const date=window.MOLife.date(),fn={today:"home",movies:"films",tv:"tv",reading:"books"}[tab];root.innerHTML=M[fn]({}, {}, date);M.enhance(root);
}
document.addEventListener("click",e=>{if(e.target.closest("[data-tab]"))queueMicrotask(draw)});
window.addEventListener("mo:library",draw);window.addEventListener("mo:change",()=>queueMicrotask(draw));window.addEventListener("popstate",()=>location.reload());draw();
})();