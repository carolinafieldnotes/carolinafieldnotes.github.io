(() => {
  'use strict';
  const controls = document.getElementById('explore-controls');
  if (!controls) return;
  const query = document.getElementById('ex-query');
  const scope = document.getElementById('ex-scope');
  const kind = document.getElementById('ex-kind');
  const count = document.getElementById('ex-count');
  const zero = document.getElementById('ex-empty');
  const groups = [...document.querySelectorAll('.explore-results')];
  const normalize = s => s.normalize('NFKD').toLowerCase().replace(/[’']/g, '').replace(/[\u0300-\u036f]/g, '');
  const cards = groups.flatMap(group => [...group.querySelectorAll('.explore-card')].map(card => ({
    group, card, text:normalize(card.textContent), local:card.dataset.area === 'local'
  })));
  function loadLocation() {
    const fragment = location.hash.slice(1);
    const quick = /^browse-(abandoned|haunted)$/.exec(fragment);
    const options = new URLSearchParams(fragment.startsWith('filter=') ? fragment.slice(7) : location.search);
    const category = quick?.[1] || options.get('kind');
    kind.value = ['abandoned', 'haunted'].includes(category) ? category : 'all';
    scope.value = !quick && options.get('scope') === 'local' ? 'local' : 'all';
    query.value = quick ? '' : (options.get('q') || '').slice(0, 100);
  }
  loadLocation();
  function update(persist) {
    const terms = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
    const shown = new Map(groups.map(group => [group, 0]));
    for (const x of cards) {
      const ok = (kind.value === 'all' || kind.value === x.group.dataset.kind) &&
        (scope.value === 'all' || x.local) && terms.every(term => x.text.includes(term));
      x.card.hidden = !ok;
      if (ok) shown.set(x.group, shown.get(x.group) + 1);
    }
    let total = 0;
    for (const [group, n] of shown) { group.hidden = n === 0; total += n; }
    zero.hidden = total !== 0;
    count.textContent = total + (total === 1 ? ' place or story' : ' places and stories');
    if (persist) {
      const options = new URLSearchParams();
      for (const [k, v] of [['q', query.value.trim()], ['scope', scope.value], ['kind', kind.value]]) {
        if (v && v !== 'all') options.set(k, v);
      }
      history.replaceState(null, '', location.pathname + (options.size ? '#filter=' + options : '#browse'));
    }
  }
  controls.hidden = false;
  controls.addEventListener('submit', event => event.preventDefault());
  query.addEventListener('input', () => update(true));
  [scope, kind].forEach(control => control.addEventListener('change', () => update(true)));
  document.getElementById('ex-clear').addEventListener('click', () => {
    query.value = ''; scope.value = 'all'; kind.value = 'all'; update(true); query.focus();
  });
  window.addEventListener('hashchange', () => { loadLocation(); update(false); });
  update(false);
})();
