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

/* Shared navigation and story layouts for the public atlas. */
(function(){
 'use strict';
 const atlasBase=new URL('../../',document.currentScript.src);
 const page=decodeURIComponent(location.pathname.split('/').pop()||'index.html');
 const make=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt)e.textContent=txt;return e};
 const url=p=>new URL(p,atlasBase).href;
 const link=(title,p)=>{const e=make('a','',title);e.href=url(p);return e};
 const local=[
  ['Stories / Field Guides',[['North Belmont','north-belmont.html'],['Downtown','gaston.html#downtown-belmont'],['Haunted & Creepy','haunted.html'],['Storm History','belmont-storms.html']]],
  ['Maps & Atlases',[['County Atlas','counties.html'],['Map Desk','map-desk.html'],['Cemetery Atlas','gaston-cemeteries.html']]],
  ['Place Index','places.html'],['Sources','sources.html'],['Updates','index.html#standing-sites-watch']
 ];
 function navigation(){
  const mast=document.querySelector('body > header, header.mast');
  if(!mast||mast.querySelector('.cf-global-nav'))return;
  const existing=mast.querySelector('.wrap')||mast;
  const nav=make('nav','cf-global-nav'); nav.setAttribute('aria-label','Main navigation');
  const list=make('ul','cf-nav-items');nav.append(list);
  const menus=[];
  for(const [name,target] of local){
   const item=make('li','cf-nav-item');list.append(item);
   if(typeof target==='string'){
    const a=link(name,target);if(!target.includes('#')&&target===page)a.setAttribute('aria-current','page');item.append(a);continue;
   }
   const panel=make('details','cf-nav-menu'),summary=make('summary','',name),sublist=make('ul','cf-nav-panel');
   panel.append(summary,sublist);item.append(panel);menus.push(panel);
   for(const [label,path] of target){const li=make('li'),a=link(label,path);if(path===page)a.setAttribute('aria-current','page');li.append(a);sublist.append(li);}
   panel.addEventListener('toggle',()=>{if(panel.open)for(const other of menus)if(other!==panel)other.open=false;});
  }
  mast.querySelectorAll('nav,.atlas-phone-nav').forEach(e=>e.remove());
  existing.append(nav);mast.classList.add('cf-clean-mast');
  document.addEventListener('click',e=>{if(!nav.contains(e.target))for(const panel of menus)panel.open=false;});
  nav.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=menus.find(m=>m.open);if(open){open.open=false;open.querySelector('summary').focus();e.preventDefault();}});
 }
 const configs={
 'belmont-mansions.html':{
  body:'.estate-main', next:['North Belmont','north-belmont.html'],ref:'House-by-house index & map links',sources:'sources',referenceNodes:'#houses',
  chapters:[
   ['chapter-stowe-compound','The Stowe compound','Begin behind downtown, with the house you can barely see from the street, its pond and the grounds around it.', ['stowe-compound']],
   ['chapter-mansions-hill','The houses on the hill','North Main and West Woodrow bring the Linebergers’ two houses and their neighbors into view.', ['north-main']],
   ['chapter-mansions-central','South Central Avenue','Cross to another stretch of family houses. Compare three Stowe households, including the manor rebuilt after a fire.', ['south-central']],
   ['chapter-mansions-core','Before the brick estates','The older houses near Catawba Street tell what downtown was like before the biggest mills. Follow their owners into the newspaper and court records.', ['early-core','paper-trail','downtown-records']]
  ],
  method:['Photo dates, modern map addresses and older inventory numbers are labeled on each entry. A source that describes an interior is not evidence that it is open to visitors.','sources.html']
 },
 'gaston.html':{
  body:'main > .wrap:has(.atlas-filter)',hero:'.intro',next:['North Belmont','north-belmont.html'],ref:'Search the Gaston County atlas',
  chapters:[
    ['downtown-belmont','Downtown Belmont','Start with the depot, the post office, and the bank: three places that show how the mill town did business.', ['belmont-post-office-mural','bank-of-belmont','stowe-park-special']],
    ['gaston-work','At work in the mill towns','Then look at the working lives that paid for those institutions, from the shifts at Loray and Ozark to Mount Holly’s mill.', ['loray-1908-portraits','ozark-night-shift','mount-holly-cotton-mill']],
    ['gaston-crossings','Roads, bridges, and depots','The rail and river crossings make sense of the towns’ locations. Follow them outward from Belmont.', ['mount-holly-two-depots','south-fork-bridge-82']],
    ['gaston-whats-left','What the county kept','Public buildings, memorials, and a traveling library survived in different ways. The register below lets you trace other sites by town and type.', ['dallas-court-square','fighting-yank','parnassus-bookmobile']]
  ],
  method:['The records below distinguish surviving, altered, demolished, and uncertain sites. Check the record’s dated evidence for the last documented condition.','sources.html']
 },
 'belmont-storms.html':{
  body:'.storm-body',next:['North Belmont','north-belmont.html'],ref:'Storm timeline & map links',sources:'sources', chapters:[
   ['storm-rivers','The river that took two bridges','Start in 1916, when the flood took both a railroad bridge and a highway bridge. The photographs tell two different stories.', ['flood-1916','sloans-ferry-1933']],
   ['storm-winds','Wind and ice reach inland','The next records move from river crossings to trees, streets and power lines, from Hugo through the 2002 ice storm.', ['hugo','palm-1994','ice-2002']],
   ['storm-north','Tornadoes on the north side','The track and the damage reports let you place the storms at neighborhood scale.', ['north-side']],
   ['storm-later','The landscape after the storms','Later reports return to the same questions: which roads, crossings and neighborhoods took the damage?', ['wider-belmont']]
  ],
  referenceNodes:'.storm-date-index',method:['Historical storm tracks and damage reports describe a particular survey or report, not every affected property.','sources.html']
 },
 'haunted.html':{
  body:'.ledger-main',next:['Belmont’s storm history','belmont-storms.html'],ref:'Browse the case register',chapters:[
   ['ledger-work','What the mills put on the record','In 1929 a police chief and a millworker, Ella May Wiggins, were killed in separate incidents connected to the Loray strike. One case ended in convictions, the other in acquittals. Twenty years later, another Gaston County labor dispute reached the Supreme Court over who could book a meeting hall.', []],
   ['ledger-local','What people remember locally','The Crouse and Hoffman Hotel stories survive as local traditions. At Spencer Mountain, the old mill landscape gives the story a setting you can trace without needing to settle whether the haunting happened.', []],
   ['ledger-state','How the stories spread across North Carolina','From the Blue Ridge to the coast, a roadside ghost story and a documented disappearance leave very different paper trails. Compare the roadside story of Lydia’s Bridge with the records behind Nell Cropsey’s death.', []],
   ['ledger-downtown','Back to downtown Belmont','In downtown Belmont, the walking tour puts stories back on real streets. The reported mill and brewery tales are one thread; the hotel’s documented history is another.', []]
  ],
  method:['Court outcomes, contemporary newspaper reports, and oral traditions are different kinds of evidence. The individual cases retain their citations.','sources.html']
 },
 'dark-belmont.html':{
  body:'.tour-main',next:['The Dark Ledger','haunted.html'],ref:'Tour details & map links',chapters:[
   ['walk-orientation','Start downtown','The walking tour begins at Primal Brewery. First get your bearings; the practical tour details are at the end.', []],
   ['walk-mill','The story from Climax Mill','The mill account and the brewery’s Walter story are reported tour material, not two versions of the same event.', ['reported-stories']],
   ['walk-record','What the surviving records can tell us','The hotel and downtown history walk supply context independent of the ghost tour.', ['independent-leads']],
   ['walk-open','Where the route goes quiet','The material made public does not establish a full stop-by-stop itinerary. Use the tour’s own listing for arrangements.', []]
  ],referenceNodes:'#tour-details',method:['Keep reported tour stories separate from independently documented buildings and events.','sources.html']
 },
 'aurora.html':{
  body:'main > .wrap',hero:'#south-creek',next:['Explore Pliocene fossils and Deep Time','deep-time.html'],ref:'Aurora map and records',chapters:[
   ['aurora-water','Begin at South Creek','The public landing is a useful opening scene: it makes the water part of the town’s geography, not a separate attraction.', []],
   ['aurora-change','A smaller town','Population figures put a date and scale on a change that the street photos alone can’t explain.', ['population']],
   ['aurora-stores','Walk past the storefronts','Now look at the downtown photographs. A closed storefront and an occupied property can sit right next to one another.', ['downtown']],
   ['aurora-museum','The fossil museum is part of the story','End at the museum: the fossil material and the mining landscape belong to the same local history.', ['fossils']]
  ], referenceLinks:[['South Creek landing and its map','aurora.html#south-creek'],['Town population explorer','populations.html'],['Beaufort County atlas','county-beaufort.html']],method:['A quiet streetscape does not establish whether a particular property is occupied. Refer to the dated photographs and record links.','sources.html']
 },
 'high-strangeness.html':{
  body:'.strange-main',next:['Scandals and folklore in the Dark Ledger','haunted.html'],ref:'Search and browse the case files',chapters:[
   ['strange-start','Start with the skies over Gaston County','Start with the 1948 Belmont file, then look at reports from Cherryville and Gastonia. Each case starts with what someone said they saw from a particular place.', []],
   ['strange-sources','Reports, witnesses, and investigators','The useful tension in the files is between a witness’s description and the explanation or classification that came later. The original report and the investigator’s conclusion can be read side by side.', []],
   ['strange-elsewhere','Beyond Gaston: tracks, lights, and legends','The bare circle in Chatham County and tales of strange lights belong to a different tradition from the federal sightings files. The archive follows both without treating them as the same kind of evidence.', []],
   ['strange-return','Back to the map','Place names help you browse the reports; where a location is general, the pin is an orientation point. The case files follow.', []]
  ],method:['Use a case’s original report or institutional source to distinguish an observation from later retellings.','sources.html']
 }
 };
 function story(config){
  const body=document.querySelector(config.body);if(!body||body.querySelector(':scope > .cf-guide'))return;
  let hero=config.hero?body.querySelector(':scope > '+config.hero):null;
  const first=hero?hero.nextElementSibling:body.firstElementChild;
  const originalIds=new Set;
  document.body.classList.add('cf-editorial');
  const guide=make('div','cf-guide');if(first)body.insertBefore(guide,first);else body.append(guide);
  const guided=make('p','cf-mode','Story mode · Read in order');guide.append(guided);
  const toc=make('nav','story-toc cf-mini-toc');toc.setAttribute('aria-label','On this page');
  const marks=make('ul');toc.append(marks);guide.append(toc);
  function jump(title,target){const li=make('li');const a=make('a','',title);a.href='#'+target;li.append(a);marks.append(li);}
  for(const [i,[id,title,copy,nodes]] of config.chapters.entries()){
   jump(title,id);
   const chapter=make('section','story-chapter');chapter.id=id;
   const prose=make('div','story-prose');prose.append(make('p','cf-chapter-label','Chapter '+(i+1)),make('h2','',title),make('p','cf-chapter-deck',copy));chapter.append(prose);
   if(id==='downtown-belmont')prose.append(link('See the downtown mansions and Stowe compound','belmont-mansions.html'));
   for(const ident of nodes){
    const source=document.getElementById(ident);
    if(source&&body.contains(source)&&!source.contains(guide)&&!originalIds.has(ident)){
     originalIds.add(ident);chapter.append(source);
    }
   }
   guide.append(chapter);
  }
  jump('Reference','story-reference');
  const ref=make('section','story-reference cf-reference');ref.id='story-reference';
  ref.append(make('p','cf-mode','Reference mode · Look up a place'),make('h2','',config.ref));
  if(config.referenceLinks){
   const rlinks=make('ul','cf-reference-links');
   for(const [title,path] of config.referenceLinks){const li=make('li');li.append(link(title,path));rlinks.append(li);}
   ref.append(rlinks);
  }
  const src=config.sources&&document.getElementById(config.sources);
  if(config.referenceNodes)for(const node of Array.from(body.querySelectorAll(':scope > '+config.referenceNodes)))ref.append(node);
  for(const rest of [...body.children]){
   if(rest===guide||rest===hero||rest===src||rest.matches('script,style,template'))continue;
   if(rest.classList.contains('au-crumb'))continue;
   ref.append(rest);
  }
  guide.append(ref);
  const method=make('details','story-method');method.append(make('summary','','Sources & methodology'));
  const text=make('div','story-prose');text.append(make('p','',config.method[0]),link('Open the atlas source shelf',config.method[1]));
  if(src)text.prepend(src);
  method.append(text);guide.append(method);
  const next=make('section','story-next');next.setAttribute('aria-label','Next story');
  next.append(make('span','cf-mode','Next story'),link(config.next[0]+' →',config.next[1]));guide.append(next);
  const hash=location.hash.slice(1); const jumpTarget=hash&&document.getElementById(hash);
  if(jumpTarget&&guide.contains(jumpTarget))requestAnimationFrame(()=>jumpTarget.scrollIntoView({block:'start'}));
 }
 function home(){
  const main=document.querySelector('main');if(!main)return;
  const hero=main.querySelector(':scope > .hero'),collection=main.querySelector(':scope > #collections'),updates=main.querySelector(':scope > #standing-sites-watch');
  if(hero&&collection){
   const shelf=main.querySelector(':scope > .atlas-shelf');
   if(shelf){hero.after(shelf);shelf.after(collection);}else hero.after(collection);
   if(updates)collection.after(updates);
   const first=hero.querySelector('.research-start');
   if(first)first.setAttribute('aria-label','Quick links into the archive');
   const label=first?.querySelector('.research-start-label');if(label)label.textContent='Start here';
  }
 }
 function northReading(){
  const main=document.querySelector('.nb-main'),toc=main?.querySelector(':scope > .story-toc');
  const reference=main?.querySelector(':scope > #memory-map-chapter');
  if(!main||!toc||!reference||main.querySelector('.cf-north-reading'))return;
  document.body.classList.add('cf-editorial');
  const reading=make('div','cf-north-reading');
  toc.before(reading);
  for(let e=toc;e&&e!==reference;){const following=e.nextElementSibling;reading.append(e);e=following;}
 }
 function start(){navigation();if(page==='index.html')home();else if(page==='north-belmont.html')northReading();else if(configs[page]){try{story(configs[page]);}catch(err){console.warn('Fieldnotes story layout',err);}}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
