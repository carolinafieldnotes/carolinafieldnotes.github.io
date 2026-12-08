(() => {
  const el = id => document.getElementById('cem-'+id);
  const root = el('svg');
  if (!root) return;
  const ns='http://www.w3.org/2000/svg', W=820, H=620;
  const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const draw=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
  const link=(href,label,cls)=>{const n=make('a',cls,label);n.href=href;n.target='_blank';n.rel='noopener noreferrer';return n};
  const service='https://gis.gastoncountync.gov/publicgis/rest/services/PublicGIS/Cemeteries/MapServer/15';
  const category={mapped:'County placement method recorded',approximate:'Approximate or method not stated',historical:'Original location / relocation noted'};
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  let data, selected=null, scale=1, tx=0,ty=0, drag=null, showing=[];
  const nodes=new Map();
  const search=el('search'), filter=el('filter'), map=el('world'), tip=el('tooltip'), list=el('list');
  function clamp(){
    tx=Math.max(W-W*scale,Math.min(0,tx));ty=Math.max(H-H*scale,Math.min(0,ty));
    map.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`);
    for(const {dot,hit} of nodes.values()){
      dot.setAttribute('r', (dot.parentNode.classList.contains('selected') ? 6.9 : 3.9)/Math.sqrt(scale));
      hit.setAttribute('r',9/Math.sqrt(scale));
    }
    for(const label of el('towns').children){label.style.fontSize=(14/Math.pow(scale,.8))+'px';label.style.strokeWidth=(3/scale)+'px';}
    el('zoom-in').disabled=scale>=6;el('zoom-out').disabled=scale<=1;
    tip.hidden=true;
    root.classList.toggle('is-zoomed',scale>1);
    if(data) el('scale-label').textContent=(3/scale>=1 ? (3/scale).toFixed(1).replace(/\.0$/,'') : (3/scale).toFixed(2))+' mi';
  }
  function zoom(next,cx=W/2,cy=H/2){
    const k=Math.min(6,Math.max(1,next));const r=k/scale;
    tx=cx-(cx-tx)*r;ty=cy-(cy-ty)*r;scale=k;clamp();
  }
  function focus(rec){if(scale<3)scale=3;tx=W/2-rec.x*scale;ty=H/2-rec.y*scale;clamp()}
  function labels(r){
    const basis=r.method==='Not recorded' ? 'County GIS does not record a method.' : 'County location method: '+r.method+'.';
    const where=r.location==='historical' ? 'Original site, relocation reported' : category[r.location];
    return [where,basis];
  }
  function showDetail(rec){
    const detail=el('detail');
    if(!rec){detail.replaceChildren(make('p','kicker','Selected record'),make('h3','','Pick a cemetery'),make('p','','Tap a marker or select a name below.'));return}
    const [where,basis]=labels(rec);
    const heading=make('h3','',rec.name);
    const badge=make('p','cem-badge '+rec.location,where);
    const coords=make('p','cem-coords',rec.lat.toFixed(6)+', '+rec.lon.toFixed(6));
    const body=[make('p','kicker','Selected record'),heading,badge,coords,make('p','cem-note',basis+' Coordinates mark the GIS footprint, not an individual grave.')];
    if(rec.note)body.push(make('p','sourcebox',rec.note));
    const facts=make('dl','cem-facts');
    for(const [label,value] of [['County status',rec.status||'Not recorded'],['USGS quadrangle',rec.quad],['Graves, as recorded',rec.graves],['Deed book / page',rec.deed],['Plat book / page',rec.plat],['GIS last-maintained field',rec.recordDate],['County object ID',rec.id]]){
      if(!value)continue;const d=make('div');d.append(make('dt','',label),make('dd','',String(value)));facts.append(d);
    }
    body.push(facts);
    const links=make('div','cem-detail-links');
    const href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(rec.lat+','+rec.lon);
    const appleHref='https://maps.apple.com/place?coordinate='+rec.lat+','+rec.lon;
    links.append(link(href,'Google Maps','btn primary'),link(appleHref,'Apple Maps','btn'),link(service+'/query?where='+encodeURIComponent('OBJECTID='+rec.id)+'&outFields=OBJECTID%2CNAME%2CMETHOD%2CSTATUS%2CUSGS_QUAD&returnGeometry=false&f=pjson','County GIS record','minor'));
    if(rec.extraLink)links.append(link(rec.extraLink,'2022 Army Corps project map','minor'));
    body.push(links);detail.replaceChildren(...body);
  }
  function select(rec,center,fromMap=false){
    if (selected) {
      const prev=nodes.get(selected.id);prev.marker.classList.remove('selected');
      prev.button.setAttribute('aria-pressed','false');
    }
    selected=rec;
    if(rec){
      const n=nodes.get(rec.id);
      n.marker.classList.add('selected');n.button.setAttribute('aria-pressed','true');
      el('markers').append(n.marker);
      el('site-outline').replaceChildren(draw('path',{d:rec.shape,'fill-rule':'evenodd'}));
      if (center)focus(rec);else clamp();
      if(fromMap && list.contains(n.li))list.scrollTop=Math.max(0,n.li.offsetTop-list.offsetTop-list.clientHeight*.25);
    } else el('site-outline').replaceChildren();
    showDetail(rec);
  }
  function apply(){
    const words=norm(search.value).split(' ').filter(Boolean);
    showing=data.records.filter(r=>(!filter.value||r.location===filter.value)&&words.every(w=>w.length === 1 ? r.lookup.split(' ').includes(w) : r.lookup.includes(w)));
    const found=new Set(showing.map(r=>r.id));
    for(const [id,n] of nodes) n.marker.classList.toggle('filtered',!found.has(id));
    list.replaceChildren(...showing.map(r=>nodes.get(r.id).li));
    list.scrollTop=0;
    el('results').textContent=showing.length+' of '+data.records.length+' records';
    if(selected&&!found.has(selected.id)){select(null,false);clamp()}
  }
  function local(e){
    const p=root.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    return p.matrixTransform(root.getScreenCTM().inverse());
  }
  root.addEventListener('pointerdown',e=>{
    if(scale<=1||e.target.closest('[data-point]')||e.button!==0)return;
    const p=local(e);drag={px:p.x,py:p.y,tx,ty};
    root.setPointerCapture(e.pointerId);root.classList.add('dragging');
  });
  root.addEventListener('pointermove',e=>{
    if(!drag)return;const p=local(e);tx=drag.tx+p.x-drag.px;ty=drag.ty+p.y-drag.py;clamp();
  });
  for(const t of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(t,()=>{drag=null;root.classList.remove('dragging')});
  root.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='+')zoom(scale*1.6);else if(e.key==='-')zoom(scale/1.6);else{
      tx+=e.key==='ArrowLeft'?50:e.key==='ArrowRight'?-50:0;
      ty+=e.key==='ArrowUp'?50:e.key==='ArrowDown'?-50:0;clamp();
    }
  });
  el('zoom-in').addEventListener('click',()=>zoom(scale*1.6));
  el('zoom-out').addEventListener('click',()=>zoom(scale/1.6));
  el('reset').addEventListener('click',()=>zoom(1));
  function load(d){
    data=d;
    el('boundary').setAttribute('d',d.boundary);el('clip-path').setAttribute('d',d.boundary);
    el('scale-bar').setAttribute('d',`M48 574h${d.scale}m-${d.scale}-5v10m${d.scale}-10v10`);
    el('municipalities').append(...d.municipalities.map(p=>draw('path',{d:p,'fill-rule':'evenodd'})));
    for(const t of d.towns){
      const m=draw('text',{x:t.x,y:t.y,'text-anchor':'middle'});
      m.textContent=t.name;el('towns').append(m);
    }
    for(const r of d.records){
      r.lookup=norm([r.name,r.quad,...(r.aliases||[]),r.id].join(' '));
      const marker=draw('g',{class:'cem-marker '+r.location,'data-point':r.id,transform:`translate(${r.x} ${r.y})`});
      const hit=draw('circle',{class:'cem-hit',r:9}),dot=draw('circle',{class:'cem-dot',r:3.9});
      marker.append(hit,dot);el('markers').append(marker);
      marker.addEventListener('click',()=>select(r,false,true));
      marker.addEventListener('pointerenter',e=>{
        if(e.pointerType!=='mouse'||drag)return;
        const b=el('viewport').getBoundingClientRect();
        tip.textContent=r.name;tip.hidden=false;
        tip.style.left=Math.max(5,Math.min(e.clientX-b.left+9,b.width-tip.offsetWidth-5))+'px';
        tip.style.top=Math.max(4,e.clientY-b.top-tip.offsetHeight-8)+'px';
      });
      marker.addEventListener('pointerleave',()=>{tip.hidden=true});
      const li=make('li'),button=make('button','',r.name);
      button.type='button';button.setAttribute('aria-pressed','false');
      button.addEventListener('click',()=>select(r,true));
      li.append(button);nodes.set(r.id,{marker,dot,hit,li,button});
    }
    for(const [name,source] of d.leads){
      const li=make('li');li.append(make('strong','',name),make('span','',source));el('leads').append(li);
    }
    el('total').textContent=d.records.length;
    search.addEventListener('input',apply);filter.addEventListener('change',apply);
    apply();clamp();
    const match = d.records.find(r=>String(r.id)===new URLSearchParams(location.search).get('site'));
    if(match)select(match,true);
  }
  fetch('assets/gaston-cemeteries.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(load)
    .catch(()=>{el('results').replaceChildren(document.createTextNode('The map data did not load. '),link('downloads/Gaston-Cemetery-GIS-Index.csv','Open the index CSV.'));});
})();
