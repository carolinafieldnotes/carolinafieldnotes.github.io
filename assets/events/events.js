(function(){
'use strict';
const data=window.BELMONT_EVENTS;if(!data)return;
const $=id=>document.getElementById(id);
const make=(tag,t,c)=>{const e=document.createElement(tag);if(t)e.textContent=t;if(c)e.className=c;return e;};
const url=(label,href,c)=>{const a=make('a',label,c);a.href=href;return a;};
const options={garden:'Gardens',town:'Town events',library:'Libraries',museum:'Museums & science',wildlife:'Wildlife',arts:'Art, music & tours',witch:'Witchy & High Strangeness'};
const kinds={free:'Go for free · details',reserve:'Reserve free spot',paid:'Get tickets',unknown:'Event details'};
const parse=s=>new Date(s+'T12:00:00Z'), iso=d=>d.toISOString().slice(0,10);
const move=(d,n)=>{const p=new Date(d);p.setUTCDate(p.getUTCDate()+n);return p;};
const fmt=(date,args)=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',...args}).format(parse(date));
const long=d=>fmt(d,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const short=d=>fmt(d,{month:'short',day:'numeric'});
function today(){
 const a=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
 const p=Object.fromEntries(a.formatToParts(new Date()).map(x=>[x.type,x.value]));return [p.year,p.month,p.day].join('-');
}
const min=today(), max=iso(move(parse(min),120));
const weekday=parse(min).getUTCDay();
const friday=weekday===0?move(parse(min),-2):move(parse(min),5-weekday);
const weekendEnd=iso(move(friday,2)),weekendStart=[min,iso(friday)].sort().at(-1);
let period='upcoming', free=false, date='';
const initialMonth=parse(min.slice(0,7)+'-01');
let month=new Date(initialMonth);
const venues=data.venues;
const weird=location.hash==='#witchy';
const rows=data.rows.map(([id,title,v,d,time,kind,price,note,source,ticket,cat,subtype])=>{
 const dates=Array.isArray(d)?d.slice().sort():[];
 if(!dates.length)for(let x=parse(d.from);iso(x)<=d.to;x=move(x,1))dates.push(iso(x));
 return {id,title,v:venues[v],dates,time,kind,price,note,source,ticket,cat:cat||venues[v][3],subtype,series:dates.length>1};
});
const eventsOn = (d,base)=>base.filter(x=>x.dates.includes(d));
function maps(v){
 const q=encodeURIComponent(v[2]+', '+v[1]+', '+(v[6]||'NC'));
 return [url('Google Maps','https://www.google.com/maps/search/?api=1&query='+q),url('Apple Maps','https://maps.apple.com/search?query='+q)];
}
function renderCalendar(base){
 const host=$('ev-dates');host.replaceChildren();
 $('month-title').textContent=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'long',year:'numeric'}).format(month);
 $('ev-prev').disabled=month<=initialMonth;
 $('ev-next').disabled=iso(month).slice(0,7)>=max.slice(0,7);
 for(const name of ['Su','Mo','Tu','We','Th','Fr','Sa'])host.append(make('span',name,'ev-muted'));
 for(let i=0;i<month.getUTCDay();i++)host.append(make('span'));
 const y=month.getUTCFullYear(), m=month.getUTCMonth();
 const days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 for(let n=1;n<=days;n++){
  const d=iso(new Date(Date.UTC(y,m,n,12)));
  const ct=d>=min&&d<=max?eventsOn(d,base).length:0;
  if(!ct){host.append(make('span',String(n),'ev-muted'));continue;}
  const b=make('button',String(n));b.type='button';b.dataset.day=d;
  b.setAttribute('aria-label',long(d)+', '+ct+(ct===1?' event':' events'));
  b.setAttribute('aria-pressed',String(date===d));if(d===min)b.setAttribute('aria-current','date');
  b.addEventListener('click',()=>{date=date===d?'':d;render();date?$('ev-agenda-title').focus():host.querySelector('[data-day="'+d+'"]')?.focus({preventScroll:true});});
  host.append(b);
 }
}
function render(){
 const isWitch=$('ev-category').value==='witch';
 $('ev-witch').setAttribute('aria-pressed',String(isWitch));
 $('ev-witch-note').hidden=!isWitch;
 document.querySelector('.ev-hero').classList.toggle('ev-hero-witch',isWitch);
 const base=rows.filter(x=>(!free||x.kind==='free'||x.kind==='reserve')&&(!$('ev-category').value||x.cat===$('ev-category').value)&&(!$('ev-town').value||x.v[1]===$('ev-town').value));
 const matches=base.flatMap(x=>{
  const days=x.dates.filter(d=>d>=min&&d<=max&&(date?d===date:period==='weekend'?d>=weekendStart&&d<=weekendEnd:true));
  return days.length?[{...x,next:days[0],remaining:days.length}]:[];
 }).sort((a,b)=>a.next.localeCompare(b.next)||Number(a.series)-Number(b.series)||Number(a.v[1]!=='Belmont')-Number(b.v[1]!=='Belmont')||a.title.localeCompare(b.title));
 renderCalendar(base);
 $('ev-agenda-title').textContent=date?long(date):isWitch?(period==='weekend'?'Witchy & strange this weekend':'Witchy & High Strangeness'):period==='weekend'?'This weekend':'Upcoming events';
 $('ev-agenda-title').tabIndex=-1;
 $('ev-clear').hidden=!date;
 for(const c of document.querySelectorAll('#ev-anytime article, #ev-venues article'))c.hidden=isWitch&&c.dataset.venueKind!=='witch';
 $('ev-status').textContent=matches.length+' '+(matches.length===1?'listing':'listings')+(date?' for this date':period==='weekend'?' Friday–Sunday':' · sorted by next date');
 const result=$('ev-results');result.replaceChildren();
 if(!matches.length){const msg=make('p','Nothing verified for those filters. Try another town, clear the date, or check the venue calendars below.','ev-empty');result.append(msg);}
 for(const e of matches){
  const card=make('article',null,'ev-card');card.id=e.id;
  const stamp=make('div',null,'ev-date-stamp'), d=e.next;
  stamp.append(fmt(d,{month:'short'}),make('b',String(parse(d).getUTCDate())),fmt(d,{weekday:'short'}));
  const info=make('div');
  info.append(make('p',e.v[1]+(e.v[6]==='SC'?', SC':'')+' · '+(e.subtype||options[e.cat]),'ev-pick'),make('h3',e.title),make('p',e.time+' · '+e.v[0]),make('span',e.price,'ev-price ev-'+e.kind),make('p',e.note));
  if(e.cat==='witch'&&e.v[7])info.append(make('p',e.v[7]+' from Belmont · traffic varies','ev-drive'));
  if(e.series&&!date){
   const more=make('p',e.remaining>1?'More dates through '+short(e.dates.at(-1))+'. Tap a date above for a specific day.':'Part of a multi-date series.');info.append(more);
  }
  const links=make('div',null,'ev-links');
  let action=kinds[e.kind];
  if(e.ticket?.startsWith('tel:'))action='Call to reserve';
  if(e.id==='tarot-salon')action='Registration details';
  links.append(url(action,e.ticket||e.source,'ev-primary'));
  if(e.ticket)links.append(url('Organizer details',e.source));
  links.append(...maps(e.v));info.append(links);card.append(stamp,info);result.append(card);
 }
}
function listings(){
 for(const [k,label] of Object.entries(options))$('ev-category').add(new Option(label,k));
 for(const v of [...new Set(Object.values(venues).map(v=>v[1]))].sort())$('ev-town').add(new Option(v,v));
 for(const [title,id,times,desc,href] of Object.values(data.recurring)){
  const c=make('article');c.dataset.venueKind=venues[id][3];c.append(make('h3',title),make('p',venues[id][1]+' · '+times),make('p',desc),url('Visit details',href));$('ev-anytime').append(c);
 }
 for(const v of Object.values(venues)){
  const c=make('article');c.dataset.venueKind=v[3];c.append(make('h3',v[0]),make('p',v[1]+' · '+options[v[3]]),make('p',v[5]),url('Official calendar or hours',v[4]));$('ev-venues').append(c);
 }
 $('ev-checked').textContent='Listings checked '+fmt(data.checked,{month:'long',day:'numeric',year:'numeric'})+'.';
}
document.querySelectorAll('[data-period]').forEach(b=>b.addEventListener('click',()=>{
 period=b.dataset.period;date='';month=new Date(initialMonth);
 document.querySelectorAll('[data-period]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 render();
}));
$('ev-free').addEventListener('click',e=>{free=!free;e.currentTarget.setAttribute('aria-pressed',String(free));render();});
$('ev-clear').addEventListener('click',()=>{date='';render();$('ev-agenda-title').focus({preventScroll:true});});
$('ev-witch').addEventListener('click',()=>{
 const isWitch=$('ev-category').value==='witch';
 $('ev-category').value=isWitch?'':'witch';date='';render();
});
for(const id of ['ev-category','ev-town'])$(id).addEventListener('change',()=>{render();});
for(const [id,step] of [['ev-prev',-1],['ev-next',1]])$(id).addEventListener('click',()=>{month=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+step,1,12));date='';render();});
listings();if(weird)$('ev-category').value='witch';render();
})();
