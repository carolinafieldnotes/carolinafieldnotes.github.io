(function(){
 'use strict';
 const box=document.getElementById('belmont-christmas');
 const entries=window.BELMONT_CHRISTMAS_STORIES;
 if(!box||!Array.isArray(entries)||!entries.length)return;
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
 function display(now){
   const parts=Object.fromEntries(fmt.formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
   box.hidden=parts.month!=='12'||Number(parts.day)>25;
   if(box.hidden)return;
   const today=[parts.year,parts.month,parts.day].join('-');
   const entry=entries.find(e=>e.featured_on===today)||entries[((Number(parts.day)-7)%entries.length+entries.length)%entries.length];
   box.querySelector('[data-christmas-meta]').textContent=entry.place+' · '+entry.date;
   box.querySelector('[data-christmas-title]').textContent=entry.title;
   box.querySelector('[data-christmas-story]').textContent=entry.story;
   const source=box.querySelector('[data-christmas-source]');
   source.href=entry.source;source.textContent=entry.source_label;
   box.querySelector('[data-christmas-detail]').href='belmont-christmas.html#'+entry.id;
 }
 display(new Date());
 window.setInterval(()=>display(new Date()),60000);
})();
