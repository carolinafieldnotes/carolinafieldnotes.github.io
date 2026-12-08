(() => {
  const $=id=>document.getElementById(id);
  const controls=$('infra-controls'), map=$('infra-map');
  if(!controls||!map) return;
  const pinChoices=$('infra-pin-choices');
  const q=$('infra-query'),county=$('infra-county'),category=$('infra-category'),tier=$('infra-tier'),more=$('infra-more'),count=$('infra-count'),notice=$('infra-coverage-note');
  const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const records=Array.from(document.querySelectorAll('.infra-record'),el=>({el,id:el.id,county:el.dataset.counties.split('|'),cat:el.dataset.cat,tier:el.dataset.tier,search:normalize(el.dataset.search)}));
  const byId=new Map(records.map(r=>[r.id,r]));
  const pins=Array.from(map.querySelectorAll('[data-id]'));
  const countyShapes=Array.from(map.querySelectorAll('[data-county]'));
  let shown=[],limit=14,selected='',filterState;
  function isMatch(r,f){
    return (!f.county||r.county.includes(f.county))&&(!f.cat||r.cat===f.cat)&&(!f.tier||r.tier===f.tier)&&f.words.every(s=>r.search.includes(s));
  }
  const readForm=()=>({county:county.value,cat:category.value,tier:tier.value,words:normalize(q.value).split(' ').filter(Boolean)});
  const countySlug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const counties=new Map(Array.from(county.options,o=>[countySlug(o.value),o.value]));
  const countyAnchor=()=>county.value?'county-'+countySlug(county.value):'inventory';
  function setUrl(id=''){
    const u=new URL(location.href);
    u.searchParams.delete('county');
    u.hash=id?(county.value?id+'--'+countyAnchor():id):countyAnchor();
    history.replaceState(null,'',u);
  }
  function render(){
    pinChoices.hidden=true;
    filterState=readForm();
    shown=records.filter(r=>isMatch(r,filterState));
    const ids=new Set(shown.map(r=>r.id));
    const shelf=new Set(shown.slice(0,limit).map(r=>r.id));
    if(selected&&ids.has(selected)) shelf.add(selected);
    for(const r of records) r.el.hidden=!shelf.has(r.id);
    for(const m of pins){
      const id=m.dataset.id;
      m.toggleAttribute('hidden',!ids.has(id));
      m.classList.toggle('is-selected',id===selected);
    }
    for(const m of countyShapes) m.classList.toggle('is-selected',m.dataset.county===county.value);
    count.textContent=shown.length?(shelf.size+' shown · '+shown.length+' matching '+(shown.length===1?'record':'records')):'No location records match these filters.';
    more.hidden=shelf.size>=shown.length;
    notice.hidden=!county.value;
    if(county.value){
      const all=records.filter(r=>r.county.includes(county.value)).length;
      notice.textContent=all ? county.value+' County · '+all+' atlas '+(all===1?'record':'records')+' before other filters.' : county.value+' County was screened; the atlas records no site-level conclusion.';
    }
  }
  function resetFilters(keepCounty=false){
    q.value='';category.value='';tier.value='';
    if(!keepCounty) county.value='';
    limit=14;selected='';
  }
  function openRecord(id,scroll=true){
    const r=byId.get(id);
    if(!r) return false;
    if(!isMatch(r,readForm())) resetFilters(county.value&&r.county.includes(county.value));
    selected=id;
    render();
    r.el.open=true;
    setUrl(id);
    if(scroll){r.el.scrollIntoView({block:'start'});r.el.querySelector('summary').focus({preventScroll:true});}
    return true;
  }
  function refresh(){
    selected='';limit=14;render();setUrl('');
  }
  for(const x of [q,county,category,tier]){
    x.addEventListener(x===q?'input':'change',refresh);
  }
  $('infra-reset').addEventListener('click',()=>{resetFilters();refresh();q.focus();});
  for(const m of countyShapes) m.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const current=county.value;
    resetFilters();
    county.value=current===m.dataset.county?'':m.dataset.county;
    refresh();
  });
  for(const m of pins) m.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const circle=m.querySelector('circle'), matrix=map.getScreenCTM();
    if(matrix&&e.detail>0){
      const x=Number(circle.getAttribute('cx')),y=Number(circle.getAttribute('cy'));
      const near=pins.filter(pin=>{
        if(pin.hasAttribute('hidden'))return false;
        const c=pin.querySelector('circle'),dx=Number(c.getAttribute('cx'))-x,dy=Number(c.getAttribute('cy'))-y;
        return Math.hypot(dx*matrix.a+dy*matrix.c,dx*matrix.b+dy*matrix.d)<=10;
      });
      if(near.length>1){
        const label=document.createElement('p');
        label.textContent=near.length+' records are close together. Choose one:';
        const buttons=near.map(pin=>{
          const button=document.createElement('button');
          button.type='button';button.className='btn';button.textContent=pin.getAttribute('aria-label');
          button.addEventListener('click',()=>openRecord(pin.dataset.id));return button;
        });
        pinChoices.replaceChildren(label,...buttons);pinChoices.hidden=false;
        pinChoices.scrollIntoView({block:'nearest'});buttons[0].focus({preventScroll:true});
        return;
      }
    }
    openRecord(m.dataset.id);
  });
  for(const b of document.querySelectorAll('[data-category]')) b.addEventListener('click',()=>{
    category.value=b.dataset.category===category.value?'':b.dataset.category;refresh();
  });
  more.addEventListener('click',()=>{
    const prior=limit;limit+=14;render();shown[prior]?.el.querySelector('summary')?.focus();
  });
  for(const node of document.querySelectorAll('input[data-list]')){
    node.closest('label').hidden=false;
    const parent=$(node.dataset.list),out=parent.querySelector('output'),rows=Array.from(parent.querySelectorAll('[data-follow]'),el=>({el,key:normalize(el.dataset.follow)}));
    node.addEventListener('input',()=>{
      const words=normalize(node.value).split(' ').filter(Boolean);let matches=0;
      for(const {el,key} of rows){el.hidden=!words.every(w=>key.includes(w));if(!el.hidden)matches++;}
      out.textContent=words.length?matches+' of '+rows.length+' matching records':'';
    });
  }
  function route({initial=false}={}){
    let hash='';
    try{hash=decodeURIComponent(location.hash.slice(1));}catch{/* leave default view */}
    const [pageHash, contextHash]=hash.split('--');
    const countyHash=contextHash||(pageHash.startsWith('county-')?pageHash:'');
    const byFragment=countyHash.startsWith('county-')?counties.get(countyHash.slice(7)):undefined;
    const oldCounty=new URL(location.href).searchParams.get('county');
    const legacy=counties.get(countySlug(oldCounty||''))===oldCounty?oldCounty:'';
    if(byFragment||legacy||(!initial&&pageHash==='inventory')){
      resetFilters();county.value=byFragment||legacy||'';
    }
    if(openRecord(pageHash,!initial)){
      if(initial&&contextHash) requestAnimationFrame(()=>byId.get(pageHash).el.scrollIntoView({block:'start'}));
      return;
    }
    render();
    if(legacy) setUrl('');
    if(byFragment&&!contextHash) requestAnimationFrame(()=>$('inventory').scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',()=>route());
  controls.hidden=false;$('infra-profile').hidden=false;
  route({initial:true});
})();
