(() => {
  const $ = id => document.getElementById(id);
  const tools = $('holler-tools'), grid = $('holler-grid');
  if (!tools || !grid) return;
  const cards = Array.from(grid.querySelectorAll('.holler-card'));
  const pins = Array.from(document.querySelectorAll('.holler-map a[data-ref]'));
  const q = $('holler-query'), county = $('holler-county'), status = $('holler-count');
  function refresh() {
    let visible = 0;
    const found = new Set();
    const words = q.value.trim().toLowerCase().split(/ +/).filter(Boolean);
    for (const card of cards) {
      const match = (!county.value || card.dataset.counties.split('|').includes(county.value))
        && words.every(term => card.dataset.terms.includes(term));
      card.hidden = !match;
      if (match) { visible++; found.add(card.id); }
    }
    pins.forEach(pin => {
      if (found.has(pin.dataset.ref)) pin.removeAttribute('hidden');
      else pin.setAttribute('hidden','');
    });
    status.textContent = visible + ' of ' + cards.length + ' verified ' + (cards.length === 1 ? 'view' : 'views');
    $('holler-none').hidden = visible !== 0;
  }
  function clear() {q.value = ''; county.value = ''; refresh();}
  function openHash() {
    const id = location.hash.slice(1);
    pins.forEach(pin => pin.classList.toggle('selected',pin.dataset.ref === id));
    const card = cards.find(el => el.id === id);
    if (card && card.hidden) { clear(); card.scrollIntoView(); }
  }
  q.addEventListener('input',refresh);
  county.addEventListener('change',refresh);
  tools.addEventListener('submit', e=>{e.preventDefault();refresh();});
  $('holler-clear').addEventListener('click',()=>{clear();q.focus();});
  window.addEventListener('hashchange',openHash);
  const entryCounty = new URLSearchParams(location.search).get('county');
  if (entryCounty && Array.from(county.options).some(o => o.value === entryCounty)) county.value = entryCounty;
  refresh();openHash();tools.hidden=false;
})();
