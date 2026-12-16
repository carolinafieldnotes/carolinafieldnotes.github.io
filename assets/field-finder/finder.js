(function(root){
"use strict";
const stop=new Set(["a","an","and","the","of","in","to","for","how","where","my","is","on","at"]);
const fix={n:"north",s:"south",e:"east",w:"west",st:"street",ave:"avenue",av:"avenue",rd:"road",dr:"drive",nc:"carolina",houses:"house",homes:"home",mansions:"mansion",cemeteries:"cemetery",caves:"cave",mines:"mine",photos:"photo",ghosts:"ghost",scandals:"scandal",hollers:"holler"};
function norm(s){return String(s??"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g," ").trim().split(/\s+/).filter(Boolean).map(t=>fix[t]||t).join(" ");}
const words=s=>norm(s).split(" ").filter(w=>w&&!stop.has(w));
const key=(s)=>new Set(words(s));
function containsPhrase(hay,needle){return (" "+hay+" ").includes(" "+needle+" ");}
function hit(token,set){
 if(set.has(token))return 2;
 if(token.length<4||/^[0-9]+$/.test(token))return 0;
 for(const w of set)if(w.startsWith(token))return 1;
 return 0;
}
function prepare(rows){return rows.map((row,i)=>{const [title,href,summary,aliases,group]=row;return {row,i,t:norm(title),a:norm(aliases),d:norm(summary),tw:key(title),aw:key(aliases),dw:key(summary),gw:key(group)};});}
function search(index,query){
 const terms=[...new Set(words(query))];const phrase=terms.join(" ");if(!terms.length)return [];
 const out=[];
 for(const e of index){
  let score=0,ok=true;
  for(const token of terms){
   const t=hit(token,e.tw),a=hit(token,e.aw),d=hit(token,e.dw),g=/^[0-9]+$/.test(token)?0:hit(token,e.gw);
   const weight=Math.max(t===2?36:t*11,a===2?20:a*7,d===2?14:d*5,g===2?4:g);
   if(!weight){ok=false;break;}score+=weight;
  }
  if(!ok)continue;
  if(words(e.t).join(" ")===phrase)score+=140;
  else if(containsPhrase(words(e.t).join(" "),phrase))score+=48;
  if(containsPhrase(words(e.a).join(" "),phrase))score+=28;
  if(containsPhrase(words(e.d).join(" "),phrase))score+=19;
  if(e.i<37)score+=5;
  if(e.i===1&&/^(?:stowe|stowe compound|stowe house|hidden mansion)$/.test(phrase))score+=55;
  out.push([score,e]);
 }
 return out.sort((a,b)=>b[0]-a[0]||a[1].i-b[1].i).map(x=>x[1].row);
}
if(typeof module==="object"&&module.exports){module.exports={norm,prepare,search};return;}
if(!root.document||!Array.isArray(root.FieldFinderIndex))return;
const doc=root.document,index=prepare(root.FieldFinderIndex);
const form=doc.querySelector(".ff-form"),input=form?.querySelector("input"),live=doc.querySelector(".ff-live");
if(!form||!input||!live)return;
const results=live.querySelector(".ff-results"),status=live.querySelector(".ff-status"),more=live.querySelector(".ff-more");
const directory=doc.querySelector(".ff-directory");let shown=8, pending=0;
function addText(parent,tag,text){const el=doc.createElement(tag);el.textContent=text;parent.append(el);return el;}
function render(){
 const value=input.value.trim();const valid=words(value).some(w=>w.length>=2);
 live.hidden=!valid;if(directory)directory.hidden=valid;results.replaceChildren();
 if(!valid){status.textContent="";more.hidden=true;return;}
 const found=search(index,value);
 status.textContent=found.length ? (found.length===1?"1 match":found.length+" matches")+(found.length>shown?" · showing "+shown:"") : "No matches. Try a shorter name, a street number, or browse by subject.";
 for(const [title,href,summary,,group] of found.slice(0,shown)){
  const li=doc.createElement("li"),link=doc.createElement("a");
  link.href=href;addText(link,"strong",title);addText(link,"small",summary);addText(link,"span",group).className="ff-result-kind";li.append(link);results.append(li);
 }
 more.hidden=found.length<=shown;
 if(!found.length){const li=doc.createElement("li"),a=addText(li,"a","Browse research by subject");a.href="find.html";results.append(li);}
}
function update(){clearTimeout(pending);shown=8;pending=setTimeout(render,55);}
input.addEventListener("input",update);
form.addEventListener("submit",event=>{
 event.preventDefault();clearTimeout(pending);shown=8;render();
 if(directory){const url=new URL(root.location.href);if(input.value.trim())url.searchParams.set("q",input.value.trim());else url.searchParams.delete("q");root.history.replaceState(null,"",url.href);}
 if(!live.hidden) (results.querySelector("a")||input).focus();
});
more.addEventListener("click",()=>{const old=shown;shown+=12;render();(results.querySelectorAll("a")[old]||results.querySelector("a"))?.focus();});
const q=new URLSearchParams(root.location.search).get("q");
if(q){input.value=q.slice(0,120);render();}
})(typeof globalThis!=="undefined"?globalThis:this);

