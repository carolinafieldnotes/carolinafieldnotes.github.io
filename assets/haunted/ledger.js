(() => {
  const filters=document.getElementById('ledger-filter');
  if (!filters) return;
  const by=id=>document.getElementById(id);
  const q=by('ledger-query'), kind=by('ledger-kind'), area=by('ledger-area'), out=by('ledger-results');
  const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const regions=Array.from(document.querySelectorAll('.ledger-region'),section=>({section,cases:Array.from(section.querySelectorAll('.ledger-case'),el=>({el,search:normalize(el.textContent),types:el.dataset.kind.split(' ')}))}));
  function update(){
    const tokens=normalize(q.value).split(' ').filter(Boolean);
    let count=0;
    for(const {section,cases} of regions){
      let shown=0;
      for(const {el,search,types} of cases){
        el.hidden=!!((kind.value&&!types.includes(kind.value))||(area.value&&area.value!==section.dataset.area)||!tokens.every(t=>search.includes(t)));
        if(!el.hidden) shown++;
      }
      section.hidden=shown===0;count+=shown;
    }
    out.textContent=count ? count+' '+(count===1?'file':'files')+' shown' : 'No matching files. Try a shorter search or select All.';
  }
  q.addEventListener('input',update);kind.addEventListener('change',update);area.addEventListener('change',update);
  filters.hidden=false;
  update();
})();
