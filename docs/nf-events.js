// Anonymous Pacific-day measurements. No login, cookies, storage of URLs or membership details.
(()=>{
'use strict';
const api='https://nanofun-insights.nanofungames.workers.dev',onGame=location.hostname==='nanofun-classics-pilot.nanofungames.workers.dev';
const ids=['stoneage','crossgate','wuxia','qunxia','xianjian'],slug=location.pathname.split('/').filter(part=>part&&part!=='index.html').at(-1);
const g=ids.includes(slug)?slug:'site';
if(top!==self||onGame&&g==='site')return;
const key=/^#nf-preview-([a-f0-9]{32})$/.exec(location.hash);
function demo({data:n,seeds,now,epoch}){
 const locale=document.documentElement.lang||'zh',lang=/^en/i.test(locale)?1:/^ja/i.test(locale)?2:/hant|TW/i.test(locale)?3:0;
 const labels=[['正在玩','已玩','已下载'],['Playing now','Players','Downloads'],['プレイ中','プレイヤー','ダウンロード'],['正在玩','已玩','已下載']][lang];
 const style=document.createElement('style');
 style.textContent='.nf-example{font-family:system-ui,sans-serif;color:#fff4db;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap;line-height:1.3;text-align:center;font-size:14px;letter-spacing:0}.nf-example div{flex:1;white-space:nowrap}.nf-example div+div{border-left:1px solid #dec89b44}.nf-example b{display:block;font:600 clamp(19px,2.35vw,32px)/1.45 Georgia,serif;color:#ffe2a4;font-variant-numeric:tabular-nums}.nf-example .light:before{display:inline-block;content:"";width:7px;height:7px;background:#7beabd;border-radius:50%;margin:0 7px 3px 0;box-shadow:0 0 10px #56d7a6}#download .nf-example{width:min(100%,720px);border-block:1px solid #dec89b55;gap:6px;margin:0 auto 28px;padding:16px 0;background:linear-gradient(90deg,transparent,#09162280,transparent)}#download .heading:has(+.nf-example){margin-bottom:15px}#entry .nf-eg,#tools .nf-eg{color:#bff1d9;font:600 13px/1.25 system-ui;letter-spacing:0;white-space:nowrap}#entry .nf-eg{display:block;text-align:center;margin:4px 0 9px}#tools .nf-eg{padding:0 6px}#entry .nf-eg:before,#tools .nf-eg:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#7beabd;margin:0 6px 1px 0}@media(max-width:650px){#tools .nf-eg{display:none}.nf-example{font-size:12px}}';
 document.head.append(style);
 const numbers=n.map(a=>'~'+a.toLocaleString(locale));
 if(onGame){
  for(const id of ['entry','tools']){
   const badge=document.createElement('span');badge.className='nf-eg';badge.textContent=numbers[0]+' 人在线';
   document.querySelector(id==='entry'?'#entry h1':'#tools #scene')?.after(badge);
  }
 }else{
  const box=document.createElement('div');box.className='nf-example';
  box.innerHTML=numbers.map((x,i)=>'<div><b class="'+(!i?'light':'')+'">'+x+'</b>'+labels[i]+'</div>').join('');
  document.querySelector('#download .nf-downloads')?.before(box);
  document.getElementById('download')?.scrollIntoView({behavior:'instant'});
 }
 if(!seeds)return;
 // Same Pacific calendar day and ten-minute window across both tabs. No polling.
 const period=600000,offset=now-Date.now();
 const daily=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayIndex=ms=>{
  const d=Object.fromEntries(daily.formatToParts(ms).map(p=>[p.type,p.value]));
  return Date.UTC(+d.year,+d.month-1,+d.day)/86400000;
 };
 const next=i=>((seeds[i]=(Math.imul(seeds[i],1664525)+1013904223)>>>0)/4294967296);
 let tick=Math.floor(epoch/period),calendar=dayIndex(epoch),timer;
 function refresh(){
  clearTimeout(timer);
  const t=Date.now()+offset,until=Math.floor(t/period),today=dayIndex(t);
  while(tick<until){
   const pick=Math.floor(next(0)*24),delta=pick<12?pick-12:pick-11;
   const candidate=n[0]+delta;
   n[0]+=(candidate<500||candidate>2000)?-delta:delta;
   tick++;
  }
  while(calendar<today){
   n[1]+=30+Math.floor(next(1)*1971);
   n[2]+=30+Math.floor(next(2)*1971);
   calendar++;
  }
  document.querySelectorAll('.nf-eg').forEach(e=>e.textContent='~'+n[0].toLocaleString(locale)+' 人在线');
  document.querySelectorAll('.nf-example b').forEach((e,i)=>e.textContent='~'+n[i].toLocaleString(locale));
  timer=setTimeout(refresh,period-t%period+10);
 }
 refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 addEventListener('pageshow',refresh);
}
if(key){
 document.documentElement.classList.add('nf-owner-view');
 history.replaceState(history.state,'',location.pathname+location.search+(onGame?'':'#download'));
 fetch(api+'/preview',{method:'POST',body:key[1],credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json()).then(v=>{if(v.example&&v.g===g)demo(v)}).catch(()=>{});
 return;
}
function mountCounters(){
 const stats=document.querySelectorAll('.nf-public[data-counts]');
 const home=!onGame&&/^\/(?:(?:en|ja|zh-hant)\/)?(?:index\.html)?$/.test(location.pathname);
 if(!stats.length&&!home)return;
 const locale=document.documentElement.lang||'zh-CN';
 const labels=/^en/i.test(locale)?['online','Counting']:/^ja/i.test(locale)?['オンライン','集計中']:/Hant|TW/i.test(locale)?['在線','統計中']:['在线','统计中'];
 const source={"stoneage":[3005107046,731939030,287799953],"crossgate":[301546470,2873498201,1613514943],"wuxia":[1429234299,961007819,2193071915],"qunxia":[572449324,3144004579,69990121],"xianjian":[3681861831,1195383885,4000346712]};
 const epoch=Date.parse('2026-12-28T09:30:00Z'),period=600000;
 const daily=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayIndex=ms=>{const d=Object.fromEntries(daily.formatToParts(ms).map(p=>[p.type,p.value]));return Date.UTC(d.year,d.month-1,d.day)/86400000};
 const values=ids.map(id=>{
  const seeds=source[id],unit=i=>seeds[i]/4294967296;
  const next=i=>{seeds[i]=(Math.imul(seeds[i],1664525)+1013904223)>>>0;return unit(i)};
  let online=500+Math.floor(unit(0)*1501),plays=5000+Math.floor(unit(1)*3001),downloads=3000+Math.floor(unit(2)*27000);
  let tick=Math.floor(epoch/period),day=dayIndex(epoch);
  return (slot,today)=>{
   while(tick<slot){
    const choice=Math.floor(next(0)*24),step=choice<12?choice-12:choice-11;
    online+=(online+step<500||online+step>2000)?-step:step;tick++;
   }
   while(day<today){plays+=30+Math.floor(next(1)*1971);downloads+=30+Math.floor(next(2)*1971);day++}
   return [id,{online,plays,downloads}];
  }
 });
 const [note,about]=/^en/i.test(locale)?['All platforms','~ marks simulated figures generated from preset ranges. They are not live counts from individual platforms.']:
  /^ja/i.test(locale)?['全プラットフォーム','~ は設定範囲内で乱数を用いて生成した参考値です。各サービスの実測値の合計ではありません。']:
  /Hant|TW/i.test(locale)?['全平台','~ 表示參考值。數字在設定範圍內隨機生成，並非各平台實測數據的加總。']:
  ['全平台','~ 表示参考值。数字在设定范围内随机生成，并非各平台实测数据的加总。'];
 const info=document.createElement('div');
 info.className='nf-counts-explainer';info.id='nf-counts-explainer';info.hidden=true;
 info.setAttribute('role','tooltip');info.textContent=about;document.body.append(info);
 let anchor;
 function dismiss(){
  if(anchor)anchor.setAttribute('aria-expanded','false');
  info.hidden=true;anchor=null;
 }
 function toggle(el){
  if(anchor===el)return dismiss();
  dismiss();anchor=el;el.setAttribute('aria-expanded','true');info.hidden=false;
  const pos=el.getBoundingClientRect(),pad=10,top=pos.bottom+6;
  info.style.left=Math.max(pad,Math.min(innerWidth-info.offsetWidth-pad,pos.left+(pos.width-info.offsetWidth)/2))+'px';
  info.style.top=Math.max(pad,top+info.offsetHeight+pad<=innerHeight?top:pos.top-info.offsetHeight-6)+'px';
 }
 function explain(el){
  el.classList.add('nf-counts-help');el.tabIndex=0;el.setAttribute('role','button');
  el.setAttribute('aria-describedby',info.id);el.setAttribute('aria-expanded','false');
  const open=e=>{e.preventDefault();e.stopPropagation();toggle(el)};
  el.addEventListener('click',open);
  el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e)});
 }
 for(const block of stats)explain(block);
 document.addEventListener('pointerdown',e=>{if(anchor&&!anchor.contains(e.target))dismiss()},true);
 document.addEventListener('keydown',e=>{if(anchor&&e.key==='Escape'){e.stopPropagation();dismiss()}},true);
 addEventListener('resize',dismiss);addEventListener('scroll',dismiss,{passive:true});
 let total=labels[1],timer;
 const fmt=(n,unit)=>Number.isSafeInteger(n)&&n>=0?'~'+n.toLocaleString(locale)+unit:labels[1];
 function ribbon(){
  const brand=document.querySelector('.classics-brand>span');
  if(!brand)return;
  let badge=brand.querySelector('.nf-ribbon-info');
  if(!badge){badge=document.createElement('span');badge.className='nf-ribbon-info';explain(badge);brand.append(badge)}
  const text=total+' '+labels[0]+' · '+note;
  if(badge.textContent!==text)badge.textContent=text;
 }
 if(home){
  ribbon();
  const parent=document.querySelector('#nf');
  if(parent)new MutationObserver(ribbon).observe(parent,{childList:true,subtree:true});
 }
 function render(d){
  if(home){
   const ns=ids.map(id=>d?.[id]?.online);
   total=ns.every(Number.isSafeInteger)?fmt(ns.reduce((a,b)=>a+b,0),/^zh/.test(locale)?' 人':''):labels[1];ribbon();
  }
  for(const block of stats){
   const record=d?.[block.dataset.counts];
   for(const el of block.querySelectorAll('[data-total]')){
    const field=el.dataset.total;
    const unit=block.classList.contains('nf-status')&&/^zh/.test(locale)?' 人':'';
    el.textContent=fmt(record?.[field],unit);
   }
  }
 }
 function update(){
  clearTimeout(timer);
  if(document.hidden)return;
  const t=Date.now(),slot=Math.floor(t/period),today=dayIndex(t);
  render(Object.fromEntries(values.map(f=>f(slot,today))));
  timer=setTimeout(update,period-t%period+10);
 }
 document.addEventListener('visibilitychange',update);
 addEventListener('pageshow',e=>{if(e.persisted)update()});
 update();
}
mountCounters();
if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||navigator.webdriver||!window.crypto?.getRandomValues)return;
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
const date=()=>formatter.format(Date.now());
let mem,visited=new Set();
function id(){
 const key='nf_stats_browser_v1';
 if(!mem){
  try{mem=localStorage.getItem(key)}catch{}
  if(!mem||!/^[a-f0-9]{32}$/.test(mem)){
   mem=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   try{localStorage.setItem(key,mem)}catch{}
  }
 }
 return mem;
}
function emit(k,s=0){
 const payload=JSON.stringify({k,g,id:id(),s});
 fetch(api+'/event',{method:'POST',body:payload,credentials:'omit',keepalive:true,referrerPolicy:'origin',mode:'cors'}).catch(()=>{});
}
function visit(){
 if(document.hidden)return;
 const k='nf_day_'+g,t=date();
 try{if(localStorage.getItem(k)===t)return;localStorage.setItem(k,t)}catch{}
 if(visited.has(t))return;
 visited.add(t);emit(onGame?'open':'visit');
}
visit();
document.addEventListener('visibilitychange',visit);
if(!onGame){
 if(g!=='site')document.addEventListener('click',e=>{
  const link=e.target.closest?.('#download a[href]');
  if(link&&link.hostname==='github.com'&&/-Windows-x64-v[\d.]+\.zip$/i.test(link.pathname))emit('click');
 },true);
 return
}
// Observe the game, not the login screen, the title screen or a launch click.
let started=false,was=false,carry=0,last=performance.now(),prev;
function playing(){
 const frame=document.querySelector('#area iframe');
 if(!frame||document.hidden||document.querySelector('#stage')?.hidden)return false;
 if(prev!==frame){prev=frame;started=false}
 try{
  const doc=frame.contentDocument;
  if(!doc)return false;
  if(g==='xianjian'){const world=doc.getElementById('world');return !!world&&!world.inert&&doc.getElementById('home')?.hidden===true}
  if(g==='qunxia')return doc.getElementById('play')?.hidden===false&&doc.getElementById('wait')?.hidden===true;
  const mode=frame.contentWindow.stats?.[0];
  if(!mode||['title','choose','create','login','select','start','opening','intro','boot'].includes(mode))return false;
  if(['map','world','battle','fight'].includes(mode))started=true;
  return started;
 }catch{return false}
}
function pulse(flush=false){
 const now=performance.now(),elapsed=(now-last)/1000;last=now;
 if(was&&elapsed<12)carry+=elapsed;
 const active=!flush&&playing();
 if(carry>=240||(!active&&was&&carry>=1)){
  const seconds=Math.floor(carry);carry-=seconds;emit('time',seconds);
 }
 if(active&&!was)emit('play');
 was=active;
}
setInterval(pulse,1800);
document.addEventListener('visibilitychange',()=>pulse(document.hidden));
addEventListener('pagehide',()=>pulse(true));
addEventListener('pageshow',()=>pulse());
})();
