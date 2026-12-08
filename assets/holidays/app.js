(function () {
  'use strict';
  const api=window.FIELDNOTES_HOLIDAYS;
  if(!api) return;
  const runningScript=document.currentScript;
  const rootURL=new URL('../../',runningScript.src);
  const assetURL=new URL('./',runningScript.src);
  const themes=api.themes;
  const html=document.documentElement;
  const find=(s)=>document.querySelector(s);
  const room=find('#party-preview');
  const banner=find('#party-banner');
  const art=find('#party-art');
  const currentMeta=find('meta[name="theme-color"]');
  const baseColor=currentMeta?.getAttribute('content');
  const local='carolina-fieldnotes.party.decorations.v1';
  let off=false;
  try{off=localStorage.getItem(local)==='off';}catch(_){}
  const footer=find('footer .wrap');
  if(footer&&!footer.querySelector('.party-footer')){
    const a=document.createElement('a');
    a.className='party-footer';
    a.href=new URL('holiday-parties.html',rootURL);
    a.textContent='Holiday parties';
    footer.append(a);
  }
  if(room){
    for(const [key,t] of Object.entries(themes)){
      const opt=new Option(t.name,key);
      room.add(opt);
    }
    const listed=find('.party-schedule');
    for(const t of Object.values(themes)){
      const item=document.createElement('li');
      const n=document.createElement('b'), date=document.createElement('span');
      n.textContent=t.name;date.textContent=t.when;item.append(n,date);listed.append(item);
    }
  }
  let applied=null;
  function paint(key) {
    const t=themes[key];
    if(t) html.dataset.holidayPalette=t.palette;
    else delete html.dataset.holidayPalette;
    if(currentMeta && baseColor){
      currentMeta.setAttribute('content',t ? (getComputedStyle(html).getPropertyValue('--partySky').trim()||baseColor) : baseColor);
    }
    if(banner){
      banner.hidden=!t;
      if(t) find('.party-banner-title').textContent=t.name;
    }
    if(art){
      art.hidden=!t;
      if(t){
        const img=art.querySelector('img');
        img.src=new URL(t.scene+'.svg',assetURL);
        art.querySelector('.party-art-tag').textContent=t.tag;
        art.querySelector('.party-card-note').textContent=t.note;
        const a=art.querySelector('.party-card-link');
        a.href=new URL(t.href,rootURL);
        a.textContent=t.label;
      }
    }
    if(room){
      const fig=find('.party-preview-art');
      const now=find('#party-now');
      const dateKey=api.eventKey();
      const auto=themes[dateKey];
      now.textContent=off && !room.value ? 'Decorations paused on this device.' : room.value && t ? 'Previewing: '+t.name : auto ? 'On now: '+auto.name : 'No party today. The regular atlas is on.';
      fig.hidden=!t;
      if(t){
        fig.querySelector('img').src=new URL(t.scene+'.svg',assetURL);
        fig.querySelector('figcaption').textContent=t.name+' · '+t.when;
      }
      find('#party-toggle').textContent=off?'Turn decorations back on':'Pause decorations';
    }
  }
  function update(){
    const key=room?.value||(!off&&api.eventKey())||'';
    if(applied!==key||room){paint(key);applied=key;}
  }
  if(room){
    room.addEventListener('change',update);
    find('#party-toggle').addEventListener('click',()=>{
      off=!off;room.value='';
      try{localStorage.setItem(local,off?'off':'on');}catch(_){}
      update();
    });
  }
  update();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) update();});
  window.setInterval(update,60_000);
})();
