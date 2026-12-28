// Offer details must be available before wallet authentication or any network call.
;(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwoez3VLfp9FNF4AtlrY66bMPH99_YigtJegkjKnkok2mp7AvxHXRNBP11ry8_3jsDbJw/exec'
  const offers = {
    vip_month: {
      title:'全站 VIP 月卡', art:'vip-month', price:'$9.99', cadence:'USD / 月', cta:'訂閱月卡 · $9.99 / 月',
      perks:["小遊戲開局免扣幣、續玩免廣告。", "經典遊戲 H5 可用倍速、多欄位存檔和攻略。", "Windows 版永久免費，無需開通會員。"],
      terms:'按月自動續費，可隨時取消續費。手機端功能以各款開放版本為準。',
      hint:'用同一電子信箱登入官網和已開放的手機版，即可同步會員權益。',
      route:'vip-month'
    },
    coins_999: {
      title:'請我喝杯咖啡', art:'coffee-thanks', price:'$0.99', cadence:'USD / 次', cta:'請我喝杯咖啡 · $0.99',
      perks:["每次贊助送 999 枚小遊戲幣和 24 小時全站 VIP 體驗。", "首次贊助另送「初代支持者」紀念徽章。", "小遊戲開局免扣幣、續玩免廣告，H5 可用倍速、多欄位存檔和攻略。"],
      terms:"一次性贊助，不自動續費。入帳後計時，多次贊助可累加體驗時間，與月卡同時計時。Windows 版永久免費。",
      hint:"驗證信箱後贊助。用同一信箱登入 H5，已登入可點「恢復購買」。",
      route:'coffee'
    }
  }
  const box = document.createElement('dialog')
  box.id='nf-offer'
  box.setAttribute('aria-labelledby','offer-title')
  box.innerHTML=`
   <button type="button" class="offer-x" aria-label="關閉視窗" autofocus>×</button>
   <div class="offer-brand">NANOFUN &nbsp; / &nbsp; CLASSICS</div>
   <div class="offer-summary"><img width="80" height="80" alt=""><div>
     <h2 id="offer-title"></h2><div class="offer-price"><b></b><span></span></div>
   </div></div>
   <ul></ul>
   <p class="offer-terms"></p>
   <div class="offer-free">Windows 版永久免費，無需購買。</div>
   <div class="offer-action">
     <button class="offer-next btn gold" type="button"></button>
     <form class="offer-email" hidden>
       <label for="offer-mail">官網帳號電子信箱</label>
       <input id="offer-mail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" required>
       <button class="btn gold" type="submit">發送登入驗證碼</button>
     </form>
     <form class="offer-code" hidden>
       <label for="offer-otp">電子信箱驗證碼</label>
       <input id="offer-otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6 位驗證碼">
       <button class="btn gold" type="submit">驗證電子信箱並登入</button>
     </form>
     <p class="offer-user" hidden></p>
     <button type="button" class="offer-buy btn gold" hidden></button>
     <p class="offer-status" role="status" aria-live="polite"></p>
     <button type="button" class="offer-switch" hidden>換個電子信箱</button>
     <a class="offer-fallback" hidden>前往官網錢包</a>
   </div>
   <button type="button" class="offer-skip">暫不購買，返回遊戲專題</button>`
  document.body.appendChild(box)
  const q=s=>box.querySelector(s), next=q('.offer-next'), mail=q('.offer-email'), code=q('.offer-code'),
    pay=q('.offer-buy'), info=q('.offer-status'), user=q('.offer-user'), other=q('.offer-switch'), fallback=q('.offer-fallback')
  const authKey='nanofun.wallet.auth.v1'
  let plan, wallet, address='', generation=0, boundToken='', owner, busy=false
  const messages={invalid_code:'驗證碼不正確，請重新輸入。',code_expired:'驗證碼已過期，請重新獲取。',try_later:'操作頻繁，請稍後再試。',mail_sender_not_ready:'郵件登入暫不可用，請稍後再試。',invalid_email:'請檢查電子信箱地址。',checkout_not_ready:'當前帳號暫不能購買此項，請稍後刷新權益。',login_required:'請重新驗證電子信箱。'}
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
    next.textContent=plan==='vip_month'?'繼續訂閱 · $9.99 / 月':'繼續贊助 · $0.99'
    q('.offer-skip').textContent=plan==='vip_month'?'暫不開通':'暫不贊助'
    pay.textContent=data.cta
    fallback.href='/zh-hant/#'+data.route
    lock(false)
    mail.reset();code.reset()
    user.textContent=''
    boundToken='';wallet=null;address=''
    view('start','驗證電子信箱後再確認付款。')
    if(!box.open)box.showModal()
    box.scrollTop=0
  }
  function signed(account){
    if(account?.kind!=='email'){view('mail',offers[plan].hint);q('#offer-mail').focus();return}
    boundToken=localStorage.getItem(authKey)
    user.textContent='當前帳號 · '+(account.email_label||address||'已驗證電子信箱')
    if(!account.checkout_ready?.[plan]){
      const has=plan==='vip_month'&&(account.is_vip||account.has_subscription)
      view('blocked',has?'此帳號已有會員或訂閱，請在官網錢包查看。':'該帳號暫時無法購買此項，請稍後再試。')
      return
    }
    view('pay','下一步在 Stripe 安全結賬，付款前請核對電子信箱和金額。')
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
        info.textContent=messages[e.message]||'暫時無法連接官網錢包，請重試或前往官網。'
        if(!messages[e.message])fallback.hidden=false
      }
    }finally{if(now===generation)lock(false)}
  }
  next.onclick=()=>run(async current=>{
    if(localStorage.getItem(authKey)){
      info.textContent='正在核對帳號權益…'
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
      info.textContent='正在發送驗證碼…'
      await wallet.requestLogin(addr)
      if(!current())return
      address=addr
      view('code','驗證碼已發到 '+address+'，10 分鐘內有效。')
    }).then(()=>{if(box.open&&!code.hidden)q('#offer-otp').focus()})
  }
  code.onsubmit=e=>{
    e.preventDefault()
    const otp=q('#offer-otp').value.trim()
    run(async current=>{
      info.textContent='正在驗證電子信箱…'
      const a=await wallet.login(address,otp)
      if(!current())return
      code.reset()
      signed(a)
    })
  }
  pay.onclick=()=>run(async current=>{
    const unchanged=()=>boundToken&&localStorage.getItem(authKey)===boundToken
    if(!unchanged()){view('start','帳號已變更，請重新核對。');return}
    info.textContent='正在確認權益…'
    const player=wallet.snapshot?.player_id
    const a=await wallet.refresh()
    if(!current())return
    if(!unchanged()||a.player_id!==player){view('start','帳號已變更，請重新核對。');return}
    if(a.kind!=='email'||!a.checkout_ready?.[plan]){signed(a);return}
    const url=wallet.checkoutUrl(plan)
    info.textContent='正在打開 Stripe 安全結賬…'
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
