(() => {
  const form = document.querySelector('#rl-filters');
  if (!form) return;
  const query = document.querySelector('#rl-query');
  const community = document.querySelector('#rl-community');
  const tier = document.querySelector('#rl-tier');
  const interest = document.querySelector('#rl-interest');
  const count = document.querySelector('#rl-count');
  const empty = document.querySelector('#rl-empty');
  const cards = [...document.querySelectorAll('.rl-card')].map(node => ({
    node, text: node.textContent.toLowerCase()
  }));
  const apply = () => {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const {node, text} of cards) {
      const matches = terms.every(term => text.includes(term)) &&
        (!community.value || community.value === node.dataset.community) &&
        (!tier?.value || tier.value === node.dataset.tier) &&
        (!interest.value || interest.value === node.dataset.interest);
      node.hidden = !matches;
      if (matches) n++;
    }
    count.textContent = n.toLocaleString('en-US') + (n === 1 ? ' residential lead' : ' residential leads');
    empty.hidden = n !== 0;
  };
  form.hidden = false;
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  document.querySelector('#rl-reset').addEventListener('click', () => {
    form.reset(); apply(); query.focus();
  });
})();
