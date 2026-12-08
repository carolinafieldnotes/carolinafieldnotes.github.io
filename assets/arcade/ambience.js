(function(){
'use strict';
const g=window, html=document.documentElement, here=document.currentScript.src;
const base=new URL('../../',here);
const key='carolina-fieldnotes.party.decorations.v1', reduced=g.matchMedia('(prefers-reduced-motion: reduce)');
const preview=document.getElementById('party-preview');
let last='', curtain=null;
const scenes={winter:['❄','❅','·','❆'],spring:['✿','❀','❈','·'],summer:['✧','⋆','·','✦'],autumn:['❧','✦','❧','·'],halloween:['✦','☾','✧','·']};
const quiet=new Set(['mlk','presidents','memorial','juneteenth','indigenous','veterans']);
function paint(){
 const games=g.FIELDNOTES_ARCADE, h=g.FIELDNOTES_HOLIDAYS;
 if(!games||!h)return;
 let paused=false;try{paused=localStorage.getItem(key)==='off';}catch(_){}
 const event=preview?.value||h.eventKey();
 const selected=document.querySelector('#arcade-shell[data-arcade-preview]')?.dataset.board;
 const scene=!preview?.value&&paused||quiet.has(event)&&!selected?'':selected||(event==='halloween'?'halloween':games.season(new Date(),event));
 const active=scene+'|'+reduced.matches;
 if(active===last)return;
 last=active;
 if(scene)html.dataset.whimsy=scene;else delete html.dataset.whimsy;
 curtain?.remove();curtain=null;
 if(!scene||reduced.matches)return;
 curtain=document.createElement('div');curtain.className='weather-curtain';curtain.setAttribute('aria-hidden','true');
 const n=g.innerWidth<600?16:26;
 for(let i=0;i<n;i++){
  const p=document.createElement('span');
  p.textContent=scenes[scene][i%4];
  const s=p.style;
  s.setProperty('--x',(i*37+3)%100+'%');
  s.setProperty('--time',12+(i*13)%15+'s');
  s.setProperty('--lag',-(i*7)%22+'s');
  s.setProperty('--drift',-44+(i*19)%91+'px');
  s.setProperty('--flake',.48+(i*9)%13/10+'rem');
  curtain.append(p);
 }
 document.body.append(curtain);
}
paint();
preview?.addEventListener('change',paint);
document.getElementById('party-toggle')?.addEventListener('click',paint);
reduced.addEventListener?.('change',paint);
document.addEventListener('fieldnotes:season',paint);
document.addEventListener('click',e=>{
 if(reduced.matches||!html.dataset.whimsy||!e.target.closest('#arcade-shell button, .station-lamp, .station-grid summary'))return;
 const rect=e.target.closest('button,summary').getBoundingClientRect();
 const x=e.detail?e.clientX:rect.x+rect.width/2, y=e.detail?e.clientY:rect.y+rect.height/2;
 for(let n=0;n<5;n++){
  const p=document.createElement('span');p.className='arcade-spark';p.textContent=scenes[html.dataset.whimsy][n%4];
  p.setAttribute('aria-hidden','true');p.style.left=x+'px';p.style.top=y+'px';
  p.style.setProperty('--spark-x',((n-2)*14)+'px');p.style.setProperty('--spark-y',(-24-Math.abs(n-2)*3)+'px');
  document.body.append(p);setTimeout(()=>p.remove(),600);
 }
});
g.addEventListener('storage',paint);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint();});
g.setInterval(paint,60_000);
const footer=document.querySelector('.play-footer-doors');
if(footer){
 const a=document.createElement('a');a.href=new URL('arcade.html',base);a.textContent='Seasonal Arcade';footer.append(a);
}
})();
