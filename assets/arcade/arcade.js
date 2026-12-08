(function(){
'use strict';
const data=window.FIELDNOTES_ARCADE,h=window.FIELDNOTES_HOLIDAYS;
const by=id=>document.getElementById(id);
const shell=by('arcade-shell'),game=by('arcade-game');
if(!data||!h||!shell||!game)return;
const tags=data.seasons;
const auto=data.season(new Date(),h.eventKey());
const requested=new URLSearchParams(location.hash.slice(1)).get('season');
if(Object.hasOwn(tags,requested))shell.dataset.arcadePreview='';
let season=Object.hasOwn(tags,requested)?requested:auto;
let mode='clue', index=0, order=[], shuffled=[], tried=false, solved=false;
const card=()=>tags[season].cards[index];
const byYear=()=>[...tags[season].cards].sort((a,b)=>a[1]-b[1]);
const make=(tag,txt,css)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(css)e.className=css;return e;};
const text=(v,css)=>make('p',v,css);
const btn=(caption,fn)=>{const b=make('button',caption,'arcade-button');b.type='button';b.addEventListener('click',fn);return b;};
const link=(caption,href)=>{const a=make('a',caption);a.href=href;return a;};
const feedback=()=>{
 const e=make('div',null,'arcade-result');
 e.setAttribute('role','status');e.hidden=true;return e;
};
let heading;
function setHeading(kicker,title){
 game.replaceChildren(text(kicker,'arcade-tag'));
 heading=make('h2',title);heading.id='arcade-task';heading.tabIndex=-1;game.append(heading);
}
function focus(){heading.focus();}
function reset(selected=mode){
 mode=selected;index=0;order=[];tried=false;solved=false;
 shuffled=[...tags[season].cards];
 for(let j=shuffled.length-1;j>0;j--){const n=Math.floor(Math.random()*(j+1));[shuffled[n],shuffled[j]]=[shuffled[j],shuffled[n]];}
 if(shuffled.every((v,i)=>v===byYear()[i]))shuffled.push(shuffled.shift());
 render();
}
function chooseSeason(k){
 if(season===k)return;
 season=k;shell.dataset.arcadePreview='';reset(mode);by('arcade-seasons').querySelector('[data-value="'+k+'"]').focus({preventScroll:true});
}
function chooseMode(k){
 if(mode===k)return;
 reset(k);by('arcade-modes').querySelector('[data-value="'+k+'"]').focus({preventScroll:true});
}
function selectors(){
 by('arcade-seasons').replaceChildren(...Object.entries(tags).map(([k,s])=>{
  const b=btn(s.icon+' '+s.name,()=>chooseSeason(k));b.dataset.value=k;b.setAttribute('aria-pressed',String(k===season));return b;
 }));
 by('arcade-modes').replaceChildren(...[
  ['clue','Clue Hunt','Read a clue, then crack the case.'],
  ['timeline','Time Shuffle','Put four records back in order.']
 ].map(([k,label,desc])=>{
  const b=btn(label,()=>chooseMode(k));b.dataset.value=k;b.append(make('small',desc));b.setAttribute('aria-pressed',String(k===mode));return b;
 }));
}
function render(){
 const s=tags[season];shell.dataset.board=season;
 by('arcade-title').textContent=s.title;
 by('arcade-description').textContent=s.subtitle;
 selectors();
 document.dispatchEvent(new Event('fieldnotes:season'));
 if(mode==='timeline') timeline();else clue();
}
function stamp(last){
 const s=tags[season], badge=make('div',null,'arcade-stamp');
 badge.append(make('span',s.icon),make('span',s.stamp+' stamp'));
 game.append(badge,text(last));
}
function clue(){
 const c=card(), s=tags[season];
 if(!c){
  setHeading('Clue Hunt · all four cases opened','The drawer is yours.');
  stamp('Here are the records you opened. You can keep poking around or try the timeline.');
  const shelf=make('ul',null,'arcade-sources');
  for(const v of s.cards){const li=make('li');li.append(link(v[2],v[7]));shelf.append(li);}
  const actions=make('div',null,'arcade-actions');
  actions.append(btn('Play Time Shuffle',()=>{reset('timeline');focus();}),btn('Play Clue Hunt again',()=>{reset('clue');focus();}));
  game.append(shelf,actions);return;
 }
 setHeading('Clue Hunt · case '+(index+1)+' of '+s.cards.length,c[3]);
 if(c[8]){
  const fig=make('figure',null,'arcade-photo'),im=new Image();
  im.src=c[8];im.alt=c[9]||'';fig.append(im,make('figcaption',c[9]));game.append(fig);
 }
 const opts=make('div',null,'arcade-options'),result=feedback(),actions=make('div',null,'arcade-actions');
 const reveal=btn('Show me the record',()=>finish(-1)), onward=btn(index===s.cards.length-1?'Open the final drawer':'Next case',()=>{index++;clue();focus();});
 onward.hidden=true;
 const buttons=c[4].map((val,i)=>btn(val,()=>finish(i)));
 opts.append(...buttons);actions.append(reveal,onward);game.append(opts,result,actions);
 function finish(i){
  const ok=i===c[5];
  buttons.forEach((a,j)=>{a.disabled=true;if(j===c[5]){a.classList.add('is-good');a.append(' ✓');}else if(j===i)a.classList.add('is-miss');});
  result.hidden=false;
  result.append(text(ok?'You found it.':i<0?'Here’s what the record says.':'Not quite. Here’s the clue in the record.'),text(c[6]),link('Open the Fieldnotes record',c[7]));
  reveal.hidden=true;onward.hidden=false;onward.focus({preventScroll:true});
 }
}
function timeline(){
 setHeading('Time Shuffle · four records','Oldest first, newest last');
 game.append(text('Tap a slip to put it in the next slot. You can undo a pick or peek at the order anytime.'));
 const slots=make('ol',null,'arcade-order'), options=make('div',null,'arcade-options');
 slots.setAttribute('aria-label','Your timeline');
 const actions=make('div',null,'arcade-actions'), result=feedback();
 const checked=btn('Check the order',check),undo=btn('Undo last pick',()=>{const id=order.pop();tried=false;refresh();opts.get(id)?.focus({preventScroll:true});}), show=btn('Show the timeline',()=>finish(false));
 const opts=new Map(shuffled.map(c=>[c[0],btn(c[2],()=>{
  order.push(c[0]);tried=false;refresh();(Array.from(opts.values()).find(x=>!x.disabled)||checked).focus({preventScroll:true});
 })]));
 options.append(...opts.values());actions.append(checked,undo,show);
 game.append(slots,options,actions,result);
 refresh();
 function refresh(){
  slots.replaceChildren(...shuffled.map((_,i)=>make('li',shuffled.find(c=>c[0]===order[i])?.[2]||'Empty slot')));
  for(const [id,b] of opts)b.disabled=order.includes(id);
  checked.disabled=order.length!==4;
  undo.disabled=!order.length;
  if(!tried){result.hidden=true;result.replaceChildren();}
 }
 function check(){
  if(checked.disabled||solved)return;
  if(byYear().every((c,i)=>c[0]===order[i]))return finish(true);
  tried=true;const n=byYear().filter((c,i)=>c[0]===order[i]).length;
  result.hidden=false;result.replaceChildren(text(n+' of 4 in the right slot. Undo a pick to reshuffle, or open the timeline.'));
 }
 function finish(won){
  solved=true;setHeading('Time Shuffle · archive order',won?'You set the years right.':'Here’s how the years line up.');
  if(won)stamp('Four records, back in order.');
  const shelf=make('ol',null,'arcade-sources');
  for(const v of byYear()){const li=make('li');li.append(make('strong',v[1]+' · '),link(v[2],v[7]));shelf.append(li);}
  const again=make('div',null,'arcade-actions');
  again.append(btn('Shuffle again',()=>{reset('timeline');focus();}),btn('Play Clue Hunt',()=>{reset('clue');focus();}));
  game.append(shelf,again);focus();
 }
}
reset();
})();
