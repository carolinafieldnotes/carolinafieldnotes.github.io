/* Belmont Area Events. Update this file only for routine calendar maintenance.
   dates: explicit ISO civil dates in America/New_York; or an inclusive range.
   kind: free (walk-in), reserve (free but booking requested), paid, or unknown.
   A venue-calendar link does not imply any listed event's seats are available. */
(function(g){
const venues={
 stowe:['Daniel Stowe Conservancy','Belmont','6500 South New Hope Road','garden','https://danielstoweconservancy.org/visit/events/','Light walks, horticulture workshops and seasonal programs.'],
 park:['Stowe Park','Belmont','24 South Main Street','town','https://downtownbelmont.org/events-calendar/','Downtown festivals and Stowe Park gatherings.'],
 bpl:['Belmont Branch Library','Belmont','125 North Central Avenue','library','https://gastonlibrary.org/calendar.aspx','Library programs, book groups and classes.'],
 house:['Belmont Historical Society House Museum','Belmont','40 Catawba Street','museum','https://thebelmonthistoricalsociety.org/','Local photographs and textile history. The museum lists Saturday and Sunday, 1:30–4:30 p.m.; check holiday hours.'],
 dark:['Primal Brewery (tour meeting point)','Belmont','52 Ervin Street','arts','https://darkbelmont.com/','Organizer’s upcoming local-history and true-crime tours.'],
 town:['Downtown McAdenville','McAdenville','100 Main Street','town','https://townofmcadenville.org/visitors/christmas-town-usa/','The town’s official Christmas Town and Yule Log schedule.'],
 gm:['Gaston County Museum of Art & History','Dallas','131 West Main Street','museum','https://gastoncountymuseum.org/events-calendar/','Fireside History, changing exhibits, and the historic Hoffman Hotel.'],
 draw:['Anne Biggers Furr Learning Station','Dallas','205 West Main Street','arts','https://gastoncountymuseum.org/events-calendar/','Gaston County Museum art classes and live-model drawing.'],
 schiele:['The Schiele Museum','Gastonia','1500 East Garrison Boulevard','museum','https://sales.schielemuseum.org/calendar.aspx','Natural history galleries, planetarium, farm, and nature trail.'],
 gpl:['Gaston County Public Library · Main','Gastonia','1555 East Garrison Boulevard','library','https://gastonlibrary.org/calendar.aspx','Local history talks, workshops, and community programs.'],
 pavilion:['Rotary Centennial Pavilion','Gastonia','107 North South Street','town','https://www.gastonianc.gov/residents/city-events.html','Official City of Gastonia event notices.'],
 crc:['Carolina Raptor Center','Huntersville','6000 Sample Road','wildlife','https://carolinaraptorcenter.org/events/','Birds of prey on the Raptor Trail and seasonal programs at Latta.']
};
Object.assign(venues,{
 pour:['The Pour Market','Rock Hill','378 Technology Center Way Suite 1100','witch','https://www.thepourmarket.com/events','Black Lantern markets and other public events.','SC','About 45 min'],
 noda:['NoDa Brewing · North End','Charlotte','150 West 32nd Street','witch','https://www.nodabrewing.com/events','Gothic night markets with oddities and readers.','NC','About 30 min'],
 bag:['The Bag Lady','Charlotte','1516 East 4th Street','witch','https://tarotroundtable.com/events','Tarot salons and reading practice.','NC','About 30 min'],
 sanctuary:['Sanctuary Imports','Charlotte','822 Lamar Avenue','witch','https://www.sanctuaryimportsclt.com/register-for-events','Metaphysical shop with workshops, fairs, and visiting readers.','NC','About 30 min'],
 uuf:['Unitarian Universalist Fellowship','Winston-Salem','4055 Robinhood Road','witch','https://uufws.org/organizer/cuups/','Seasonal pagan gatherings from the local CUUPS group.','NC','Near 2 hr'],
 innes:['Rowan County Administration Building steps','Salisbury','130 West Innes Street','witch','https://www.salisburyghostwalk.com/','Meeting point for the Salisbury Ghost Walk, not its mailing address.','NC','About 1 hr 10 min'],
 expo:['Charlotte Convention Center','Charlotte','501 South College Street','witch','https://odditiesandcuriositiesexpo.com/','The traveling Oddities & Curiosities Expo.','NC','About 30 min'],
 bluff:['Double Bluff Recreation Area','Jonesville','2323 NC-67','witch','https://visitjonesvillenc.com/events-festivals/','Yadkin Valley folklore outings and outdoor festivals.','NC','Near 2 hr'],
 cltghost:['Fifth Third Center · tour meeting point','Charlotte','201 North Tryon Street','witch','https://www.carolinahistoryandhaunts.com/charlotte-buy-tickets','Beyond the Grave ghost walk. Live date picker on the operator’s site.','NC','About 30 min'],
 rosedale:['Historic Rosedale','Charlotte','3427 North Tryon Street','witch','https://www.historicrosedale.org/calendar/','Historic property and occasional paranormal programs.','NC','About 30 min']
});
const std='https://danielstoweconservancy.org/visit/holidays/';
const farm='https://www.schielemuseum.org/holidays-on-the-farm/';
const owl='https://carolinaraptorcenter.org/owl-prowl/';
const owlTicket='https://carolinaraptorcenter2.ticketing.veevartapp.com/tickets/view/calendar/owl-prowl-20262027';
const gb='https://gastonlibrary.org/calendar.aspx?CID=0&day=9&month=12&view=week&year=2026';
const dec=(days)=>days.map(d=>'2026-12-'+String(d).padStart(2,'0'));
// id, title, venue, dates/range, time, kind, admission detail, short note, official event, official ticket/RSVP (optional), category override, subtype (optional)
const rows=[
 ['festival-trees','Festival of Trees','park',{from:'2026-12-01',to:'2026-12-30'},'Daily display','free','Free · no ticket','Local groups decorate the trees lining Stowe Park. The organizer lists Dec 30 as the final day.','https://downtownbelmont.org/festival-of-trees/'],
 ['christmas-town','Christmas Town U.S.A. lights','town',{from:'2026-12-01',to:'2026-12-26'},'5:30–10 p.m.','free','Free · walk or drive','The mill town’s nightly lights. See the town’s trip planner for parking and traffic.','https://townofmcadenville.org/visitors/christmas-town-usa/'],
 ['garden-lights','Holidays at the Garden','stowe',dec([5,6,9,10,11,12,13,16,17,18,19,20,21,22,23,24,26,27,28,29,30]),'5–10 p.m. · last entry 9 p.m.','paid','Adults $24 value / $28 general','The botanical garden’s walk-through lights. The ticket page lets you choose an open night and check availability.',std,'https://stowe.ticketapp.org/portal/product/58/calendar'],
 ['gastonia-christmas','Christmas in the City and parade','pavilion',dec([6]),'4:30 p.m. start','free','Free entertainment','Gastonia’s parade and downtown tree lighting. The tree lighting follows the parade.','https://www.gastonianc.gov/residents/city-events.html'],
 ['fireside-white','Fireside History: Architect Hugh White','gm',dec([8]),'5:30–8 p.m. · talk at 6','reserve','Free · reserve a seat','Preservationist Lucy Penegar talks about the architect behind a surprising number of Gaston County buildings. It’s inside the old Hoffman Hotel.','https://gastoncountymuseum.org/events/fireside-history-the-architecture-of-hugh-white-with-lucy-penegar/','https://www.zeffy.com/en-US/ticketing/fireside-history-series'],
 ['schiele-free','Free Tuesday at the Schiele','schiele',dec([8]),'4–8 p.m.','reserve','Free museum entry · timed ticket required','Reserve an arrival time in advance. Planetarium shows are a separate charge.','https://www.schielemuseum.org/free-tuesday/'],
 ['stowe-wreath','Wreath-making workshop','stowe',dec([9,10,11]),'2–3:30 p.m.','paid','Ticketed workshop · price on booking page','Make a wreath from foraged garden materials with the horticulture staff. Class is outdoors.','https://danielstoweconservancy.org/event/wreath-making-workshop/2026-12-10/','https://stowe.ticketapp.org/portal/product/53/calendar'],
 ['yule-log','Yule Log Parade','town',dec([10]),'Singing starts 5:30 p.m.','free','Free · outdoor gathering','Meet the vintage sled near 100 Main Street for a McAdenville tradition that began in 1949.','https://townofmcadenville.org/yule-log-parade/'],
 ['farm-11','Holidays on the Farm','schiele',dec([11]),'5:30–8 p.m.','paid','$10 general / $8 members','After-hours lights, a bonfire, cocoa, animals and crafts. The ticket also covers the holiday dinosaur exhibit.',farm,'https://sales.schielemuseum.org/Performance.aspx?cal=https%3A%2F%2Fsales.schielemuseum.org%3A443%2Fcalendar.aspx&pid=113033'],
 ['mcadenville-talk','The history of McAdenville’s Christmas lights','gpl',dec([12]),'11 a.m.–noon','free','Free · individual walk-ins','Textile historian Kent Hester explains how the mill town’s light display got started. In the Reinhardt Auditorium.','https://gastonlibrary.org/m/calendar/event/detail/7980'],
 ['spanish','Conversational Spanish at Belmont Library','bpl',dec([12]),'11 a.m.–noon','unknown','See library listing','Conversation practice at the Belmont branch. The weekly calendar lists the session and time.',gb],
 ['bavarian','Bavarian Holiday Fest','park',dec([12]),'11 a.m.–6 p.m.','free','Free entry · food and art for sale','Polka, local artists, a holiday market and vintage paper-doll making at Stowe Park and on Main Street.','https://downtownbelmont.org/bavarian-holiday-fest/'],
 ['figure-open','Gaston Draws: open-call figure drawing','draw',dec([16]),'6 p.m. start','reserve','Free · register','Draw from a live model at the museum’s learning station. Check the registration page for session details.','https://gastoncountymuseum.org/events-calendar/','https://www.zeffy.com/en-US/ticketing/figure-drawing-open-call'],
 ['owl','Owl Prowl','crc',['2026-12-17','2027-01-07','2027-01-21'],'6–7:30 p.m.','paid','$30 nonmembers / $25 members','Meet an owl ambassador and take an after-dark walk on the Raptor Trail. Select your date on the ticket page.',owl,owlTicket],
 ['farm-18','Holidays on the Farm','schiele',dec([18]),'5:30–8 p.m.','paid','$10 general / $8 members','After-hours lights, bonfire, animals and crafts. The ticket also covers the holiday dinosaur exhibit.',farm,'https://sales.schielemuseum.org/Performance.aspx?cal=https%3A%2F%2Fsales.schielemuseum.org%3A443%2Fcalendar.aspx&pid=113034'],
 ['dark-belmont','Dark Belmont walking tour','dark',dec([26]),'5–6:15 p.m.','paid','$16 standard ticket','A 1.2-mile guided walk about real local history and crime. Meet at Primal Brewery.','https://darkbelmont.com/','https://www.eventbrite.com/e/dark-belmont-walking-tours-tickets-1382869663389','witch','Dark history'],
 ['jazz','Holiday Jazz at the Garden','stowe',dec([30]),'7–10 p.m.','paid','$65 standard / $85 VIP','Guitarist J’Michael Peeples plays the Great Hall. Concert tickets include the holiday lights.',std,'https://stowe.ticketapp.org/portal/product/63','arts'],
 ['portrait','Gaston Draws: portrait session','draw',dec([30]),'6 p.m. start','reserve','Free · register','An evening portrait session from the museum’s live-model drawing series.','https://gastoncountymuseum.org/events-calendar/','https://www.zeffy.com/en-US/ticketing/figure-drawing-portrait-series']
];
rows.push(
 ['black-lantern','Black Lantern Yule Market','pour',dec([12]),'4–9 p.m.','unknown','Admission not posted','Dark Yule market inside and on the lawn, with a DJ and photos with ambassador animals by donation.','https://www.thepourmarket.com/events',null,'witch','Dark market'],
 ['noda-dec','Gothic Punk Night Market','noda',dec([18]),'6–9 p.m.','free','Free entry','Tarot readers, oddities, vintage finds, and witchcraft vendors. Outdoors, rain or shine.','https://www.nodabrewing.com/event-details/gothic-punk-night-market-3',null,'witch','Witchy & oddities market'],
 ['yule-saturnalia','Yule Saturnalia Ritual','uuf',dec([19]),'5–8 p.m. · festivities around 5:30','unknown','Admission not posted','The local CUUPS group pairs a Saturnalia historical overview with a ceremony, music and a small-gift exchange.','https://uufws.org/event/yule-2026/',null,'witch','Seasonal pagan gathering'],
 ['salisbury-ghost','Salisbury Ghost Walk: final 2026 tour','innes',dec([19]),'7 p.m. start','paid','Call to reserve · pay on site','Six blocks of ghost lore and local history. The organizer says the online booking button is not working.','https://www.salisburyghostwalk.com/','tel:+17047983102','witch','Ghost walk'],
 ['tarot-salon','Sunday Tarot Salon','bag',['2026-12-20','2027-01-17','2027-02-21'],'2–4 p.m.','reserve','Suggested $20 donation · no one turned away for lack of funds','Bring a deck or borrow one while you practice. Register through The Bag Lady; see Tarot Roundtable for each session.','https://tarotroundtable.com/events',null,'witch','Tarot'],
 ['velvet-bone','Velvet & Bone Gothic Punk Night Market','noda',['2027-01-15','2027-02-19'],'6:30–9 p.m.','free','Free entry','An outdoor goth market with tarot, macabre art and oddities. The organizer lists both dates.','https://www.nodabrewing.com/event-details/velvet-bone-2027-01-15-18-30',null,'witch','Witchy & oddities market'],
 ['astro-jan','Astrology for 2027 with Susan Reynolds','sanctuary',['2027-01-16'],'1–3 p.m.','paid','$35 + $0.88 fee','An astrologer’s annual talk at Sanctuary Imports, with a look at each sign. Tickets are on the event page.','https://www.sanctuaryimportsclt.com/events/astrology-predictions-2027-with-susan-reynolds',null,'witch','Astrology'],
 ['imbolc','CUUPS Imbolc Ritual','uuf',['2027-01-30'],'5–8 p.m.','unknown','Admission not posted','The local pagan group’s winter-to-spring gathering. The date is confirmed; the organizer has not posted a fuller program.','https://uufws.org/event/cuups-imbolc-ritual/',null,'witch','Seasonal pagan gathering'],
 ['oddities-expo','Oddities & Curiosities Expo','expo',['2027-02-20','2027-02-21'],'10 a.m.–5 p.m. both days','paid','Tickets from $16.94 on Showpass','Taxidermy, funeral collectibles, preserved specimens, and horror art. Classes and special packages are separate.','https://odditiesandcuriositiesexpo.com/','https://www.showpass.com/charlotte-oddities-curiosities-expo-2027/','witch','Oddities expo'],
 ['bigfoot-bluffs','Bigfoot at the Bluffs','bluff',['2027-03-20'],'Festival 11 a.m.–5 p.m.','unknown','Free concert · some activities require registration','A Bigfoot-calling contest, guided folklore hike, and trivia in the Yadkin Valley. Check your route before leaving; this is at the edge of the two-hour range.','https://visitjonesvillenc.com/bigfoot-at-the-bluffs-festival/',null,'witch','Cryptid folklore']
);
const recurring={
 museum:['The Many Unheard Voices','gm','Through Dec 31, 2027 · gallery hours','Community-curated exhibit on African American communities in Gaston County from the 1870s to the 1970s.','https://gastoncountymuseum.org/'],
 house:['Weekend at the Belmont Historical Society','house','Sat & Sun, 1:30–4:30 p.m. · confirm holiday hours','Old Belmont photographs, textiles, and a relocated Acme Mill Village house.','https://thebelmonthistoricalsociety.org/'],
 crc:['Raptor Trail','crc','Check winter hours · general admission','An outdoor trail with ambassador birds. The center lists holiday closures and general admission tickets.','https://carolinaraptorcenter.org/plan-your-visit/'],
 garden:['Gardens & trails at Stowe','stowe','Check daytime hours and admission','An option apart from the nighttime lights; the Conservancy publishes separate daytime hours.','https://danielstoweconservancy.org/visit/'],
 ghost:['Beyond the Grave: Charlotte','cltghost','Year-round · $20 adult; live dates on booking page','A 90-minute Uptown ghost walk. Check the organizer for actual departures rather than assuming it runs every night.','https://www.carolinahistoryandhaunts.com/charlotte-buy-tickets'],
 rosedale:['Historic Rosedale paranormal calendar','rosedale','Check for public dates','A venue to watch for future Charlotte Area Paranormal Society programs. No upcoming paranormal date confirmed for this calendar.','https://www.historicrosedale.org/calendar/'],
 schiele:['Schiele Museum and Planetarium','schiele','Check museum hours and showtimes','Natural history, farm, trails and separately ticketed planetarium programs.','https://www.schielemuseum.org/tickets/']
};
g.BELMONT_EVENTS={checked:'2026-12-05',venues,rows,recurring};
})(typeof window==='undefined'?globalThis:window);
