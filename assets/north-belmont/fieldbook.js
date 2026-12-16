(() => {
  const articles = [...document.querySelectorAll('.nb-record')];
  const select = document.getElementById('nb-select');
  const picked = document.getElementById('nb-picked');
  const filter = document.getElementById('nb-category');
  const search = document.getElementById('nb-search');
  const out = document.getElementById('nb-count');
  const pins = [...document.querySelectorAll('.nb-pin')];
  document.querySelector('.nb-controls').hidden = false;
  function filterList() {
    const values = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const a of articles) {
      const ok = (!filter.value || filter.value === a.dataset.cat) &&
        values.every(v => a.textContent.toLowerCase().includes(v));
      a.hidden = !ok;
      count += ok ? 1 : 0;
    }
    out.textContent = count + ' of ' + articles.length + ' records';
  }
  function setSelection(id, jump) {
    if (!/^place-\d+$/.test(id)) return;
    const a = document.getElementById(id);
    if (!a) return;
    if (a.hidden) {
      search.value = '';
      filter.value = '';
      filterList();
    }
    const n = id.slice(6);
    select.value = n;
    for (const pin of pins) {
      pin.classList.toggle('is-picked', pin.dataset.id === n);
      if (pin.dataset.id === n) pin.setAttribute('aria-current', 'location');
      else pin.removeAttribute('aria-current');
    }
    const h = document.createElement('h3');
    h.textContent = n + ' · ' + a.querySelector('h3').textContent;
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = 'Go to the full evidence record';
    picked.replaceChildren(h, a.querySelector('.nb-badge').cloneNode(true),
      a.querySelector('.nb-copy').cloneNode(true),
      ...[...a.querySelectorAll('.nb-address')].map(row => row.cloneNode(true)), link);
    if (jump) {
      window.location.hash = id;
      a.querySelector('h3').focus({preventScroll:true});
      a.scrollIntoView({block:'start'});
    }
  }
  select.addEventListener('change', () => { if (select.value) setSelection('place-' + select.value, true); });
  search.addEventListener('input', filterList);
  filter.addEventListener('change', filterList);
  document.addEventListener('click', e => {
    const match = e.target.closest('a[href^="#place-"]');
    if (match) setSelection(match.hash.slice(1), false);
  });
  window.addEventListener('hashchange', () => setSelection(window.location.hash.slice(1), false));
  setSelection(window.location.hash.slice(1), false);
})();
