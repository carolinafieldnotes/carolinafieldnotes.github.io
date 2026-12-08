(() => {
  const panel = document.getElementById('county-curiosity');
  if (!panel) return;
  const clock = new Intl.DateTimeFormat('en-CA', {timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
  const label = new Intl.DateTimeFormat('en-US', {timeZone:'UTC',month:'long',day:'numeric',year:'numeric'});
  function dateKey(now) {
    const parts = Object.fromEntries(clock.formatToParts(now).map(p => [p.type,p.value]));
    return [parts.year,parts.month,parts.day].join('-');
  }
  const byId = id => document.getElementById(id);
  let current = '';
  const fullDate = d => label.format(new Date(d + 'T12:00:00Z'));
  const make = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
  function render(entries) {
    const today = dateKey(new Date());
    if (current === today) return;
    current = today;
    const past = entries.filter(x => x.date <= today).sort((a,b) => b.date.localeCompare(a.date));
    const fact = past[0];
    if (!fact) return;
    byId('curiosity-title').textContent = fact.title;
    byId('curiosity-place').textContent = fact.county + ' · ' + fact.era;
    byId('curiosity-story').textContent = fact.text;
    const date = byId('curiosity-date');
    date.dateTime = fact.date;
    date.textContent = fullDate(fact.date);
    byId('curiosity-date-label').textContent = today === fact.date ? 'Today’s entry' : 'Latest entry';
    const source = byId('curiosity-source');
    source.href = fact.source;
    source.textContent = fact.sourceLabel;
    byId('curiosity-address').value = fact.source;
    const alternate = byId('curiosity-alternate');
    alternate.hidden = !fact.alternate;
    if (fact.alternate) {
      alternate.href = fact.alternate;
      alternate.textContent = fact.alternateLabel;
    } else alternate.removeAttribute('href');
    const map = byId('curiosity-map');
    map.hidden = !fact.map;
    if (fact.map) map.href = fact.map; else map.removeAttribute('href');
    const archive = byId('curiosity-archive');
    archive.hidden = past.length < 2;
    byId('curiosity-previous').replaceChildren(...past.slice(1).map(item => {
      const li = make('li','');
      const stamp = make('time',fullDate(item.date));
      stamp.dateTime = item.date;
      const citation = make('a',item.sourceLabel);
      citation.href = item.source;
      citation.target = '_blank';
      citation.rel = 'noopener noreferrer';
      li.append(stamp,make('h4',item.title),make('p',item.county + ' · ' + item.era),make('p',item.text),citation);
      if (item.alternate) {
        const fallback = make('a',item.alternateLabel);
        fallback.href = item.alternate;
        fallback.target = '_blank';
        fallback.rel = 'noopener noreferrer';
        li.append(make('span',' · '),fallback);
      }
      return li;
    }));
  }
  fetch('assets/county-curiosities.json')
    .then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .then(entries => { render(entries); setInterval(() => render(entries), 60000); })
    .catch(() => {}); // Keep the dated, sourced static fallback if the feed is unavailable.
})();
