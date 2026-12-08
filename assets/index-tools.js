(() => {
  const controls = document.querySelector('.atlas-filter[data-atlas-kind]');
  if (!controls) return;
  const input = document.getElementById('atlas-query');
  const type = document.getElementById('atlas-type');
  const output = document.getElementById('atlas-count');
  const gaston = controls.dataset.atlasKind === 'gaston';
  const normalize = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const records = Array.from(document.querySelectorAll(gaston ? '.record' : '.rows li'), el => {
    const category = gaston ? el.querySelector('.meta').textContent.split(' · ').at(-1) : el.querySelector('small').textContent;
    return { el, category, text: normalize(el.textContent) };
  });
  const headings = Array.from(document.querySelectorAll(gaston ? '.group-title' : 'h2[id^="letter-"]'), heading => {
    const siblings = [];
    let item = heading.nextElementSibling;
    while (item && (gaston ? item.matches('.record') : item.matches('.rows'))) {
      siblings.push(item);
      item = item.nextElementSibling;
    }
    return { heading, siblings };
  });
  const index = document.querySelector('main .indexbar');
  function draw() {
    const words = normalize(input.value).split(' ').filter(Boolean);
    const category = type.value;
    let count = 0;
    for (const { el, category: value, text } of records) {
      el.hidden = !(words.every(w => text.includes(w)) && (!category || category === value));
      if (!el.hidden) count++;
    }
    for (const { heading, siblings } of headings) {
      if (!gaston) {
        for (const list of siblings) list.hidden = !Array.from(list.children).some(li => !li.hidden);
      }
      heading.hidden = siblings.length > 0 && siblings.every(el => el.hidden);
    }
    if (index) index.hidden = !!(words.length || category);
    output.textContent = count ? count + ' of ' + records.length + ' records' : 'No matches. Try a shorter search or choose All.';
  }
  input.addEventListener('input', draw);
  type.addEventListener('change', draw);
  controls.hidden = false;
  draw();
})();
