(() => {
  'use strict';
  // Also covers cards added by later Map Desk and Standing Sites updates.
  const isCoordinate = /^-?\d+(?:\.\d+)?,\s*-?\d+(?:\.\d+)?$/;
  for (const a of document.querySelectorAll('a[href^="https://www.google.com/maps/search/"]')) {
    if (!a.closest('.watch-links,.desk-actions,.ledger-case,.tour-buttons,.record,.nb-maplink,.storm-links') || a.closest('.field-map-pair')) continue;
    const href = new URL(a.href);
    const query = href.searchParams.get('query');
    if (!query || href.searchParams.get('api') !== '1' || href.searchParams.has('query_place_id')) continue;
    const name = a.textContent.trim();
    const sameTab = a.dataset.mapHandoff === 'same-tab';
    const outer = document.createElement('span');
    outer.className = 'field-map-pair';
    a.before(outer);
    a.classList.add('btn', 'map-google');
    if (sameTab) {
      a.removeAttribute('target');
      const address = document.createElement('span');
      address.className = 'field-map-label';
      address.textContent = name;
      outer.before(address);
      a.textContent = 'Google Maps';
      if (name) a.setAttribute('aria-label', 'Google Maps: ' + name);
    } else {
      a.target = '_blank'; a.rel = 'noopener noreferrer';
    }
    outer.append(a);
    const apple = document.createElement('a');
    apple.className = 'btn map-apple';
    apple.textContent = 'Apple Maps';
    if (name && !/^(open in |explore in )?google maps$/i.test(name)) apple.setAttribute('aria-label', 'Apple Maps: ' + name.replace(/^Google Maps\s*·?\s*/i, '').trim());
    apple.href = isCoordinate.test(query) ?
      'https://maps.apple.com/place?coordinate=' + query.replace(/\s/g, '') :
      'https://maps.apple.com/search?query=' + encodeURIComponent(query);
    if (!sameTab) { apple.target = '_blank'; apple.rel = 'noopener noreferrer'; }
    outer.append(apple);
  }
})();
