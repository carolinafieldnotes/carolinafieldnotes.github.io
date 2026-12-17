/* Carolina Fieldnotes, date computation and original party schedule.
   Federal dates use the calendar holiday, not weekday work observances.
   No cookies, network calls, or account data. */
(function (scope) {
  'use strict';
  const DAY = 86400000;
  const T = (name, scene, palette, tag, label, href, note, when) => ({name,scene,palette,tag,label,href,note,when});
  const themes = {
    winter:T('Winter Party','winter','winter','Snow at the field station','Waterrock Knob, 1960','waterrock.html','A postcard from the mountain archive: a dated view of the Blue Ridge, long before satellite imagery.','December 1–23 and January 3–7, except during overlapping holidays'),
    christmas:T('Christmas at the Field Station','winter','christmas','The lights are on','North Belmont after dark','north-belmont.html','The old mill-village map puts the school, the theater, and the storefronts back in the same neighborhood.','December 24–25'),
    hanukkah:T('Winter Lights · Hanukkah','winter','winter','A winter lights postcard','Waterrock Knob, 1960','waterrock.html','A quiet mountain view from the archive, with a date you can actually pin down.','Eight days from 25 Kislev; site changes at Eastern midnight'),
    kwanzaa:T('Kwanzaa · A Community Postcard','lantern','kwanzaa','Neighborhood stories','North Belmont’s storefronts','north-belmont.html','Follow the old directory down Acme Road and see how much of the neighborhood’s daily life fit in a few storefronts.','December 26–January 1, with New Year overlapping'),
    newyear:T('Midnight at the Map Desk','fireworks','countdown','New Year’s Party','A new trail from the Map Desk','map-desk.html','Start the year with one place to open and one clue to look for.','December 31–January 2'),
    mlk:T('Martin Luther King Jr. Day','quiet','quiet','A day to remember','The North Belmont meeting-hall case','haunted.html#north-belmont-hall','An original court record about who could use a meeting hall in a company town.','Third Monday in January'),
    groundhog:T('Groundhog Day at the Field Station','winter','winter','A shadow on the snow','Belmont Storm History','belmont-storms.html','The archive has weather stories stranger than a groundhog prediction.','February 2'),
    lunar:T('Lunar New Year Lantern Party','lantern','lantern','A bright start','North Carolina’s county atlas','counties.html','Pick a county and see what the archive has for it, from street maps to local history.','First two days of the first lunar month'),
    valentine:T('Fieldnotes Valentine Post Office','spring','rose','A postcard from the stacks','Waterrock Knob, 1960','waterrock.html','An old mountain photograph makes a good postcard without saying much.','February 11–14'),
    presidents:T('Presidents’ Day · From the Records','quiet','quiet','Archive day','County Curiosity','index.html#county-curiosity','An odd little story from a county record, with the source right there.','Third Monday in February; federally Washington’s Birthday'),
    mardi:T('Map Desk Masquerade','lantern','plum','Mardi Gras','Carolina Oddities','haunted.html','A union organizer tried to rent a room. The Supreme Court ended up weighing in.','Shrove Tuesday, 47 days before Easter'),
    patrick:T('St. Patrick’s Green Trail','spring','green','Everything’s green','The rail line to Crowders Creek','infrastructure-atlas.html#L01','Look through the green canopy for an old rail corridor that the newer map barely shows.','March 16–17'),
    fools:T('April Fools’ Field Station','lantern','plum','Believe the footnotes','Red rain over New Hope','haunted.html#chatham-rain','A chemist tested the red droplets Kit Lasater found on a clear day in 1884.','April 1'),
    easter:T('Spring Egg Hunt','spring','rose','Easter weekend','Explore after winter','explore.html','A different kind of hunt: places you can find from the map without going anywhere.','Western Easter Sunday and the day before'),
    earth:T('Earth Day Field Camp','spring','green','A day below ground','Caves & rock shelters','caves.html','Compare a limestone solution cave with a system formed when rock moved and broke apart.','April 22'),
    mothers:T('Mother’s Day Postcard','spring','rose','Send a view','Waterrock Knob, 1960','waterrock.html','The view does most of the talking in this one.','Second Sunday in May'),
    memorial:T('Memorial Day','quiet','quiet','A day of remembrance','Gaston County cemetery atlas','gaston-cemeteries.html','The county register distinguishes recorded locations from uncertain or relocated sites.','Last Monday in May'),
    juneteenth:T('Juneteenth · Freedom Day','lantern','kwanzaa','Freedom and local history','The county archives','sources.html','Follow the records back to the local libraries and collections that preserve them.','June 19'),
    fathers:T('Father’s Day Map Table','spring','green','One for the map table','Infrastructure That Leads Nowhere','infrastructure-atlas.html','The atlas has old crossings, out-of-place infrastructure, and plenty of good map puzzles.','Third Sunday in June'),
    independence:T('Fourth of July Lake Party','fireworks','summer','A night over the water','The Belmont crossings','belmont-storms.html#flood-1916','Two bridges washed out in 1916. The original photos let you tell them apart.','July 3–5'),
    labor:T('Labor Day · Mill Village Postcard','harvest','harvest','Working history','The Loray strike cases','haunted.html#loray-cases','The police chief and Ella May Wiggins were killed during the same strike. Only one case ended in convictions.','First Monday in September'),
    indigenous:T('Indigenous Peoples’ Day','quiet','quiet','A day for local history','The atlas source shelf','sources.html','Start with the records and see who documented them.','Second Monday in October; the federal calendar names Columbus Day'),
    halloween:T('The Fieldnotes Haunt','halloween','halloween','Lanterns on, lights low','Dark Belmont','dark-belmont.html','Start with a documented old hotel and the story people tell about it. They’re not the same kind of evidence.','October 24–31'),
    veterans:T('Veterans Day','quiet','quiet','A day to remember','North Carolina’s underground past','underground.html','The archive separates the documented military sites from the stories that grew up around them.','November 11'),
    thanksgiving:T('The Harvest Party','harvest','harvest','A table full of old maps','The little towns archive','towns.html','Look past the population totals and find a downtown that still has a story to tell.','Fourth Thursday in November and two days afterward')
  };
  const ordinal = (y,m,d) => Math.round(Date.UTC(y,m-1,d)/DAY);
  const weekday = (y,m,d) => new Date(Date.UTC(y,m-1,d)).getUTCDay();
  const nth = (y,m,wd,n) => 1+((wd-weekday(y,m,1)+7)%7)+7*(n-1);
  const last = (y,m,wd) => {const end=new Date(Date.UTC(y,m,0)).getUTCDate();return end-((weekday(y,m,end)-wd+7)%7);};
  function easter(y) {
    const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3);
    const h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451);
    const x=h+l-7*m+114;
    return ordinal(y,Math.floor(x/31),x%31+1);
  }
  const east = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'numeric',day:'numeric'});
  const parts=(fmt,date)=>Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]));
  const civil = date => { const {year,month,day}=parts(east,date);return [+year,+month,+day]; };
  function inCalendar(cal, t, month, day, span=1) {
    try {
      const fmt=new Intl.DateTimeFormat('en-US-u-ca-'+cal,{month:'numeric',day:'numeric',timeZone:'UTC'});
      if (fmt.resolvedOptions().calendar!==cal) return false;
      for(let i=0;i<span;i++){
        const v=parts(fmt,new Date((t-i)*DAY+12*3600000));
        if (v.month===month && +v.day===day) return true;
      }
    } catch (_) { /* No alternate calendar support on this device. */ }
    return false;
  }
  // Official Hong Kong Observatory conversion tables; Intl only as a later-year fallback.
  const lunarNewYear={2026:[2,17],2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,3],2031:[1,23],2032:[2,11],2033:[1,31],2034:[2,19],2035:[2,8],2036:[1,28],2037:[2,15],2038:[2,4],2039:[1,24],2040:[2,12],2041:[2,1],2042:[1,22],2043:[2,10],2044:[1,30],2045:[2,17],2046:[2,6],2047:[1,26],2048:[2,14],2049:[2,2],2050:[1,23]};
  function eventKey(date = new Date()) {
    const [y,m,d]=civil(date), t=ordinal(y,m,d);
    if (m===1 && d<=2 || m===12 && d===31) return 'newyear';
    if (m===12 && (d===24||d===25)) return 'christmas';
    if (m===12 && d>=26) return 'kwanzaa';
    if ((m===12 || (m===11 && d>=25)) && inCalendar('hebrew',t,'Kislev',25,8)) return 'hanukkah';
    if (m===12 || (m===1 && d<=7)) return 'winter';
    if (m===1 && d===nth(y,1,1,3)) return 'mlk';
    const lunar=lunarNewYear[y];
    const first=lunar ? ordinal(y,lunar[0],lunar[1]) : null;
    if ((m===1||m===2) && (first ? (t>=first && t<=first+1) : inCalendar('chinese',t,'1',1,2))) return 'lunar';
    if (m===2 && d===2) return 'groundhog';
    if (m===2 && d>=11 && d<=14) return 'valentine';
    if (t===easter(y)-47) return 'mardi';
    if (m===2 && d===nth(y,2,1,3)) return 'presidents';
    if (m===3 && (d===16||d===17)) return 'patrick';
    if (m===4 && d===1) return 'fools';
    if (t>=easter(y)-1 && t<=easter(y)) return 'easter';
    if (m===4 && d===22) return 'earth';
    if (m===5 && d===nth(y,5,0,2)) return 'mothers';
    if (m===5 && d===last(y,5,1)) return 'memorial';
    if (m===6 && d===19) return 'juneteenth';
    if (m===6 && d===nth(y,6,0,3)) return 'fathers';
    if (m===7 && d>=3 && d<=5) return 'independence';
    if (m===9 && d===nth(y,9,1,1)) return 'labor';
    if (m===10 && d===nth(y,10,1,2)) return 'indigenous';
    if (m===10 && d>=24) return 'halloween';
    if (m===11 && d===11) return 'veterans';
    if (m===11 && d>=nth(y,11,4,4) && d<=nth(y,11,4,4)+2) return 'thanksgiving';
    return '';
  }
  scope.FIELDNOTES_HOLIDAYS={themes,eventKey,civil};
})(typeof window === 'undefined' ? globalThis : window);
