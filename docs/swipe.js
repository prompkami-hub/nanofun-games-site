'use strict';
(()=>{
 const $=id=>document.getElementById(id),sandbox=document.body.hasAttribute('data-sandbox');
 const games=[
  ['swordflight','御剑凌云','Swordflight','乘风穿过镜湖上的 24 道金环。','Ride the wind through all 24 gates over Mirror Lake.','flight race action'],
  ['drift-coast','海岸漂移','Drift Coast','沿着落日海岸漂移，抓住出弯的加速时机。','Drift along the coast and boost out of each bend.','race arcade'],
  ['2048','2048','2048','滑动合并相同数字，给下一步留点空间。','Slide matching tiles together. Leave room for the next move.','puzzle casual'],
  ['signal-breaker','盐港潜袭','Saltline','用手里剑切断三处信号，赶到码头撤离。','Cut three uplinks with your shuriken and escape by boat.','action'],
  ['volleyball','双人排球','Volleyball','一个人练扣杀，或找朋友来场双人对战。','Practice your spike or face a friend across the net.','duo arcade casual'],
  ['snake','贪吃蛇','Snake','吃掉果实，别让尾巴堵住回头路。','Chase the fruit without cornering yourself.','arcade casual']
 ].map(([id,zh,en,z,e,t])=>({id,zh,en,z,e,tags:t.split(' '),square:['2048','snake','volleyball'].includes(id),poster:id==='volleyball'?'/assets/volleyball.png':'/assets/swipe/'+id+'.jpg'}))
 const tags={flight:['飞行','Flying'],race:['竞速','Racing'],action:['动作','Action'],arcade:['街机','Arcade'],puzzle:['益智','Puzzle'],casual:['休闲','Casual'],duo:['双人','2 Player']};
 const paths={
  pad:'M7.5 5h9c2.5 0 3.5 1.7 4 4l1.3 6.7c.6 3.5-2.2 4.7-4.2 2.5l-2.1-2.4h-7l-2.1 2.4c-2 2.2-4.8 1-4.2-2.5L3.5 9C4 6.7 5 5 7.5 5z M6 10.5h4M8 8.5v4M15 11h.1M17.5 9h.1',
  more:'M4 6h16M4 12h16M4 18h12',
  discover:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z M16.5 7.5l-3 6-6 3 3-6z',
  heart:'M12 21C9 18.5 2 14 2 8.4 2 2.7 9 1 12 6c3-5 10-3.3 10 2.4C22 14 15 18.5 12 21Z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  tune:'M3 7h10m4 0h4M3 17h4m4 0h10M13 5v4m-6 6v4',
  talk:'M21 11.5c0 5-4.2 8.5-9 8.5a10 10 0 0 1-4-.8L3 21l1.2-4.6A8.2 8.2 0 0 1 3 12c0-5 4-9 9-9s9 3.6 9 8.5ZM8 12h.1m3.9 0h.1m3.9 0h.1',
  share:'M14 3l8 8-8 8v-4c-5.4 0-8.6 1.2-12 5 .4-7.4 4.4-12 12-12z',
  pause:'M9 6v12M15 6v12',play:'M6 3.5l14 8.5L6 20.5Z',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
  close:'M5 5l14 14M5 19L19 5',send:'M12 20V4m-7 7 7-7 7 7',back:'M19 12H4m7-7-7 7 7 7',
  globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20Z',
  coin:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM9 16V8l6 8V8',
  check:'M4 12l5 5L20 6',info:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM12 11v5M12 8v.1'
 }
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','heart'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='pause'?3:1.85)+'"><path d="'+paths[k]+'"/></svg>'
 const btn=(k,txt,c='',label=txt)=>'<button type="button" class="'+c+'" data-act="'+k+'" aria-label="'+label+'">'+txt+'</button>'
 const logo='<div class="nf-brand"><svg viewBox="0 0 54 48" aria-hidden="true"><g transform="rotate(-11 25 25)" stroke="#4c3429" stroke-width="2.7" stroke-linejoin="round"><path fill="#e99938" d="M14 12Q6 13 4 29L3 36Q3 46 12 42L19 36H32L38 42Q47 46 47 35L45 26Q43 13 36 12Z"/><path fill="#ffcc5a" d="M15 9Q7 10 5 23L3 32Q2 42 12 38L18 32H32L39 39Q49 42 47 31L44 20Q42 9 35 9Z"/><path d="M11 21h10m-5-5v10" stroke-width="3.6" stroke-linecap="round"/><circle cx="31" cy="23" r="2.8" fill="#fff5d4" stroke-width="2"/><circle cx="37" cy="18" r="3.1" fill="#ff7f5c" stroke-width="2"/></g><path d="M43 1Q44 7 50 8Q44 9 43 15Q42 9 36 8Q42 7 43 1" fill="#fff8d9" stroke="#4c3429" stroke-width="1.7"/></svg>NanoFun</div>'
 const root=document.createElement('div'),sheet=document.createElement('dialog')
 root.id='nf';sheet.id='nf-sheet';root.translate=sheet.translate=false
 sheet.setAttribute('aria-labelledby','nf-heading')
 document.body.prepend(root);document.body.append(sheet)
 const back=document.createElement('button');back.id='nf-back';back.translate=false;document.body.append(back)
 const get=(key,values)=>{try{const read=JSON.parse(localStorage.getItem('nf.'+key));return new Set(values.filter(v=>read?.includes(v)))}catch{return new Set()}}
 let fav=get('saved',games.map(g=>g.id)),pref=get('prefs',Object.keys(tags)),mode='discover',list=[],pos=0,paused=false,busy=false,drag,clickTime,noticeTimer,staged;
 const commentsUrl='https://script.google.com/macros/s/AKfycbxybYp3pQT1LmhijP5Q_U8wVm4CVLaau1kA1Niwum-VjXGTaNCDX0aFWqalndsr-zp-gw/exec'
 let commentToken
 function anonymousToken(){
  if(!commentToken){
   try{commentToken=localStorage.getItem('nf.commentKey')}catch{}
   if(!/^[a-f0-9]{32}$/.test(commentToken)){
    commentToken=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('')
    try{localStorage.setItem('nf.commentKey',commentToken)}catch{}
   }
  }
  return commentToken
 }
 const drafts={},motion=matchMedia('(prefers-reduced-motion: reduce)');
 let requested=new URLSearchParams(location.search).get('lang')
 if(['zh-CN','en','ja','zh-Hant'].includes(requested))window.NanoI18n?.set(requested,false)
 let zh=window.NanoI18n?.lang==='zh-CN'
 const names={"御剑凌云":["御剣飛行","御劍凌雲"],"乘风穿过镜湖上的 24 道金环。":["鏡湖の上を飛び、24の金の輪をくぐろう。","乘風穿過鏡湖上的 24 道金環。"],"海岸漂移":["海岸ドリフト","海岸漂移"],"沿着落日海岸漂移，抓住出弯的加速时机。":["夕暮れの海岸をドリフトして、カーブの出口で加速しよう。","沿著落日海岸漂移，抓住出彎的加速時機。"],"滑动合并相同数字，给下一步留点空间。":["同じ数字をスライドして合体。次の一手のために空きを残そう。","滑動合併相同數字，給下一步留點空間。"],"盐港潜袭":["ソルトライン","鹽港潛襲"],"用手里剑切断三处信号，赶到码头撤离。":["手裏剣で3つの中継局を破壊し、船で脱出しよう。","用手裡劍切斷三處信號，趕到碼頭撤離。"],"双人排球":["対戦バレー","雙人排球"],"一个人练扣杀，或找朋友来场双人对战。":["一人でスパイクの練習、二人で対戦。","一個人練扣殺，或找朋友來場雙人對戰。"],"贪吃蛇":["スネーク","貪吃蛇"],"吃掉果实，别让尾巴堵住回头路。":["自分のしっぽを避けて果物を集めよう。","吃掉果實，別讓尾巴堵住回頭路。"],"飞行":["飛行","飛行"],"竞速":["レース","競速"],"动作":["アクション","動作"],"街机":["アーケード","街機"],"益智":["パズル","益智"],"休闲":["カジュアル","休閒"],"双人":["2人用","雙人"],"浏览器未允许保存":["ブラウザが保存を許可していません","瀏覽器未允許保存"],"Auto · 自动":["自動","Auto · 自動"],"跟随系统":["自動","跟隨系統"],"推荐":["おすすめ","推薦"],"我的收藏":["お気に入り","我的收藏"],"滑动偏好":["好みの設定","滑動偏好"],"所有游戏":["全ゲーム","所有遊戲"],"我的能量":["コイン","我的能量"],"试玩 · 不扣币":["お試し・無料","試玩 · 不扣幣"],"能量":["コイン","能量"],"帮助":["ヘルプ","幫助"],"隐私":["プライバシー","隱私"],"上一款":["前へ","上一款"],"下一款":["次へ","下一款"],"游戏库":["ゲーム一覧","遊戲庫"],"收藏":["保存","收藏"],"更多":["その他","更多"],"回到推荐":["おすすめへ","回到推薦"],"试玩":["お試し","試玩"],"立即玩":["プレイ","立即玩"],"留言":["コメント","留言"],"分享":["共有","分享"],"还没有收藏":["お気に入りはまだありません","還沒有收藏"],"点爱心，把喜欢的游戏留在这里。":["ハートを押すとここに保存できます。","點愛心，把喜歡的遊戲留在這裡。"],"去找游戏":["ゲームを探す","去找遊戲"],"暂停预览":["プレビュー停止","暫停預覽"],"上滑换游戏":["上にスワイプで次へ","上滑換遊戲"],"已收藏":["保存済み","已收藏"],"取消收藏":["保存を解除","取消收藏"],"继续预览":["プレビュー再生","繼續預覽"],"实机预览":["プレイ映像","實機預覽"],"关闭":["閉じる","關閉"],"可多选。匹配标签越多，越靠前。清空后恢复默认顺序。":["複数選択できます。好みに近い順に並びます。リセットで元に戻ります。","可多選。匹配標籤越多，越靠前。清空後恢復預設順序。"],"清空":["リセット","清空"],"应用偏好":["設定を適用","應用偏好"],"已优先推荐所选类型":["選んだ種類を優先しました","已優先推薦所選類型"],"已恢复全部推荐":["元の表示に戻しました","已恢復全部推薦"],"经典游戏厅":["ゲーム一覧","經典遊戲廳"],"留言公开可见，请勿填写个人信息。":["コメントは公開されます。個人情報は入力しないでください。","留言公開可見，請勿填寫個人資訊。"],"说说你的玩法…":["遊び方をシェア…","說說你的玩法…"],"发送":["送信","發送"],"还没有留言，来分享第一条心得吧。":["最初のコメントを書きませんか。","還沒有留言，來分享第一條心得吧。"],"我":["自分","我"],"玩家":["プレイヤー","玩家"],"删除":["削除","刪除"],"举报":["報告","舉報"],"删除这条留言？":["コメントを削除しますか？","刪除這條留言？"],"举报并隐藏这条留言？":["報告して非表示にしますか？","舉報並隱藏這條留言？"],"查看更多":["もっと見る","查看更多"],"发得太快，请稍后再试。":["少し待ってからお試しください。","發得太快，請稍後再試。"],"留言服务暂时不可用。":["コメントは現在利用できません。","留言服務暫時不可用。"],"刷新":["更新","刷新"],"已复制本机试玩链接":["プレビューリンクをコピーしました","已複製本機試玩連結"],"链接已复制":["リンクをコピーしました","連結已複製"],"复制链接":["リンクをコピー","複製連結"],"本机试玩不消耗正式账户的能量":["お試しではコインを消費しません","本機試玩不消耗正式賬戶的能量"]}
 const t=(a,b)=>zh?a:(window.NanoI18n?.lang==='ja'?names[a]?.[0]:window.NanoI18n?.lang==='zh-Hant'?names[a]?.[1]:null)||b,name=g=>t(g.zh,g.en),tag=k=>t(...tags[k]),current=()=>list[pos],pad=i=>String(i).padStart(2,'0')
 const note=text=>{const n=$('nf-note');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,2000)}
 function save(k,v){try{localStorage.setItem('nf.'+k,JSON.stringify([...v]))}catch{note(t('浏览器未允许保存','Storage unavailable'))}}
 const chips=(set,keys=Object.keys(tags))=>keys.map(k=>'<button type="button" data-tag="'+k+'" aria-pressed="'+set.has(k)+'"><span>#</span> '+tag(k)+'</button>').join('')
 const nav=(key,ic,title)=>btn(key,icon(ic)+'<span>'+title+'</span>','nf-menu',title.replace(/<[^>]*>/g,'').trim())
 const controls=()=>'<label class="nf-language">'+icon('globe')+'<select aria-label="Language">'+$('language-select').innerHTML.replace('Auto · 自动',t('跟随系统','Automatic'))+'</select></label>'
 function layout(){
  const forYou=t('推荐','For You'),saved=t('我的收藏','Favorites'),prefs=t('滑动偏好','Preferences'),all=t('所有游戏','All games')
  const wallet=btn('wallet','<i class="cream-coin">N</i><b id="cream-count"></b><span>+</span>','cream-wallet',t('我的能量','Wallet'))
  root.innerHTML='<div class="cream-head">'+logo+wallet+btn('prefs',icon('tune'),'cream-settings',prefs)+'</div><div class="nf-side">'+logo+nav('discover','discover',forYou)+nav('saved','heart',saved)+nav('library','grid',all)+
   '<div class="nf-rule"></div>'+btn('prefs',prefs+icon('tune'),'nf-pref',prefs)+'<div class="nf-chips" id="nf-tags"></div>'+
   '<div class="nf-foot">'+controls()+nav('wallet','coin',sandbox?t('试玩 · 不扣币','Free preview'):t('能量','Coins')+' <b id="nf-coins"></b>')+'<div class="nf-links"><a href="/help.html">'+t('帮助','Help')+'</a> · <a href="/privacy.html">'+t('隐私','Privacy')+'</a></div></div></div>'+
   '<div class="nf-center"><div id="nf-stage"><div id="nf-reel"></div>'+
   '<div id="nf-tools"></div><div id="nf-note" role="status" hidden></div></div>'+
   '<div class="nf-scroll">'+btn('up',icon('up'),'nf-disc',t('上一款','Previous game'))+'<div id="nf-number"></div>'+btn('down',icon('down'),'nf-disc',t('下一款','Next game'))+'</div></div>'
  root.insertAdjacentHTML('beforeend','<div class="cream-dock">'+nav('discover','discover',forYou)+nav('library','pad',t('游戏库','Games'))+nav('saved','heart',t('收藏','Saved'))+nav('more','more',t('更多','More'))+'</div>')
  back.innerHTML=icon('back')+t('回到推荐','Back to feed')
  syncMenu()
 }
 function syncBalance(){
  const n=$('header-balance').textContent
  if($('nf-coins'))$('nf-coins').textContent=n
  if($('cream-count'))$('cream-count').textContent=sandbox?t('试玩','Demo'):n
 }
 function syncMenu(){
  $('nf-tags').innerHTML=chips(pref)
  root.querySelectorAll('[data-act="discover"],[data-act="saved"]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act===mode))
  root.querySelector('.nf-side [data-act="saved"]').dataset.count=fav.size||''
  document.querySelectorAll('.nf-language select').forEach(s=>s.value=['zh-CN','en','ja','zh-Hant'].includes(requested)?requested:$('language-select').value)
  syncBalance()
 }
 function build(id){
  const score=g=>g.tags.filter(k=>pref.has(k)).length;
  list=mode==='saved'?games.filter(g=>fav.has(g.id)):games.slice().sort((a,b)=>score(b)-score(a))
  pos=Math.max(0,list.findIndex(g=>g.id===id));paused=motion.matches;paint()
 }
 function face(g){
  const card=document.createElement('div');card.className='nf-card'+(g.square?' nf-square':'');card.dataset.id=g.id
  card.style.setProperty('--poster','url("'+g.poster+'")')
  card.innerHTML='<div class="cream-scene"><img alt="" draggable="false" src="'+g.poster+'"><div class="nf-shade"></div></div><div class="nf-copy">'+
   '<div class="nf-labels">'+g.tags.map(k=>'<button data-tag="'+k+'" aria-pressed="'+pref.has(k)+'">'+tag(k)+'</button>').join('')+'</div>'+
   '<div class="nf-title">'+name(g)+'</div><div class="nf-blurb">'+t(g.z,g.e)+'</div>'+
   '<div class="cream-actions">'+btn('play',icon('play')+t('立即玩','Play now'),'nf-play',t('立即玩','Play now'))+
   action('talk','talk',t('留言','Comments'))+action('share','share',t('分享','Share'))+'</div></div>'
  return card
 }
 function action(k,i,title){return btn(k,'<span class="nf-disc">'+icon(i)+'</span><span>'+title+'</span>','nf-action',title)}
 function paint(){
  drag=null;busy=false;clearTimeout(clickTime);clickTime=null;syncMenu()
  const g=current(),reel=$('nf-reel'),tools=$('nf-tools')
  root.classList.toggle('nf-single',list.length<2)
  $('nf-number').innerHTML=pad(pos+1)+'<i></i>'+pad(list.length)
  reel.replaceChildren();tools.replaceChildren()
  if(!g){
   reel.innerHTML='<div class="nf-empty">'+icon('heart')+'<strong>'+t('还没有收藏','No favorites yet')+'</strong>'+t('点爱心，把喜欢的游戏留在这里。','Tap a heart to save a game here.')+btn('discover',t('去找游戏','Explore games'),'nf-play')+'</div>';return
  }
  const card=face(g);reel.append(card)
  const video=g.id!=='volleyball'
  tools.innerHTML='<div class="cream-overlay">'+(video?btn('pause','','nf-badge',t('暂停预览','Pause preview')):'')+
   '<span class="cream-index">'+pad(pos+1)+' / '+pad(list.length)+'</span>'+
   (list.length>1?btn('down',icon('up')+t('上滑换游戏','Swipe up for more'),'nf-more',t('下一款','Next game')):'')+
   action('like','heart',t('收藏','Save'))+'</div>'
  syncLike()
  if(video){
   const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.poster=g.poster;v.preload='metadata'
   const progress=document.createElement('div');progress.className='nf-progress';card.querySelector('.cream-scene').append(progress)
   v.ontimeupdate=()=>progress.style.transform='scaleX('+(v.currentTime/v.duration||0)+')'
   v.onerror=()=>{if(v.isConnected){v.remove();tools.querySelector('.nf-badge')?.remove()}}
   v.src='/assets/swipe/'+g.id+'.mp4';card.querySelector('.cream-scene').prepend(v);manage()
  }
 }
 function syncLike(){
  const b=root.querySelector('[data-act="like"]');if(!b)return
  const on=fav.has(current().id);b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?t('已收藏','Saved'):t('收藏','Save')
  b.setAttribute('aria-label',on?t('取消收藏','Remove favorite'):t('收藏','Save'))
 }
 function like(onlyAdd=false){
  const id=current().id,on=fav.has(id)
  if(!on)fav.add(id);else if(!onlyAdd)fav.delete(id)
  save('saved',fav);syncLike();syncMenu()
  if(mode==='saved'&&!fav.has(id)){build(list[pos+1]?.id||list[pos-1]?.id);return}
  if(fav.has(id)){
   const pop=document.createElement('div');pop.className='nf-pop';pop.innerHTML=icon('heart');$('nf-stage').append(pop);setTimeout(()=>pop.remove(),620)
  }
 }
 const blocked=()=>root.hidden||document.hidden||!!document.querySelector('dialog[open]')
 function manage(){
  const v=root.querySelector('video');if(!v)return
  const badge=root.querySelector('.nf-badge')
  const show=()=>{if(badge)badge.innerHTML=icon(paused?'play':'pause')+(paused?t('继续预览','Resume'):t('实机预览','Gameplay'))}
  show();if(badge)badge.setAttribute('aria-label',paused?t('继续预览','Resume'):t('暂停预览','Pause preview'))
  if(blocked()||paused)v.pause()
  else v.play().catch(e=>{if(e.name==='NotAllowedError'&&v.isConnected){paused=true;show()}})
 }
 const index=dir=>(pos+dir+list.length)%list.length
 function move(y){
  const reel=$('nf-reel'),h=reel.clientHeight,d=y<0?1:-1,a=reel.firstChild
  if(reel.lastChild===a||reel.lastChild.dataset.dir!=d){
   if(reel.lastChild!==a)reel.lastChild.remove()
   const other=face(list[index(d)]);other.dataset.dir=d;reel.append(other)
  }
  a.style.transform='translateY('+y+'px)';reel.lastChild.style.transform='translateY('+(y+d*h)+'px)'
 }
 function step(d){
  if(blocked()||busy||list.length<2)return
  clearTimeout(clickTime);drag=null;busy=true
  const reel=$('nf-reel');if(reel.childElementCount===1)move(-d*.01)
  const h=reel.clientHeight
  for(const card of reel.children)card.style.transition='transform 300ms cubic-bezier(.22,.8,.25,1)'
  if(!motion.matches){void reel.offsetHeight;move(-d*h)}
  setTimeout(()=>{if(!busy||!reel.isConnected)return;pos=index(d);paused=motion.matches;paint()},motion.matches?0:305)
 }
 // Let native buttons dispatch their own click. Capture a drag only after intent is clear.
 let suppressClick=false
 const clearDrag=()=>{
  drag=null
  const reel=$('nf-reel')
  if(reel.children.length>1){reel.lastChild.remove();reel.firstChild.style.transform=''}
 }
 root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){if(drag){suppressClick=true;clearDrag()}return}
  suppressClick=false
  if(busy||blocked()||e.button||!e.target.closest('#nf-stage')||!current())return
  drag={button:e.target.closest('button'),x:e.clientX,y:e.clientY,at:performance.now(),id:e.pointerId}
 })
 root.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dy=e.clientY-drag.y,dx=e.clientX-drag.x
  if(Math.hypot(dx,dy)>11)drag.traveled=true
  if(!drag.traveled||list.length<2||(!drag.moved&&Math.abs(dx)>Math.abs(dy)))return
  if(!drag.moved){
   drag.moved=true
   try{$('nf-stage').setPointerCapture(e.pointerId)}catch{}
  }
  move(dy*.88)
 })
 root.addEventListener('pointercancel',()=>{suppressClick=true;clearDrag()})
 root.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {x,y,at,button,traveled,moved}=drag,dy=e.clientY-y,dx=e.clientX-x,dt=performance.now()-at
  drag=null
  suppressClick=traveled||Math.hypot(dx,dy)>11||dt>650
  if(list.length>1&&(Math.abs(dy)>64||Math.abs(dy)>25&&dt<270)&&Math.abs(dy)>Math.abs(dx))return step(dy<0?1:-1)
  if(moved)clearDrag()
  if(button||suppressClick)return
  if(clickTime){clearTimeout(clickTime);clickTime=null;like(true)}
  else clickTime=setTimeout(()=>{clickTime=null;paused=!paused;manage()},255)
 })
 root.addEventListener('click',e=>{
  if(suppressClick&&e.detail>0&&e.target.closest('#nf-stage')){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 let wheelAt=0,sum=0
 root.addEventListener('wheel',e=>{
  if(blocked()||e.ctrlKey||!e.target.closest('.nf-center')||Math.abs(e.deltaY)<Math.abs(e.deltaX))return
  e.preventDefault();const now=performance.now()
  if(now-wheelAt>170)sum=0;wheelAt=now
  if(busy||sum===null)return
  sum+=e.deltaY*(e.deltaMode?24:1);if(Math.abs(sum)>=35){step(Math.sign(sum));sum=null}
 },{passive:false})
 document.addEventListener('keydown',e=>{
  if(blocked()||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input,textarea'))return
  if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)){e.preventDefault();step(e.key.endsWith('Up')?-1:1)}
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();paused=!paused;manage()}
 })

 // iOS can pan the visual viewport without resizing the layout viewport.
 function fitCommentSheet(){
  const v=window.visualViewport
  if(!v||!sheet.open||sheet.dataset.view!=='talk'||v.scale>1.05){
   sheet.style.removeProperty('--keyboard')
   sheet.style.removeProperty('--visible')
   return
  }
  sheet.style.setProperty('--keyboard',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')
  sheet.style.setProperty('--visible',v.height+'px')
 }
 window.visualViewport?.addEventListener('resize',fitCommentSheet)
 window.visualViewport?.addEventListener('scroll',fitCommentSheet)
 sheet.addEventListener('close',fitCommentSheet)
 function panel(key,title,body){
  sheet.dataset.view=key
  sheet.innerHTML='<div class="nf-top"><strong id="nf-heading">'+title+'</strong>'+btn('close',icon('close'),'nf-disc',t('关闭','Close'))+'</div>'+body
  if(!sheet.open)sheet.showModal()
  fitCommentSheet()
 }
 function preferences(){
  staged=new Set(pref)
  panel('prefs',t('滑动偏好','Preferences'),'<div class="nf-panel"><p>'+t('可多选。匹配标签越多，越靠前。清空后恢复默认顺序。','Select any tags. More matches come first. Clear to return to the original order.')+'</p><div class="nf-chips">'+chips(staged)+'</div><div class="nf-row">'+btn('clear',t('清空','Clear'))+btn('apply',t('应用偏好','Apply'),'nf-play')+'</div></div>')
 }
 function apply(){
  pref=staged;save('prefs',pref);mode='discover';build()
  if(sheet.open)sheet.close()
  note(pref.size?t('已优先推荐所选类型','Matching games first'):t('已恢复全部推荐','Default order restored'))
 }
 function library(){
  panel('library',t('所有游戏','All games'),'<div class="nf-panel">'+games.map(g=>btn('go-'+g.id,'<img src="'+g.poster+'" alt=""><div><strong>'+name(g)+'</strong><small>'+g.tags.map(tag).join(' · ')+'</small></div>'+icon('play'),'nf-game',name(g))).join('')+
   '</div>')
 }
 function more(){
  panel('more',t('更多','More'),'<div class="nf-panel">'+controls()+nav('prefs','tune',t('滑动偏好','Preferences'))+nav('wallet','coin',sandbox?t('试玩 · 不扣币','Free preview'):t('我的能量','Wallet'))+nav('classic','grid',t('经典游戏厅','Classic arcade'))+'<div class="nf-links"><a href="/help.html">'+t('帮助','Help')+'</a> · <a href="/privacy.html">'+t('隐私','Privacy')+'</a></div></div>')
  syncMenu()
 }
 function talk(){
  const id=current().id
  panel('talk',t('留言','Comments')+' <span id="nf-total"></span>','<div class="nf-sub">'+name(current())+'<small>'+t('留言公开可见，请勿填写个人信息。','Comments are public. Keep personal details private.')+' <a href="/privacy.html#comments" target="_blank" rel="noopener noreferrer">'+t('隐私','Privacy')+'</a></small></div><div id="nf-messages"></div><div id="nf-error" role="status"></div><form id="nf-post"><textarea maxlength="240" rows="1" placeholder="'+t('说说你的玩法…','Share a tip…')+'" aria-label="'+t('留言','Comment')+'"></textarea><button type="submit" aria-label="'+t('发送','Send')+'">'+icon('send')+'</button></form>')
  const input=sheet.querySelector('textarea'),form=$('nf-post')
  input.value=drafts[id]||''
  input.oninput=()=>drafts[id]=input.value
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.shiftKey){e.preventDefault();form.requestSubmit()}}
  form.onsubmit=e=>{e.preventDefault();if(input.value.trim())messages({action:'post',text:input.value.trim()})}
  messages()
 }
 async function messages(data,before){
  const box=$('nf-messages'),g=current(),error=$('nf-error'),form=$('nf-post'),input=form.firstChild
  if(box.dataset.loading)return
  box.dataset.loading='1';error.textContent='';form.lastChild.disabled=true
  if(data?.action==='post')input.readOnly=true
  try{
   const local='/api/messages?game='+g.id+(before?'&before='+before:'')
   const options=sandbox?(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{}):{
    method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=utf-8'},
    body:JSON.stringify({game:g.id,token:anonymousToken(),before,action:'list',...data})
   }
   const res=await fetch(sandbox?local:commentsUrl,{cache:'no-store',signal:AbortSignal.timeout(20000),...options})
   if(!res.ok)throw Error(res.status)
   const page=await res.json()
   if(page.error||!Array.isArray(page.items))throw Error(page.error==='rate'?'429':'unavailable')
   if(data?.action==='post'){if(drafts[g.id]?.trim()===data.text)drafts[g.id]='';input.value=''}
   if(!box.isConnected)return
   $('nf-total').textContent=page.total
   if(!before){box.replaceChildren();box.scrollTop=0}
   else box.querySelector('[data-more]')?.remove()
   if(!page.total)box.innerHTML='<div class="nf-empty">'+icon('talk')+t('还没有留言，来分享第一条心得吧。','Be the first to share a tip.')+'</div>'
   for(const item of page.items){
    const el=document.createElement('div');el.className='nf-msg'
    const date=new Date(item.created).toLocaleString(zh?'zh-CN':'en',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})
    el.innerHTML='<div><b>'+(item.mine?t('我','You'):t('玩家','Player'))+'</b><small>'+date+'</small><button type="button">'+(item.mine?t('删除','Delete'):t('举报','Report'))+'</button></div><div dir="auto"></div>'
    el.lastChild.textContent=item.body
    el.querySelector('button').onclick=()=>{
     if(confirm(item.mine?t('删除这条留言？','Delete this comment?'):t('举报并隐藏这条留言？','Report and hide this comment?')))messages({action:item.mine?'delete':'report',id:item.id})
    }
    box.append(el)
   }
   if(page.more){
    const b=document.createElement('button');b.dataset.more='';b.textContent=t('查看更多','Load more');b.onclick=()=>messages(null,page.items.at(-1).id);box.append(b)
   }
  }catch(e){
   error.textContent=e.message==='429'?t('发得太快，请稍后再试。','Please wait a moment.'):t('留言服务暂时不可用。','Comments are unavailable.')
   error.insertAdjacentHTML('beforeend',btn('retry',t('刷新','Refresh')))
  }finally{delete box.dataset.loading;form.lastChild.disabled=false;input.readOnly=false}
 }
 async function share(){
  const url=new URL(location.pathname,location.origin);url.searchParams.set('game',current().id);url.searchParams.set('lang',window.NanoI18n.lang)
  try{
   if(navigator.share&&!sandbox)await navigator.share({title:name(current()),url:url.href})
   else{await navigator.clipboard.writeText(url.href);note(sandbox?t('已复制本机试玩链接','Local preview link copied'):t('链接已复制','Link copied'))}
  }catch(e){if(e.name!=='AbortError')prompt(t('复制链接','Copy link'),url.href)}
 }
 function handle(e){
  const b=e.target.closest('button');if(!b||busy)return
  if(b.dataset.tag){
   const editing=sheet.open
   if(!editing)staged=new Set(pref)
   const k=b.dataset.tag;if(staged.has(k))staged.delete(k);else staged.add(k)
   if(editing)b.setAttribute('aria-pressed',staged.has(k));else apply()
   return
  }
  const act=b.dataset.act
  switch(act){
   case 'discover':case 'saved':mode=act;build();break
   case 'up':case 'down':step(act==='down'?1:-1);break
   case 'like':like();break
   case 'pause':paused=!paused;manage();break
   case 'share':share();break
   case 'play':if(blocked())return;clearTimeout(clickTime);clickTime=null;$('play-'+(current().id==='volleyball'?'button':current().id)).click();break
   case 'prefs':preferences();break
   case 'clear':staged.clear();sheet.querySelector('.nf-chips').innerHTML=chips(staged);break
   case 'apply':apply();break
   case 'more':more();break
   case 'library':library();break
   case 'talk':talk();break
   case 'retry':messages();break
   case 'close':sheet.close();break
   case 'classic':sheet.close();location.hash='games';break
   case 'wallet':if(sheet.open)sheet.close();if(sandbox)note(t('本机试玩不消耗正式账户的能量','Local play uses no real coins'));else $('wallet-button').click();break
   default:if(act?.startsWith('go-')){sheet.close();mode='discover';build(act.slice(3))}
  }
 }
 for(const el of [root,sheet]){
  el.addEventListener('click',handle)
  el.addEventListener('change',e=>{if(e.target.matches('select')){window.NanoI18n.set(e.target.value);language()}})
 }
 function language(){
  const selected=$('language-select').value
  const pagePaths={"en":"/en/","ja":"/ja/","zh-Hant":"/zh-hant/","zh-CN":"/"}
  const path=pagePaths[selected]||'/'
  if(!sandbox&&location.pathname!==path){
   const url=new URL(location.href)
   url.pathname=path
   url.searchParams.delete('lang')
   if(current()?.id)url.searchParams.set('game',current().id)
   if(selected==='zh-CN')url.searchParams.set('lang',selected)
   location.assign(url.href)
   return
  }
  if(requested){
   const url=new URL(location.href);url.searchParams.delete('lang')
   history.replaceState(history.state,'',url);requested=null
  }
  zh=window.NanoI18n.lang==='zh-CN'
  const id=current()?.id;layout();build(id)
  if(sheet.open&&sheet.dataset.view==='more')more()
 }
 $('language-select').addEventListener('change',language)
 sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}})
 new MutationObserver(syncBalance).observe($('header-balance'),{childList:true,characterData:true,subtree:true})
 const watch=new MutationObserver(manage);document.querySelectorAll('dialog').forEach(d=>watch.observe(d,{attributes:true,attributeFilter:['open']}))
 document.addEventListener('visibilitychange',manage)
 function route(){
  const classic=['#games','#pricing','#signal-breaker'].includes(location.hash)
  document.body.classList.toggle('nf-active',!classic);root.hidden=classic;back.hidden=!classic;manage()
  if(classic)requestAnimationFrame(()=>$(location.hash.slice(1))?.scrollIntoView())
 }
 back.onclick=()=>{history.replaceState(null,'',location.pathname+location.search);route()}
 window.addEventListener('hashchange',route)
 layout();build(location.hash==='#swordflight'?'swordflight':new URLSearchParams(location.search).get('game'));route()
})();
