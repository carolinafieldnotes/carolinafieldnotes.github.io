(function(){
  'use strict';
  const root=new URL('../../',document.currentScript.src);
  const deck=window.FIELDNOTES_DECK||[];
  const make=(tag,text,className)=>{const p=document.createElement(tag);if(text)p.textContent=text;if(className)p.className=className;return p;};
  const el=(id)=>document.getElementById(id);
  const link=(text,path)=>{const p=make('a',text);p.href=new URL(path,root);return p;};
  const contextual={
    'haunted.html':'hoffman','dark-belmont.html':'climax','high-strangeness.html':'belmont-sky','gaston.html':'shoals',
    'crowders-mines.html':'wavy','lithium-mines.html':'yellow','caves.html':'boone','infrastructure-atlas.html':'crowders',
    'map-desk.html':'hardin','north-belmont.html':'millvillage','belmont-storms.html':'june','waterrock.html':'waterrock',
    'gaston-cemeteries.html':'millvillage','county-gaston.html':'wavy','county-mcdowell.html':'linville','county-rutherford.html':'gneiss',
    'county-brunswick.html':'maco','county-bladen.html':'bays','county-chatham.html':'rain','county-swain.html':'proctor','county-davidson.html':'boone'
  };
  const rotate=(arr)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const file=location.pathname.split('/').pop()||'index.html';
  if(!['field-station.html','lucky-dip.html'].includes(file)){
    const footer=document.querySelector('footer');
    const box=make('aside',null,'play-footer');box.setAttribute('aria-label','Playful ways to explore');
    const wrap=make('div',null,'wrap'),nav=make('nav',null,'play-footer-doors');
    nav.setAttribute('aria-label','Field Station shortcuts');nav.append(link('✦ Field Station','field-station.html'),link('Lucky Dip','lucky-dip.html'));
    wrap.append(nav);
    let pick=deck.find(x=>x.id===contextual[file]);
    if(!pick && file.startsWith('county-')) {
      const county=file.slice(7,-5).replace(/-/g,' ').toLowerCase();
      pick=deck.find(x=>x.place.toLowerCase().includes(county+' county'));
    }
    if(pick) {
      const drawer=make('details',null,'play-drawer');
      drawer.append(make('summary','Pull the side drawer'),make('p',pick.clue),link(pick.title,pick.href));
      wrap.append(drawer);
    }
    box.append(wrap);if(footer) footer.before(box);else document.body.append(box);
  }
  const lamp=el('station-lamp');
  if(lamp){
    const window=el('station-window'), secret=el('station-secret');
    lamp.addEventListener('click',()=>{
      const lit=lamp.getAttribute('aria-pressed')!=='true';
      lamp.setAttribute('aria-pressed',String(lit));
      window.classList.toggle('lit',lit);
      secret.hidden=!lit;
      el('station-lamp-label').textContent=lit?'Light’s on':'Switch on the lamp';
    });
  }
  const draw=el('lucky-draw');
  if(!draw || !deck.length) return;
  const category=el('lucky-category'), near=el('lucky-near');
  let queue=[],last='';
  const figure=el('lucky-photo'),stamp=el('lucky-stamp'),caption=el('lucky-caption');
  const update=()=>{
    let out=deck.filter(x=>(!near.checked||x.local)&&(!category.value||x.kind===category.value));
    if(!out.length) out=deck;
    if(!queue.length){
      queue=rotate(out);
      if(queue.length>1 && queue[queue.length-1].id===last){[queue[0],queue[queue.length-1]]=[queue[queue.length-1],queue[0]];}
    }
    const x=queue.pop();last=x.id;
    el('lucky-kind').textContent=x.kind;
    el('lucky-place').textContent=x.place;
    el('lucky-title').textContent=x.title;
    el('lucky-clue').textContent=x.clue;
    el('lucky-open').href=new URL(x.href,root);
    figure.hidden=!x.img;
    stamp.hidden=!!x.img;
    if(x.img){
      figure.src=new URL(x.img,root);figure.alt=x.alt;
    }else{
      figure.removeAttribute('src');figure.alt='';
    }
    caption.textContent=x.id==='gneiss'?'Dsdugan / Wikimedia Commons · CC BY-SA 4.0. Full attribution in the record.':'';
    caption.hidden=!caption.textContent;
    el('lucky-status').textContent=x.title+' · '+x.place;
    el('lucky-shell').classList.remove('pop');
    requestAnimationFrame(()=>el('lucky-shell').classList.add('pop'));
  };
  for(const kind of [...new Set(deck.map(x=>x.kind))])category.add(new Option(kind,kind));
  category.addEventListener('change',()=>{queue=[];update();});
  near.addEventListener('change',()=>{queue=[];update();});
  draw.addEventListener('click',update);
  for(const c of document.querySelectorAll('.lucky-control'))c.hidden=false;
  update();
})();
