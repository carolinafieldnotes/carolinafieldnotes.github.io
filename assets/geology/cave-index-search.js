(() => {
  const section = document.getElementById('recovered-index');
  const form = document.getElementById('cave-index-search');
  if (!section || !form) return;
  const input = document.getElementById('cave-index-query');
  const status = document.getElementById('cave-index-status');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const groups = Array.from(section.querySelectorAll('details'), block => {
    const label = block.querySelector('summary');
    const area = label.textContent.split(' · ')[0];
    const entries = Array.from(block.querySelectorAll('li'), item => ({
      item, words: normalize(area + ' ' + item.textContent)
    }));
    return { block, label, area, entries };
  });
  const total = groups.reduce((count, group) => count + group.entries.length, 0);
  let wasSearching = false;
  let previouslyOpen = [];
  function filter() {
    const words = normalize(input.value).split(' ').filter(Boolean);
    const searching = words.length > 0;
    if (searching && !wasSearching) previouslyOpen = groups.map(group => group.block.open);
    let matches = 0;
    groups.forEach(({ block, label, area, entries }, i) => {
      let visible = 0;
      entries.forEach(({ item, words: text }) => {
        const match = words.every(word => text.includes(word));
        item.hidden = !match;
        if (match) visible++;
      });
      block.hidden = searching && !visible;
      if (searching) block.open = visible > 0;
      else if (wasSearching) block.open = previouslyOpen[i];
      label.textContent = area + ' · ' + (searching ? visible + ' of ' : '') + entries.length + ' entries';
      matches += visible;
    });
    status.textContent = searching ?
      matches ? matches + (matches === 1 ? ' matching entry' : ' matching entries') : 'No matches. Try a cave name, area, or shorter search.' :
      total + ' entries in ' + groups.length + ' areas. Tap an area to open it.';
    wasSearching = searching;
  }
  form.addEventListener('submit', event => { event.preventDefault(); filter(); });
  input.addEventListener('input', filter);
  form.querySelector('button').addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  filter();
  form.hidden = false;
})();
