(() => {
  const box = document.querySelector('#county-curiosity > div');
  const label = box.querySelector('span');
  const title = box.querySelector('h3');
  const deck = box.querySelector('p');
  const link = box.querySelector('a');

  // The first entry also works as the static, no-script story.
  const entries = [
    [label.textContent, title.textContent, deck.textContent, link.textContent, link.getAttribute('href')],
    ['Gastonia · West Main Avenue', 'The antique store ordered a brand-new antique',
      'When Sleepy Poet moved into the old Kress store, it ordered a reproduction of the five-and-dime sign. Sleepy Poet’s banner has since disappeared. The new old sign is doing fine.',
      'Look above the windows at Kress', 'kress-gastonia-photos.html'],
    ['Belmont · Peach Orchard Road', 'The house that disappears in May',
      'In December you can see the side of the 1930 bungalow through the bare branches. Come May, finding the roof becomes a project in its own right.',
      'Try it in four views of No. 108', '108-peach-orchard-photos.html'],
    ['Beaufort County · Aurora', 'A good place to dig up Main Street',
      'Four commercial buildings once stood across from Aurora’s oldest surviving shop. The shop now houses a fossil museum. Across the street, visitors are welcome to dig.',
      'Walk down to South Creek', 'aurora.html'],
    ['Belmont · Laye Street', 'A driveway in need of a cabin',
      'In August 2021 the gravel drive ended at the front porch of a little white cabin. By May 2026 it led to a very good view of a red fence.',
      'Compare the two trips down Laye Street', '921-laye-st-photos.html'],
    ['Blue Ridge Parkway · October 1960', 'The view from the parking lot',
      'Garrett Smathers stood at the Waterrock Knob parking overlook and pointed his camera west. The National Park Service found room for the whole view on a file card.',
      'Take a look at the card', 'waterrock.html'],
    ['Crowders Mountain · Ray Street', 'The company store is open to the elements',
      'In 2021 you could still make out COMPANY STORE between the vines. By February 2026 you could look straight through the brick front at the brush on the other side.',
      'Find the lettering on Baker’s Mill Store', 'bakers-mill-store-photos.html'],
    ['Belmont · Second Avenue', 'Two dormers and a leaning mailbox',
      'In 2008 you could count the dormers from the road. By 2012 a white van and a leaning mailbox made useful landmarks. In 2026 the upstairs window takes some finding.',
      'Follow the roofline at No. 116', '116-second-avenue-photos.html'],
    ['Bessemer City area · Weaver Dairy Road', 'Wait for the leaves to fall',
      'In April 2012 a corner of the house peeked out beside the driveway. In June 2023 you could pick out the chimney behind the fallen limbs. For the full tour, wait until February.',
      'See the winter view on Weaver Dairy Road', '231-weaver-dairy-photos.html'],
    ['Belmont · Brown Drive', 'Keep an eye on the left side of the drive',
      'The yellow truck on the right is easy to spot. The little house on the left is the one to watch. It was still there in June 2012. By December 2022 the driveway was still there. The house was gone.',
      'Follow the driveway through three photographs', '4128-brown-drive-photos.html']
  ];

  const calendar = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric'
  });
  let lastDay;
  function refresh() {
    // Count calendar days, even when the clocks change and a day lasts 23 or 25 hours.
    const parts = Object.fromEntries(calendar.formatToParts(new Date()).map(p => [p.type, p.value]));
    const day = Date.UTC(parts.year, parts.month - 1, parts.day) / 86400000;
    if (day === lastDay) return;
    lastDay = day;
    const entry = entries[day % entries.length];
    [label.textContent, title.textContent, deck.textContent, link.textContent, link.href] = entry;
  }

  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
  // Eastern midnight always falls on a UTC hour boundary.
  function nextHour() {
    setTimeout(() => { refresh(); nextHour(); }, 3600000 - Date.now() % 3600000);
  }
  nextHour();
})();
