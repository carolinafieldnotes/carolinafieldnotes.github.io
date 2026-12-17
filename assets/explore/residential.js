(() => {
  const form = document.querySelector('#rl-filters');
  if (!form) return;
  const query = document.querySelector('#rl-query');
  const community = document.querySelector('#rl-community');
  const tier = document.querySelector('#rl-tier');
  const interest = document.querySelector('#rl-interest');
  const comparisons = document.querySelector('#comparisons');
  const register = document.querySelector('#register');
  const count = document.querySelector('#rl-count');
  const empty = document.querySelector('#rl-empty');
  const cards = [...document.querySelectorAll('.rl-card')].map(node => ({
    node, text: node.textContent.toLowerCase()
  }));
  const apply = () => {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const photosOnly = form.elements.view?.value === 'photos';
    let n = 0, photos = 0;
    for (const {node, text} of cards) {
      const photo = node.hasAttribute('data-photo');
      const matches = (!photosOnly || photo) && terms.every(term => text.includes(term)) &&
        (!community.value || community.value === node.dataset.community) &&
        (!tier?.value || tier.value === node.dataset.tier) &&
        (!interest.value || interest.value === node.dataset.interest);
      node.hidden = !matches;
      if (matches) {
        n++;
        if (photo) photos++;
      }
    }
    if (comparisons) {
      count.textContent = n + (n === 1 ? ' lead' : ' leads') + ' · ' + photos +
        (photos === 1 ? ' photo comparison' : ' photo comparisons');
      comparisons.hidden = photos === 0;
      register.hidden = n === photos;
      for (const section of [comparisons, register]) {
        document.querySelector('.shortcuts a[href="#' + section.id + '"]').hidden = section.hidden;
      }
    } else {
      count.textContent = n.toLocaleString('en-US') + (n === 1 ? ' residential lead' : ' residential leads');
    }
    empty.hidden = n !== 0;
  };
  form.hidden = false;
  if (comparisons) {
    apply();
    window.addEventListener('pageshow', apply);
  }
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('input', apply);
  form.addEventListener('change', apply);
  document.querySelector('#rl-reset').addEventListener('click', () => {
    form.reset(); apply();
    if (comparisons && !form.querySelector('.refine').open) form.elements.view[0].focus();
    else query.focus();
  });
})();
