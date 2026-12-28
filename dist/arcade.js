'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const endpoint='https://script.google.com/macros/s/AKfycbwoez3VLfp9FNF4AtlrY66bMPH99_YigtJegkjKnkok2mp7AvxHXRNBP11ry8_3jsDbJw/exec';
  const client=window.NanoFunWalletClient.createWalletClient({endpoint});
  let wallet=null,selectedGame='volleyball',toastTimer,loading=true,loginEmail='';
  const games = {swordflight:{name:'御剑凌云',path:'swordflight/?v=ember1',hint:'方向键或 WASD 控制飞行 · Shift 加速 · 空格漂移 · Q/E 急转'},'signal-breaker':{name:'Saltline: Shuriken',path:'signal-breaker/?v=saltline1',hint:'WASD / Click throw / RMB aim / R restock / Space jump / C crouch / Hold E at seals',paid:'One coin covers all three relays and extraction. Pause and resume are free.'},'drift-coast':{name:'Drift Coast',path:'drift-coast/?v=race1',hint:'Arrows / WASD drive - Shift drift - Space nitro - Mobile auto throttle',paid:'One race includes your selected laps. Pause and resume are free.'},volleyball:{name:'皮卡丘打排球',path:'pikachu-volleyball/?v=wallet1',hint:'确认开局后扣 1 币 / 场 · 左侧 WASD＋R · 右侧方向键＋Enter',paid:'本场可玩到 15 分。'},'2048':{name:'2048',path:'2048/?v=wallet1',hint:'滑动棋盘或使用方向键 / WASD · 开始和重开扣 1 币',paid:'达到 2048 后可免费继续挑战。'},snake:{name:'贪吃蛇',path:'snake/?v=swipe2',hint:'滑动棋盘或使用方向键 / WASD · 开始和重开扣 1 币',paid:'吃果子得分，撞墙或撞到自己结束。'}};
  const errors={mail_sender_not_ready:'邮件登录正在维护。已有钱包仍可继续游戏，请稍后重试。',login_required:'请用邮箱登录，恢复你的账户。',invalid_code:'验证码不正确，请重新输入。',code_expired:'验证码已过期，请重新发送。',try_later:'请求较多，请稍后再试。',insufficient_coins:'能量已用完，登录后领取每日能量。',verified_email_required:'请先验证邮箱。',previous_game_round_pending:'上次开局仍待确认，请先返回上一款游戏重试。',previous_account_round_pending:'上一账户有待确认的开局，请先恢复该账户。',checkout_not_ready:'请先登录邮箱，或稍后重试付款入口。',stripe_not_configured:'付款服务暂不可用，请稍后再试。',stripe_unavailable:'订单核验暂不可用，请稍后点击恢复购买。',order_owner_mismatch:'请登录付款时使用的同一邮箱。仍未到账时，请联系客服并提供订单号。',payment_not_verified:'付款尚未核验成功，请稍后点击恢复购买。不要重复付款。',multiple_subscriptions_need_review:'此账户已有订阅，请联系客服管理续费，避免重复订阅。',billing_coverage_incomplete:'订单仍在核对，请稍后恢复购买或联系客服。'};
  const message=e=>errors[e.message]||'连接暂时失败。请重试；开局请求会核对原编号，不会重复扣币。';
  function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4000);}
  function render(){
    const total=wallet?.coins;
    ['header-balance','cabinet-coins','wallet-balance'].forEach(id=>$(id).textContent=Number.isSafeInteger(total)?total:'—');
    const email=wallet?.kind==='email';
    const mailPending=wallet?.mail_ready===false;
    $('email-send').disabled=loading||mailPending;
    $('email-form').hidden=email;$('account-panel').hidden=!wallet;$('code-form').hidden=email||!loginEmail;
    $('switch-account').hidden=!email;
    $('account-label').textContent=email?wallet.email_label||'':wallet?(window.NanoI18n?.lang==='zh-CN'?'游客钱包':'Guest wallet'):'连接钱包中…';
    $('guest-status').textContent=loading?'正在连接你的钱包…':email?'账户余额已同步，换设备登录也能恢复。':wallet?'游客体验：首次 5 枚能量，开局扣 1 枚；登录后恢复账户并领取每日能量。':'填写邮箱，恢复你的账户余额。';
    if(!loading&&mailPending)$('guest-status').textContent='邮箱登录与购买正在维护，已有钱包可继续游戏。';
    $('daily-button').hidden=!email;$('daily-button').disabled=!wallet?.daily_available;
    $('daily-button').textContent=wallet?.daily_available?'领取今日 10 枚能量':'今日已领取 · 明天再来';
    $('wallet-play').hidden=!(wallet?.is_vip||total>0);
    $('coins-buy').disabled=!wallet?.checkout_ready?.coins_999;
    $('coins-buy').textContent=wallet?.checkout_ready?.coins_999?'请我喝杯咖啡 · $0.99':mailPending?'发信配置中 · 暂停购买':'验证邮箱后购买';
    $('restore-orders').hidden=!wallet?.paid_enabled;
    $('payment-test-note').hidden=!email;
    $('payment-test-note').textContent='请在 Stripe 使用当前账户的邮箱付款。到账后会发送购买回执；未返回本站也可点击恢复购买。';
    $('vip-buy').disabled=!wallet?.checkout_ready?.vip_month;
    $('vip-buy').textContent=wallet?.checkout_ready?.vip_month?'订阅全站 VIP · $9.99 / 月':mailPending?'发信配置中 · 暂停购买':wallet?.is_vip?'VIP 已生效':wallet?.has_subscription?'已有订阅 · 联系客服管理':'验证邮箱后订阅';
    const badge=$('supporter-medal');
    badge.hidden=!wallet?.supporter;
    $('medal-number').textContent=wallet?.supporter?'#'+String(wallet.supporter.number).padStart(4,'0'):'';
    $('vip-manage').hidden=!wallet?.has_subscription;
    $('reward-button').disabled=true;
    $('reward-status').textContent='广告仍在审核，暂不播放或发放广告奖励。';
    $('coin-adjustment').hidden=!wallet?.coin_adjustment_pending;
    $('coin-adjustment').textContent=wallet?.coin_adjustment_pending?'退款调整：后续能量入账将抵扣 '+wallet.coin_adjustment_pending+' 枚。这不是现金欠款。':'';
    $('membership-status').textContent=wallet?.is_vip?'VIP 有效至 '+new Date(wallet.vip_expires_at).toLocaleString(undefined,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):email?'已验证邮箱 · 账户余额由服务器记录':'游客钱包 · 验证邮箱后可跨设备恢复';
  }
  function accept(value){
    wallet=value;render();
    if(selectedGame==='swordflight'){
      const game=$('game-frame-host').firstChild?.contentWindow;
      if(game)game.dispatchEvent(new game.Event('nanofun-wallet-change'));
    }
  }
  function openWallet(text=''){
    window.NanoTouch?.pause();$('game-frame-host').firstChild?.contentWindow?.postMessage('nanofun:pause',location.origin);
    render();$('wallet-message').textContent=text;if(!$('wallet-dialog').open)$('wallet-dialog').showModal();
  }
  const gate=window.NanoFunRoundGate.createRoundGate({client,storage:localStorage,onUpdate:accept});
  const ready=(async()=>{
    try{
      if(localStorage.getItem('nanofun.wallet.auth.v1')){
        try{accept(await client.refresh());return;}catch(e){if(e.message!=='login_required')throw e;client.logout();}
      }
      accept(await client.guest());
    }catch(e){$('wallet-message').textContent=message(e);toast(message(e));}
    finally{loading=false;render();}
  })();
  $('email-form').addEventListener('submit',async e=>{
    e.preventDefault();const button=e.submitter;button.disabled=true;
    try{if(!$('email').checkValidity())return;const email=$('email').value.trim().toLowerCase();await client.requestLogin(email);loginEmail=email;$('wallet-message').textContent='验证码已发送，10 分钟内有效。';render();$('code').focus();}
    catch(error){$('wallet-message').textContent=message(error);}finally{button.disabled=false;}
  });
  $('code-form').addEventListener('submit',async e=>{
    e.preventDefault();const button=e.submitter;button.disabled=true;
    try{accept(await client.login(loginEmail,$('code').value.trim()));$('code').value='';loginEmail='';render();$('wallet-message').textContent='登录成功，账户余额已恢复。';if(new URL(location.href).searchParams.get('session_id'))await verifyReturn();}
    catch(error){$('wallet-message').textContent=message(error);}finally{button.disabled=false;}
  });
  $('daily-button').addEventListener('click',async()=>{try{$('daily-button').disabled=true;accept((await client.daily()).wallet);$('wallet-message').textContent='今日能量已到账。';}catch(e){$('wallet-message').textContent=message(e);render();}});
  $('switch-account').addEventListener('click',()=>{client.logout();wallet=null;loginEmail='';render();$('wallet-message').textContent='已退出登录，填写邮箱恢复余额。';});
  $('restore-orders').addEventListener('click',async()=>{
    $('restore-orders').disabled=true;try{accept((await client.restoreOrders()).wallet);$('wallet-message').textContent='订单已核对，账户余额与权益已同步。';}catch(e){$('wallet-message').textContent=message(e);}finally{$('restore-orders').disabled=false;}
  });
  $('coins-buy').addEventListener('click',()=>{try{location.assign(client.checkoutUrl('coins_999'));}catch(e){$('wallet-message').textContent=message(e);}});
  $('vip-buy').addEventListener('click',()=>{try{location.assign(client.checkoutUrl('vip_month'));}catch(e){$('wallet-message').textContent=message(e);}});
  document.querySelectorAll('[data-open-wallet]').forEach(button=>button.addEventListener('click',()=>button.dataset.offer?showOffer('#'+button.dataset.offer):openWallet()));
  $('wallet-button').addEventListener('click',()=>openWallet());$('claim-entry').addEventListener('click',()=>openWallet());$('game-wallet').addEventListener('click',()=>openWallet());
  ['how-button','privacy-button'].forEach(id=>$(id).addEventListener('click',()=>$('info-dialog').showModal()));
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  $('wallet-play').addEventListener('click',()=>{$('wallet-dialog').close();if($('cabinet-dialog').open)return;if(document.body.classList.contains('nf-active'))return;$('games').focus({preventScroll:true});$('games').scrollIntoView({block:'start'});});
  let roundStarted=false;
  function openCabinet(gameId){
    if($('cabinet-dialog').open)return;
    roundStarted=false;
    const back=$('cream-back');back.setAttribute?.('aria-label',window.NanoI18n?.lang==='zh-CN'?'返回游戏推荐':'Back to feed');
    selectedGame=games[gameId]?gameId:'volleyball';const game=games[selectedGame];
    const frame=document.createElement('iframe');frame.src='/games/'+game.path+'&ui=cream1&score=1';frame.title=game.name+' — NanoFun';frame.allow='autoplay; fullscreen';
    frame.addEventListener?.('load',()=>{
      const doc=frame.contentDocument;
      if(!doc?.head || selectedGame==='volleyball')return;
      doc.documentElement.dataset.cabinet=selectedGame;
      const style=doc.createElement('link');
      style.rel='stylesheet';style.href='../../game-portrait.css?v=1';
      doc.head.append(style);
    });
    $('game-frame-host').replaceChildren(frame);
    $('cabinet-dialog').dataset.game=selectedGame;$('cabinet-title').textContent=game.name;$('cabinet-hint').textContent=game.hint.replaceAll('模拟币','能量');$('game-status').textContent='点击游戏内开始按钮，确认 1 枚能量后开局。';$('cabinet-dialog').showModal();window.NanoTouch?.enter();render();
  }
  $('play-swordflight').addEventListener('click',()=>openCabinet('swordflight'));
  const openFlight=()=>{
    if(location.hash!=='#swordflight'||$('cabinet-dialog').open||$('wallet-dialog').open)return;
    const lang=new URL(location.href).searchParams.get('lang');
    if(lang==='en'||lang==='zh-CN')window.NanoI18n?.set(lang,false);
    openCabinet('swordflight');
  };
  window.addEventListener('DOMContentLoaded',openFlight);
  window.addEventListener('hashchange',openFlight);
  $('cabinet-dialog').addEventListener('cancel',e=>{
    if(roundStarted||gate.busy){e.preventDefault();leaveCabinet();return;}
    if(selectedGame==='swordflight'){
      e.preventDefault();
      $('game-frame-host').firstChild?.contentWindow?.postMessage('nanofun:pause',location.origin);
    }
  });
  $('play-button').addEventListener('click',()=>openCabinet('volleyball'));$('play-2048').addEventListener('click',()=>openCabinet('2048'));$('play-snake').addEventListener('click',()=>openCabinet('snake'));$('play-drift-coast').addEventListener('click',()=>openCabinet('drift-coast'));$('play-signal-breaker').addEventListener('click',()=>openCabinet('signal-breaker'));
  $('cabinet-dialog').addEventListener('pointerdown',()=>{if(selectedGame==='volleyball')$('game-frame-host').firstChild?.contentWindow?.NanoPikaAudio?.unlock();},{capture:true,passive:true});
  async function leaveCabinet(){
    const frame=$('game-frame-host').firstChild;
    if(gate.busy||window.NanoRoundPrompt?.pending)return;
    if(roundStarted){
      window.NanoTouch?.pause();
      frame?.contentWindow?.postMessage('nanofun:pause',location.origin);
      if(!await window.NanoRoundPrompt?.ask({exit:true}))return;
    }
    if($('game-frame-host').firstChild===frame)$('cabinet-dialog').close();
  }
  // Mobile browsers sometimes swallow click just after a swipe inside the iframe.
  $('cream-back').addEventListener('click',leaveCabinet);
  const exitButton=$('exit-game');
  let exitTouch=null;
  exitButton.addEventListener('pointerdown',e=>{
    exitTouch=e.isPrimary&&e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  });
  exitButton.addEventListener('pointercancel',()=>{exitTouch=null;});
  function checkExit(e){
    if(exitTouch&&(exitTouch.id!==e.pointerId||Math.hypot(exitTouch.x-e.clientX,exitTouch.y-e.clientY)>10))exitTouch=null;
  }
  exitButton.addEventListener('pointermove',checkExit);
  exitButton.addEventListener('pointerup',e=>{
    checkExit(e);
    if(!exitTouch)return;
    exitTouch=null;
    leaveCabinet();
  });
  exitButton.addEventListener('click',e=>{
    if(e?.pointerType!=='touch'&&$('cabinet-dialog').open)return leaveCabinet();
  });
  $('cabinet-dialog').addEventListener('close',()=>{window.NanoTouch?.reset();$('game-frame-host').replaceChildren();});
  window.NanoArcade=Object.freeze({get isVip(){return !!wallet?.is_vip;},async requestMatch(single=true){
    if(!$('cabinet-dialog').open||gate.busy||window.NanoRoundPrompt?.pending)return false;
    if(selectedGame==='volleyball'&&window.NanoOrientation&&!window.NanoOrientation.prepare(single))return false;
    const frame=$('game-frame-host').firstChild,gameId=selectedGame;
    if(loading)$('cabinet-dialog').dataset.wait='wallet';
    await ready;
    delete $('cabinet-dialog').dataset.wait;
    if(!$('cabinet-dialog').open||$('game-frame-host').firstChild!==frame||selectedGame!==gameId)return false;
    if(!wallet){openWallet('请先恢复钱包连接或验证邮箱。');return false;}
    const playerId=wallet.player_id;
    const approved=await window.NanoRoundPrompt?.ask({vip:!!wallet.is_vip});
    if(!approved||!$('cabinet-dialog').open||$('game-frame-host').firstChild!==frame||selectedGame!==gameId||wallet?.player_id!==playerId||gate.busy)return false;
    $('cabinet-dialog').dataset.wait='start';
    $('game-status').textContent='正在确认能量，请稍候…';
    try{
      const allowed=await gate.request({playerId:wallet.player_id,gameId,isCurrent:()=>$('cabinet-dialog').open&&$('game-frame-host').firstChild===frame&&selectedGame===gameId});
      if(allowed){roundStarted=true;$('game-status').textContent=wallet.is_vip?'VIP 畅玩，本局不扣能量。':'已确认 1 枚能量，祝你玩得开心！';return true;}
      return false;
    }catch(e){openWallet(message(e));return false;}finally{delete $('cabinet-dialog').dataset.wait;}
  }});
  window.addEventListener('storage',event=>{if(event.key==='nanofun.wallet.auth.v1')location.reload();});
  async function verifyReturn(){
    const session=new URL(location.href).searchParams.get('session_id');if(!session)return;
    if(!wallet||wallet.kind!=='email'){openWallet('请登录付款时使用的邮箱，以核验订单。');return;}
    try{accept((await client.verifyCheckout(session)).wallet);openWallet('订单已核验，余额与权益已更新。购买回执会发送至付款邮箱。');history.replaceState({},'',location.pathname+location.hash);}catch(e){openWallet(message(e));}
  }
  $('wallet-dialog').addEventListener('close',()=>{
    $('wallet-dialog').removeAttribute('data-coffee');
    $('wallet-dialog').removeAttribute('data-month');
    document.querySelectorAll('.topup-options .selected-offer').forEach(el=>el.classList.remove('selected-offer'));
  });
  function routeOffer(){
    if(new URL(location.href).searchParams.get('session_id'))return;
    if(!['#coins','#coffee','#vip-month','#account'].includes(location.hash))return;
    showOffer(location.hash);
  }
  function showOffer(hash){
    $('wallet-dialog').toggleAttribute('data-coffee',hash==='#coffee');
    $('wallet-dialog').toggleAttribute('data-month',hash==='#vip-month');
    const target=hash==='#vip-month'?'vip-buy':hash==='#account'?'':'coins-buy';
    document.querySelectorAll('.topup-options section').forEach(el=>el.classList.toggle('selected-offer',!!target&&el.contains($(target))));
    openWallet();
    $('wallet-dialog').scrollTop=0;
  }
  if(new URL(location.href).searchParams.get('session_id'))ready.then(verifyReturn);
  else routeOffer();
  window.addEventListener('hashchange',routeOffer);
  render();
})();
