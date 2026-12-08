(() => {
  const root = document.querySelector('#lead-map'), base = window.fieldnotesLeadsBase;
  if (!root || !base) return;
  const residential = root.dataset.kind === 'residential';
  const W = 820, H = 620;
  const elem = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const svg = (tag, attrs = {}) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    return n;
  };
  const letters = { point: residential ? 'County address point' : 'Worksheet map point',
    parcel: 'Parcel center, not the building', area: 'Area search only', none: 'No verified map point' };
  const records = [...document.querySelectorAll('.rl-card[data-pin]')].map(card => {
    const [lat, lon] = card.dataset.coords.split(',').map(Number);
    const [x, y] = [lon,lat].map((d,i) => {
      const [origin,offset,scale] = base.projection[i];
      return (d-origin)*scale+offset;
    });
    return { card, id:card.id, title:card.querySelector('h2').textContent, town:card.dataset.community,
      kind:card.dataset.pin, x,y, point:Number.isFinite(lat)&&Number.isFinite(lon)&&lat>30&&lon<-70,
      links:[...card.querySelectorAll('.field-map-pair a')] };
  });
  root.innerHTML = `<header class="lm-header"><div><p class="kicker">Gaston County · Field map</p><h2 id="lead-map-heading">Explore the leads on a map</h2></div><p id="lm-count" role="status"></p></header>
    <div class="lm-grid"><div class="lm-atlas">
      <div class="lm-toolbar" aria-label="Map controls">
        <button id="lm-plus" type="button" aria-label="Zoom in">+</button><button id="lm-minus" type="button" aria-label="Zoom out">−</button>
        <button id="lm-fit" type="button">Fit pins</button><button id="lm-reset" type="button">Full county</button>
        <span class="lm-north" aria-label="North is up">↑ N</span>
      </div>
      <div id="lm-viewport" tabindex="0" aria-label="Lead map. Use arrow keys to pan when zoomed, plus or minus to zoom, or use the lead picker.">
        <div id="lm-markers" aria-label="Map markers"></div>
        <div id="lm-scale" aria-hidden="true"></div>
      </div>
      <div class="lm-legend"><span><i></i>${letters.point}</span>${residential?'<span><i class="parcel"></i>Parcel center</span>':''}<span><i class="group">3</i>Group of nearby leads</span></div>
      <p class="lm-help">Tap a dot for the lead, or a number to separate nearby leads. Zoom in to drag the map.</p>
    </div>
    <div class="lm-side">
      ${residential?'':'<label class="lm-picker-label" for="lm-query">Filter leads<input id="lm-query" type="search" placeholder="Try mill or Belmont" maxlength="100"></label>'}
      <label class="lm-picker-label" for="lm-picker">Jump to a lead<select id="lm-picker"></select></label>
      <div id="lm-detail" aria-live="polite"></div>
      <p class="lm-help">${residential?'The search and filters above also filter the pins.':'Area searches and the lead without a location are in the picker, not pinned to the map.'}</p>
    </div></div>`;
  const at = name => root.querySelector('#lm-'+name);
  const viewport = at('viewport'), markerLayer = at('markers'), picker = at('picker'), detail = at('detail');
  const art = svg('svg',{viewBox:`0 0 ${W} ${H}`,'aria-hidden':'true',focusable:'false'});
  const world = svg('g'), towns = svg('g',{class:'lm-towns'});
  const clip = svg('clipPath',{id:'lm-boundary-clip'});
  clip.append(svg('path',{d:base.boundary}));art.append(clip);
  const municipalities = svg('path',{d:base.municipalities.join(' '),class:'lm-municipalities','clip-path':'url(#lm-boundary-clip)'});
  world.append(svg('path',{d:base.boundary,class:'lm-boundary'}),municipalities,towns);
  const townLabels = base.towns.map(town => {
    const g = svg('g');
    const label = svg('text',{x:town.x+9,y:town.y-7});
    label.textContent = town.name;
    g.append(svg('circle',{cx:town.x,cy:town.y,r:3}),label);
    towns.append(g);
    return {label,town};
  });
  art.append(world);
  viewport.prepend(art);
  let visible = records, selected = null, z = 1, tx = 0, ty = 0, drag = null, group = null;
  const bound = (val,min,max) => Math.max(min,Math.min(max,val));
  const moveTo = (zoom,x=W/2,y=H/2) => {
    const factor = bound(zoom,1,18)/z;
    tx=x-(x-tx)*factor;ty=y-(y-ty)*factor;z*=factor;
    render();
  };
  function center(x,y,zoom){
    z=bound(zoom,1,18);tx=W/2-x*z;ty=H/2-y*z;
    render();
  }
  function fit(list, maxZoom=8, minimum=1){
    const pts=list.filter(r=>r.point);
    if (!pts.length) return center(W/2,H/2,1);
    const xx=pts.map(p=>p.x), yy=pts.map(p=>p.y), loX=Math.min(...xx), hiX=Math.max(...xx), loY=Math.min(...yy), hiY=Math.max(...yy);
    center((loX+hiX)/2,(loY+hiY)/2,bound(Math.min(W*.76/Math.max(hiX-loX,1),H*.68/Math.max(hiY-loY,1)),minimum,maxZoom));
  }
  function button(text,id,cls){
    const b=elem('button','lm-dot '+cls,text);
    b.type='button';b.dataset.key=id;
    return b;
  }
  function render(){
    tx=bound(tx,W-W*z,0);ty=bound(ty,H-H*z,0);
    world.setAttribute('transform',`translate(${tx} ${ty}) scale(${z})`);
    at('plus').disabled=z>=18;at('minus').disabled=z<=1;
    viewport.classList.toggle('zoomed',z>1);
    const scaleMiles=base.scale*z*viewport.clientWidth/W;
    const miles=[.05,.1,.25,.5,1,2,3,5].filter(n=>n*scaleMiles<=72).pop()||.05;
    at('scale').style.width=(miles*scaleMiles)+'px';at('scale').textContent=miles+' mi';
    const pixels=viewport.clientWidth/W;
    const groups=[];
    const focused = markerLayer.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const font=Math.max(11,Math.min(15,pixels*19))/Math.max(pixels,.01)/z;
    for (const {label,town} of townLabels){
      label.style.fontSize=font+'px';
      label.style.strokeWidth=(2.5/Math.max(pixels,.01)/z)+'px';
      label.setAttribute('x',town.x+font*.4);label.setAttribute('y',town.y-font*.34);
      label.previousElementSibling.setAttribute('r',font*.14);
    }
    const pts=visible.filter(r=>r.point).slice().sort((a,b)=>a.x-b.x||a.y-b.y);
    for(const r of pts){
      const x=r.x*z+tx,y=r.y*z+ty;
      if (x<0||x>W||y<0||y>H) continue;
      const existing=groups.find(g=>Math.hypot(g.x-x,g.y-y)*pixels<39);
      if (existing) existing.items.push(r);
      else groups.push({x,y,items:[r]});
    }
    const fragment=document.createDocumentFragment();
    for(const g of groups){
      const many=g.items.length>1, record=g.items[0];
      const avg = key => g.items.reduce((s,r)=>s+r[key],0)/g.items.length*z+(key==='x'?tx:ty);
      const b=button(many ? String(g.items.length) : '',record.id,many?'group':record.kind);
      const name=many ? `${g.items.length} nearby leads` : record.title+' · '+letters[record.kind];
      b.setAttribute('aria-label',name);b.title=name;
      const on=g.items.includes(selected);
      b.classList.toggle('is-current',on);
      if (!many) b.setAttribute('aria-pressed',String(on));
      b.style.left=(avg('x')/W*100)+'%';b.style.top=(avg('y')/H*100)+'%';
      b.addEventListener('click',()=>{
        if (!many) return select(record,false);
        if(z<18) fit(g.items,Math.min(18,z*2.5),Math.min(18,z*1.75));
        showGroup(g.items);
      });
      fragment.append(b);
    }
    markerLayer.replaceChildren(fragment);
    if(focused) [...markerLayer.children].find(n=>n.dataset.key===focused)?.focus({preventScroll:true});
  }
  function showGroup(items){
    group=items;selected=null;picker.value='';render();
    const label=elem('label','lm-picker-label',items.length+' nearby leads');
    const list=elem('select');
    list.append(new Option('Choose a lead in this group…',''));
    for(const r of items.slice().sort((a,b)=>a.title.localeCompare(b.title))) list.append(new Option(r.title,r.id));
    list.addEventListener('change',()=>{const r=items.find(v=>v.id===list.value);if(r)select(r,true)});
    label.append(list);detail.replaceChildren(label);
    list.focus({preventScroll:true});
    if(list.getBoundingClientRect().bottom>window.innerHeight) list.scrollIntoView({block:'nearest'});
  }
  function describe(r){
    if(!r) {
      detail.replaceChildren(elem('p','lm-prompt',visible.length?'Pick a dot or choose a lead to open its notes and map links.':'No leads match these filters.'));
      return;
    }
    const title=elem('h3','',r.title);title.tabIndex=-1;
    const region=elem('p','lm-place',[r.town,letters[r.kind]].filter(Boolean).join(' · '));
    const actions=elem('div','lm-actions');
    const jump=elem('a','lm-record','Read full lead ↓');jump.href='#'+r.id;
    actions.append(jump);
    for (const source of r.links) actions.append(elem('a','',source.textContent)),actions.lastChild.href=source.getAttribute('href');
    detail.replaceChildren(title,region,actions);
  }
  function select(r,zoom,focus=true){
    group=null;selected=r;picker.value=r?.id||'';
    if(r?.point&&zoom) center(r.x,r.y,Math.max(z,4)); else render();
    describe(r);
    if(focus&&r) {
      detail.querySelector('h3').focus({preventScroll:true});
      if(detail.getBoundingClientRect().bottom>window.innerHeight) detail.scrollIntoView({block:'nearest'});
    }
  }
  function filter(resetView){
    const q=at('query')?.value.trim().toLowerCase().split(/\s+/).filter(Boolean)||[];
    const before=visible;
    visible=records.filter(r=>residential ? !r.card.hidden :
      q.every(term=>r.card.textContent.toLowerCase().includes(term)));
    if(!residential) for(const r of records) r.card.hidden=!visible.includes(r);
    if(before.length===visible.length&&before.every((r,i)=>r===visible[i])&&resetView) return;
    const sorted=visible.slice().sort((a,b)=>a.title.localeCompare(b.title));
    const choices=[new Option(visible.length?'Choose a lead…':'No matching leads','')];
    for (const [heading, list] of [['On the map',sorted.filter(r=>r.point)],['Area search or no map point',sorted.filter(r=>!r.point)]]){
      if(!list.length)continue;
      const partition=document.createElement('optgroup');partition.label=heading;
      for(const r of list) partition.append(new Option(r.title,r.id));
      choices.push(partition);
    }
    picker.replaceChildren(...choices);picker.disabled=!sorted.length;
    const pins=visible.filter(r=>r.point).length;
    at('count').textContent=`${pins} of ${visible.length} ${visible.length===1?'lead':'leads'} on the map`;
    if(group||!visible.includes(selected)) select(null,false,false);
    else picker.value=selected.id;
    if(resetView)fit(visible);
  }
  picker.addEventListener('change',()=>select(visible.find(r=>r.id===picker.value)||null,true));
  at('query')?.addEventListener('input',()=>filter(true));
  if (residential) new MutationObserver(()=>filter(true)).observe(document.querySelector('.rl-grid'),{attributes:true,attributeFilter:['hidden'],subtree:true});
  at('plus').onclick=()=>moveTo(z*1.55);
  at('minus').onclick=()=>moveTo(z/1.55);
  at('fit').onclick=()=>fit(visible);
  at('reset').onclick=()=>center(W/2,H/2,1);
  viewport.addEventListener('keydown',e=>{
    if(e.target!==viewport) return;
    const shift={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]}[e.key];
    if (shift&&z>1){e.preventDefault();tx+=shift[0];ty+=shift[1];render()}
    else if (e.key==='+'||e.key==='='){e.preventDefault();moveTo(z*1.55)}
    else if (e.key==='-'){e.preventDefault();moveTo(z/1.55)}
  });
  viewport.addEventListener('pointerdown',e=>{
    if (z===1||e.button!==0||e.target.closest('button')) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    const factor=W/viewport.getBoundingClientRect().width;
    tx+=(e.clientX-drag.x)*factor;ty+=(e.clientY-drag.y)*factor;
    drag.x=e.clientX;drag.y=e.clientY;render();
  });
  viewport.addEventListener('lostpointercapture',()=>{drag=null;viewport.classList.remove('dragging')});
  for (const r of records.filter(r=>r.point)){
    const show=elem('button','lm-show','Show on this map');show.type='button';
    show.onclick=()=>{select(r,true,false);root.scrollIntoView({block:'start'});detail.querySelector('h3').focus({preventScroll:true})};
    r.card.querySelector('.field-map-pair').append(show);
  }
  root.hidden=false;filter(false);center(W/2,H/2,1);
  new ResizeObserver(()=>render()).observe(viewport);
})();
