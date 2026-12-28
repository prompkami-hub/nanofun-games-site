// Offer details must be available before wallet authentication or any network call.
;(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwoez3VLfp9FNF4AtlrY66bMPH99_YigtJegkjKnkok2mp7AvxHXRNBP11ry8_3jsDbJw/exec'
  const offers = {
    vip_month: {
      title:'全站 VIP 月卡', art:'vip-month', price:'$9.99', cadence:'USD / 月', cta:'订阅月卡 · $9.99 / 月',
      perks:["小游戏开局免扣币、续玩免广告。", "经典游戏 H5 可用倍速、多槽存档和攻略。", "Windows 版永久免费，无需开通会员。"],
      terms:'按月自动续费，可随时取消续费。',
      hint:'登录官网账号即可查看月卡状态。',
      route:'vip-month'
    },
    coins_999: {
      title:'请我喝杯咖啡', art:'coffee-thanks', price:'$0.99', cadence:'USD / 次', cta:'请我喝杯咖啡 · $0.99',
      perks:["每次打赏送 999 枚小游戏币和 24 小时全站 VIP 体验。", "首次打赏另送「初代支持者」纪念徽章。", "小游戏开局免扣币、续玩免广告，H5 可用倍速、多槽存档和攻略。"],
      terms:"一次性打赏，不自动续费。到账后计时，多次打赏可叠加体验时间，与月卡同时计时。Windows 版永久免费。",
      hint:"验证邮箱后打赏。用同一邮箱登录 H5，已登录可点「恢复购买」。",
      route:'coffee'
    }
  }
  const box = document.createElement('dialog')
  box.id='nf-offer'
  box.setAttribute('aria-labelledby','offer-title')
  box.innerHTML=`
   <button type="button" class="offer-x" aria-label="关闭窗口" autofocus>×</button>
   <div class="offer-brand">NANOFUN &nbsp; / &nbsp; CLASSICS</div>
   <div class="offer-summary"><img width="80" height="80" alt=""><div>
     <h2 id="offer-title"></h2><div class="offer-price"><b></b><span></span></div>
   </div></div>
   <ul></ul>
   <p class="offer-terms"></p>
   <div class="offer-free">Windows 版永久免费，无需购买。</div>
   <div class="offer-action">
     <button class="offer-next btn gold" type="button"></button>
     <form class="offer-email" hidden>
       <label for="offer-mail">官网账号邮箱</label>
       <input id="offer-mail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" required>
       <button class="btn gold" type="submit">发送登录验证码</button>
     </form>
     <form class="offer-code" hidden>
       <label for="offer-otp">邮箱验证码</label>
       <input id="offer-otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6 位验证码">
       <button class="btn gold" type="submit">验证邮箱并登录</button>
     </form>
     <p class="offer-user" hidden></p>
     <button type="button" class="offer-buy btn gold" hidden></button>
     <p class="offer-status" role="status" aria-live="polite"></p>
     <button type="button" class="offer-switch" hidden>换个邮箱</button>
     <a class="offer-fallback" hidden>前往官网钱包</a>
   </div>
   <button type="button" class="offer-skip">暂不购买，返回游戏专题</button>`
  document.body.appendChild(box)
  const q=s=>box.querySelector(s), next=q('.offer-next'), mail=q('.offer-email'), code=q('.offer-code'),
    pay=q('.offer-buy'), info=q('.offer-status'), user=q('.offer-user'), other=q('.offer-switch'), fallback=q('.offer-fallback')
  const authKey='nanofun.wallet.auth.v1'
  let plan, wallet, address='', generation=0, boundToken='', owner, busy=false
  const messages={invalid_code:'验证码不正确，请重新输入。',code_expired:'验证码已过期，请重新获取。',try_later:'操作频繁，请稍后再试。',mail_sender_not_ready:'邮件登录暂不可用，请稍后再试。',invalid_email:'请检查邮箱地址。',checkout_not_ready:'当前账号暂不能购买此项，请稍后刷新权益。',login_required:'请重新验证邮箱。'}
  function view(step,text=''){
    next.hidden=step!=='start'
    mail.hidden=step!=='mail'
    code.hidden=step!=='code'
    pay.hidden=step!=='pay'
    user.hidden=!['pay','blocked'].includes(step)
    other.hidden=!['pay','blocked','code'].includes(step)
    fallback.hidden=step!=='blocked'
    info.textContent=text
  }
  function lock(value){
    busy=value
    for(const b of box.querySelectorAll('.offer-action button,.offer-action input'))b.disabled=value
  }
  function open(selected,button){
    ++generation
    owner=button
    plan=selected
    const data=offers[plan]
    q('#offer-title').textContent=data.title
    q('img').src='/assets/'+data.art+'.png'
    q('.offer-price b').textContent=data.price
    q('.offer-price span').textContent=data.cadence
    q('ul').replaceChildren(...data.perks.map(s=>{const li=document.createElement('li');li.textContent=s;return li}))
    q('.offer-terms').textContent=data.terms
    next.textContent=plan==='vip_month'?'继续订阅 · $9.99 / 月':'继续打赏 · $0.99'
    q('.offer-skip').textContent=plan==='vip_month'?'暂不开通':'暂不打赏'
    pay.textContent=data.cta
    fallback.href='/?lang=zh-CN#'+data.route
    lock(false)
    mail.reset();code.reset()
    user.textContent=''
    boundToken='';wallet=null;address=''
    view('start','验证邮箱后再确认付款。')
    if(!box.open)box.showModal()
    box.scrollTop=0
  }
  function signed(account){
    if(account?.kind!=='email'){view('mail',offers[plan].hint);q('#offer-mail').focus();return}
    boundToken=localStorage.getItem(authKey)
    user.textContent='当前账号 · '+(account.email_label||address||'已验证邮箱')
    if(!account.checkout_ready?.[plan]){
      const has=plan==='vip_month'&&(account.is_vip||account.has_subscription)
      view('blocked',has?'此账号已有会员或订阅，请在官网钱包查看。':'该账号暂时无法购买此项，请稍后再试。')
      return
    }
    view('pay','下一步在 Stripe 安全结账，付款前请核对邮箱和金额。')
  }
  async function run(work){
    if(busy)return
    const now=generation
    lock(true)
    try{
      if(!wallet)wallet=window.NanoFunWalletClient.createWalletClient({endpoint})
      await work(()=>now===generation&&box.open)
    }catch(e){
      if(now!==generation)return
      if(e.message==='login_required')view('mail',messages.login_required)
      else{
        info.textContent=messages[e.message]||'暂时无法连接官网钱包，请重试或前往官网。'
        if(!messages[e.message])fallback.hidden=false
      }
    }finally{if(now===generation)lock(false)}
  }
  next.onclick=()=>run(async current=>{
    if(localStorage.getItem(authKey)){
      info.textContent='正在核对账号权益…'
      const a=await wallet.refresh().catch(e=>{if(e.message==='login_required')return null;throw e})
      if(!current())return
      if(a?.kind==='email'){signed(a);return}
    }
    view('mail',offers[plan].hint)
  }).then(()=>{if(box.open&&!mail.hidden)q('#offer-mail').focus()})
  mail.onsubmit=e=>{
    e.preventDefault()
    const addr=q('#offer-mail').value.trim()
    run(async current=>{
      info.textContent='正在发送验证码…'
      await wallet.requestLogin(addr)
      if(!current())return
      address=addr
      view('code','验证码已发到 '+address+'，10 分钟内有效。')
    }).then(()=>{if(box.open&&!code.hidden)q('#offer-otp').focus()})
  }
  code.onsubmit=e=>{
    e.preventDefault()
    const otp=q('#offer-otp').value.trim()
    run(async current=>{
      info.textContent='正在验证邮箱…'
      const a=await wallet.login(address,otp)
      if(!current())return
      code.reset()
      signed(a)
    })
  }
  pay.onclick=()=>run(async current=>{
    const unchanged=()=>boundToken&&localStorage.getItem(authKey)===boundToken
    if(!unchanged()){view('start','账号已变更，请重新核对。');return}
    info.textContent='正在确认权益…'
    const player=wallet.snapshot?.player_id
    const a=await wallet.refresh()
    if(!current())return
    if(!unchanged()||a.player_id!==player){view('start','账号已变更，请重新核对。');return}
    if(a.kind!=='email'||!a.checkout_ready?.[plan]){signed(a);return}
    const url=wallet.checkoutUrl(plan)
    info.textContent='正在打开 Stripe 安全结账…'
    window.location.assign(url)
  })
  other.onclick=()=>{code.reset();boundToken='';view('mail',offers[plan].hint);q('#offer-mail').focus()}
  box.addEventListener('close',()=>{++generation;mail.reset();code.reset();owner?.focus({preventScroll:true})})
  box.addEventListener('click',e=>{
    if(e.target.closest('.offer-x,.offer-skip'))box.close()
    if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}
  })
  for(const button of document.querySelectorAll('[data-tip],[data-web-vip]')){
    button.setAttribute('aria-haspopup','dialog')
    button.addEventListener('click',e=>{e.preventDefault();open(button.hasAttribute('data-web-vip')?'vip_month':'coins_999',button)})
  }
})()
