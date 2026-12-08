(() => {
  'use strict';
  const root = document.documentElement;
  const key = 'carolina-fieldnotes.appearance.v1';
  const options = ['auto', 'light', 'dark'];
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23'
  });
  function saved() {
    try {
      const value = localStorage.getItem(key);
      return options.includes(value) ? value : 'auto';
    } catch { return 'auto'; }
  }
  let setting = saved();
  let chooser;
  let status;
  let originalChrome;
  function apply(now = new Date()) {
    const hour = Number(clock.formatToParts(now).find(part => part.type === 'hour').value);
    const dark = setting === 'dark' || (setting === 'auto' && (hour >= 19 || hour < 7));
    root.dataset.fieldnotesTheme = dark ? 'dark' : 'light';
    const chrome = document.querySelector('meta[name="theme-color"]');
    if (chrome) {
      originalChrome ??= chrome.content;
      chrome.content = dark ? '#192520' : originalChrome;
    }
    if (chooser && chooser.value !== setting) chooser.value = setting;
    if (status) {
      const next = setting === 'auto' ? (dark ? 'Night until 7 a.m. Eastern' : 'Day until 7 p.m. Eastern') : dark ? 'Night mode' : 'Day mode';
      if (status.textContent !== next) status.textContent = next;
    }
  }
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    const footer = document.querySelector('body > footer, footer') || document.body;
    const panel = document.createElement('div');
    panel.className = 'fieldnotes-appearance';
    panel.id = 'appearance';
    const label = document.createElement('label');
    label.textContent = 'Appearance';
    chooser = document.createElement('select');
    chooser.id = 'fieldnotes-appearance-choice';
    label.htmlFor = chooser.id;
    for (const [value, title] of [['auto','Auto'],['light','Day'],['dark','Night']]) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = title;
      chooser.append(option);
    }
    label.append(chooser);
    status = document.createElement('span');
    status.className = 'fieldnotes-appearance-status';
    panel.append(label, status);
    if (footer === document.body) footer.append(panel);
    else footer.after(panel);
    chooser.addEventListener('change', () => {
      setting = chooser.value;
      try { localStorage.setItem(key, setting); } catch {}
      apply();
    });
    apply();
  }, {once:true});
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) { setting = saved(); apply(); }
  });
  window.addEventListener('pageshow', () => apply());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) apply(); });
  window.setInterval(() => { if (!document.hidden) apply(); }, 15000);
})();
