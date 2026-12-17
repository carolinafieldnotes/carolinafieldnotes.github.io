(() => {
  const filters=document.getElementById('ledger-filter');
  if (!filters) return;
  const by=id=>document.getElementById(id);
  const q=by('ledger-query'), kind=by('ledger-kind'), area=by('ledger-area'), out=by('ledger-results');
  const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const regions=Array.from(document.querySelectorAll('.ledger-region'),section=>({section,cases:Array.from(section.querySelectorAll('.ledger-case'),el=>({el,search:normalize(el.textContent+' '+by('notes-'+el.id).textContent),types:el.dataset.kind.split(' ')}))}));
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
    out.textContent=count ? count+' '+(count===1?'story':'stories')+' shown' : 'No matching stories. Try a shorter search or select All.';
  }
  q.addEventListener('input',update);kind.addEventListener('change',update);area.addEventListener('change',update);
  // A direct link can point inside the source note or to a previously filtered story.
  function revealTarget(){
    const target=by(location.hash.slice(1));
    if (!target) return;
    const note=target.closest('#oddity-notes');
    const story=target.closest('.ledger-case');
    if (note) note.open=true;
    else if (story?.hidden || target.closest('.ledger-region')?.hidden) {
      q.value=kind.value=area.value='';
      update();
    } else return;
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',revealTarget);
  filters.hidden=false;
  update();
  revealTarget();
})();
