// Offer details must be available before wallet authentication or any network call.
;(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwoez3VLfp9FNF4AtlrY66bMPH99_YigtJegkjKnkok2mp7AvxHXRNBP11ry8_3jsDbJw/exec'
  const offers = {
    vip_month: {
      title:'Monthly VIP', art:'vip-month', price:'$9.99', cadence:'USD / month', cta:'Subscribe · $9.99/month',
      perks:["Start arcade games without coins and continue without ads.", "Use speed controls, extra save slots and guides in browser Classics.", "Windows editions are always free."],
      terms:'Renews monthly. Cancel anytime. Mobile features vary by release.',
      hint:'Use the same email on the site and in supported mobile games to sync benefits.',
      route:'vip-month'
    },
    coins_999: {
      title:'Buy me a coffee', art:'coffee-thanks', price:'$0.99', cadence:'USD / tip', cta:'Buy a coffee · $0.99',
      perks:["Every tip adds 999 arcade coins and 24 hours of sitewide VIP.", "Your first tip also earns a Founding Supporter badge.", "Start arcade games without coins and continue without ads. Browser Classics include VIP speed controls, extra saves and guides."],
      terms:"One-time tip. No auto-renewal. Time starts when credited. Tips stack and run alongside a monthly pass. Windows stays free.",
      hint:"Verify your email. Use the same email in browser Classics, or choose Restore purchases if signed in.",
      route:'coffee'
    }
  }
  const box = document.createElement('dialog')
  box.id='nf-offer'
  box.setAttribute('aria-labelledby','offer-title')
  box.innerHTML=`
   <button type="button" class="offer-x" aria-label="Close" autofocus>×</button>
   <div class="offer-brand">NANOFUN &nbsp; / &nbsp; CLASSICS</div>
   <div class="offer-summary"><img width="80" height="80" alt=""><div>
     <h2 id="offer-title"></h2><div class="offer-price"><b></b><span></span></div>
   </div></div>
   <ul></ul>
   <p class="offer-terms"></p>
   <div class="offer-free">Always free on Windows. No purchase needed.</div>
   <div class="offer-action">
     <button class="offer-next btn gold" type="button"></button>
     <form class="offer-email" hidden>
       <label for="offer-mail">Account email</label>
       <input id="offer-mail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" required>
       <button class="btn gold" type="submit">Send sign-in code</button>
     </form>
     <form class="offer-code" hidden>
       <label for="offer-otp">Email code</label>
       <input id="offer-otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6-digit code">
       <button class="btn gold" type="submit">Verify and sign in</button>
     </form>
     <p class="offer-user" hidden></p>
     <button type="button" class="offer-buy btn gold" hidden></button>
     <p class="offer-status" role="status" aria-live="polite"></p>
     <button type="button" class="offer-switch" hidden>Use another email</button>
     <a class="offer-fallback" hidden>Open wallet</a>
   </div>
   <button type="button" class="offer-skip">Return without buying</button>`
  document.body.appendChild(box)
  const q=s=>box.querySelector(s), next=q('.offer-next'), mail=q('.offer-email'), code=q('.offer-code'),
    pay=q('.offer-buy'), info=q('.offer-status'), user=q('.offer-user'), other=q('.offer-switch'), fallback=q('.offer-fallback')
  const authKey='nanofun.wallet.auth.v1'
  let plan, wallet, address='', generation=0, boundToken='', owner, busy=false
  const messages={invalid_code:'Incorrect code. Try again.',code_expired:'Code expired. Request a new one.',try_later:'Please wait before trying again.',mail_sender_not_ready:'Email sign-in is temporarily unavailable.',invalid_email:'Check your email address.',checkout_not_ready:'Purchase unavailable. Refresh your account later.',login_required:'Please verify your email again.'}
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
    next.textContent=plan==='vip_month'?'Continue · $9.99/month':'Continue · $0.99'
    q('.offer-skip').textContent=plan==='vip_month'?'Not now':'Not now'
    pay.textContent=data.cta
    fallback.href='/en/#'+data.route
    lock(false)
    mail.reset();code.reset()
    user.textContent=''
    boundToken='';wallet=null;address=''
    view('start','Verify your email before confirming payment.')
    if(!box.open)box.showModal()
    box.scrollTop=0
  }
  function signed(account){
    if(account?.kind!=='email'){view('mail',offers[plan].hint);q('#offer-mail').focus();return}
    boundToken=localStorage.getItem(authKey)
    user.textContent='Account · '+(account.email_label||address||'Verified email')
    if(!account.checkout_ready?.[plan]){
      const has=plan==='vip_month'&&(account.is_vip||account.has_subscription)
      view('blocked',has?'You already have VIP or a subscription. Check your wallet.':'This purchase is unavailable right now. Try again later.')
      return
    }
    view('pay','Next, check your email and total before paying on Stripe.')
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
        info.textContent=messages[e.message]||'Wallet unavailable. Retry or return to the arcade.'
        if(!messages[e.message])fallback.hidden=false
      }
    }finally{if(now===generation)lock(false)}
  }
  next.onclick=()=>run(async current=>{
    if(localStorage.getItem(authKey)){
      info.textContent='Checking membership…'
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
      info.textContent='Sending code…'
      await wallet.requestLogin(addr)
      if(!current())return
      address=addr
      view('code','Code sent to '+address+'. Valid for 10 minutes.')
    }).then(()=>{if(box.open&&!code.hidden)q('#offer-otp').focus()})
  }
  code.onsubmit=e=>{
    e.preventDefault()
    const otp=q('#offer-otp').value.trim()
    run(async current=>{
      info.textContent='Verifying email…'
      const a=await wallet.login(address,otp)
      if(!current())return
      code.reset()
      signed(a)
    })
  }
  pay.onclick=()=>run(async current=>{
    const unchanged=()=>boundToken&&localStorage.getItem(authKey)===boundToken
    if(!unchanged()){view('start','Your account changed. Check again.');return}
    info.textContent='Confirming benefits…'
    const player=wallet.snapshot?.player_id
    const a=await wallet.refresh()
    if(!current())return
    if(!unchanged()||a.player_id!==player){view('start','Your account changed. Check again.');return}
    if(a.kind!=='email'||!a.checkout_ready?.[plan]){signed(a);return}
    const url=wallet.checkoutUrl(plan)
    info.textContent='Opening Stripe Checkout…'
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
