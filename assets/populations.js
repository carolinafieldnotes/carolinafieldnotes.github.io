(() => {
  const $ = id => document.getElementById(id);
  const results = $('pop-results');
  if (!results) return;
  const nf = new Intl.NumberFormat('en-US');
  const compare = new Intl.Collator('en-US', { sensitivity: 'base' }).compare;
  const num = v => nf.format(v);
  const percent = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%';
  const normalize = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const link = (href, text) => { const a = make('a',text); a.href=href; return a; };
  const plotRow = (label, value, width, tone) => {
    const row = make('div',undefined,'atlas-plot-row '+tone);
    const meta = make('div',undefined,'atlas-plot-meta');
    meta.append(make('span',label),make('b',num(value)));
    const track = make('span',undefined,'atlas-plot-track');
    const fill = make('span');
    fill.style.setProperty('--atlas-bar', width + '%');
    track.append(fill);
    track.setAttribute('aria-hidden','true');
    row.append(meta,track);
    return row;
  };
  function card(r) {
    const el = make('article',undefined,'atlas-pop-card');
    const h = make('h2'); h.append(link(r.href,r.name));
    const county = make('p',r.county, 'kicker');
    const trend = make('p',percent(r.change)+' from recorded peak', 'atlas-trend '+(r.change<0?'atlas-decline':'atlas-growth'));
    const plot = make('div',undefined,'atlas-comparison');
    const max = Math.max(r.peak,r.recent,1);
    plot.append(plotRow('Census peak · '+r.year,r.peak,r.peak/max*100,'atlas-peak'), plotRow('July 2025 estimate',r.recent,r.recent/max*100,'atlas-now'));
    const actions = make('div',undefined,'atlas-pop-links');
    const map = link(r.map,'Google Maps');
    map.target='_blank'; map.rel='noopener noreferrer';
    actions.append(link(r.href,'Read fieldnotes'),map);
    el.append(county,h,trend,plot,actions);
    return el;
  }
  const controls=$('pop-filters'), more=$('pop-more'), status=$('pop-count'), county=$('pop-county'), qry=$('pop-query'), order=$('pop-sort');
  let records=[], limit=24;
  function update() {
    const words = normalize(qry.value).split(' ').filter(Boolean);
    const shown=records.filter(r=>(!county.value || r.county===county.value)&&words.every(w=>r.search.includes(w)));
    const sorting={loss:(a,b)=>a.change-b.change,gain:(a,b)=>b.change-a.change,size:(a,b)=>b.recent-a.recent,oldest:(a,b)=>a.year-b.year,name:()=>0};
    shown.sort((a,b)=>sorting[order.value](a,b)||compare(a.name,b.name));
    results.replaceChildren(...shown.slice(0,limit).map(card));
    status.textContent = shown.length ? Math.min(shown.length,limit)+' shown · '+shown.length+(shown.length===1 ? ' matching town' : ' matching towns') : 'No towns match. Try another search or county.';
    more.hidden=shown.length<=limit;
  }
  fetch('assets/town-populations.json').then(response => {
    if (!response.ok) throw Error('data unavailable');
    return response.json();
  }).then(data => {
    records = data.map(([name,county,year,peak,recent,_vacancy,href,map])=>({name,county,year,peak,recent,href,map,change:(recent-peak)/peak*100,search: normalize(name+' '+county)}));
    for (const name of Array.from(new Set(records.map(x=>x.county))).sort(compare)) {
      const opt = make('option',name); opt.value=name; county.append(opt);
    }
    function reset() { limit=24; update(); }
    qry.addEventListener('input',reset); county.addEventListener('change',reset); order.addEventListener('change',reset);
    more.addEventListener('click',()=>{ const firstNew=limit; limit+=24; update(); results.children[firstNew]?.querySelector('h2 a')?.focus({preventScroll:true}); });
    controls.hidden=false; update();
  }).catch(()=>{results.textContent='The comparison cards couldn’t load. The original tables are still available below.';});
})();
