(() => {
  'use strict';
  const board = document.getElementById('winter-board');
  if (!board) return;
  const temperature = board.querySelector('[data-temperature]');
  const observed = board.querySelector('[data-observed]');
  const countdown = board.querySelector('.winter-board-count');
  const n = board.querySelector('[data-christmas-days]');
  const caption = board.querySelector('[data-christmas-label]');
  const localDay = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/New_York', year:'numeric',month:'numeric',day:'numeric'
  });
  const localTime = new Intl.DateTimeFormat('en-US', {
    timeZone:'America/New_York', hour:'numeric', minute:'2-digit'
  });
  let lastAttempt = -Infinity;
  let inFlight = false;
  let reading = null;
  const refreshEvery = 10 * 60 * 1000;
  const maximumAge = 90 * 60 * 1000;
  const station = 'https://api.weather.gov/stations/KCLT/observations/latest?require_qc=true';

  function paintCalendar(now) {
    const f = Object.fromEntries(localDay.formatToParts(now).map(x => [x.type, Number(x.value)]));
    const winter = f.month === 12 || f.month === 1 || f.month === 2;
    board.hidden = !winter;
    const days = Math.round((Date.UTC(f.year,11,25) - Date.UTC(f.year,f.month-1,f.day))/86400000);
    countdown.hidden = f.month !== 12 || days < 0;
    if (!countdown.hidden) {
      n.textContent = days > 1 ? days + ' days' : days === 1 ? '1 day' : 'Merry Christmas!';
      caption.textContent = days > 0 ? 'Until Christmas' : 'Christmas Day';
    }
    return winter;
  }
  function fresh(now, at) { return at <= now + 120000 && now - at <= maximumAge; }
  function paintWeather(now) {
    if (reading && fresh(now,reading.at)) {
      temperature.textContent = reading.f + '°F';
      observed.textContent = 'CLT airport · ' + localTime.format(reading.at) + ' ET';
    } else {
      temperature.textContent = 'Not available';
      observed.textContent = 'Open NWS forecast';
    }
  }
  async function update() {
    const now = new Date();
    if (!paintCalendar(now) || document.hidden) return;
    if (reading) paintWeather(+now);
    if (inFlight || +now - lastAttempt < refreshEvery) return;
    lastAttempt = +now;
    inFlight = true;
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(),8000);
    try {
      const response = await fetch(station, {signal:ctrl.signal, credentials:'omit',headers:{Accept:'application/geo+json'}});
      if (!response.ok) throw new Error('Weather observation unavailable');
      const p = (await response.json()).properties;
      const at = Date.parse(p?.timestamp);
      const c = p?.temperature?.value;
      if (Number.isFinite(at) && Number.isFinite(c) && c >= -60 && c <= 65 &&
          p.temperature.unitCode === 'wmoUnit:degC' && fresh(Date.now(),at)){
        reading = {at, f:Math.round(c * 9/5 + 32)};
      }
    } catch { /* Keep a still-fresh reading; otherwise show the forecast link. */ }
    finally {
      clearTimeout(timeout);
      inFlight = false;
      paintWeather(Date.now());
    }
  }
  update();
  window.setInterval(update,30000);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
})();
