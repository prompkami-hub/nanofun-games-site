// Offer details must be available before wallet authentication or any network call.
;(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbwoez3VLfp9FNF4AtlrY66bMPH99_YigtJegkjKnkok2mp7AvxHXRNBP11ry8_3jsDbJw/exec'
  const offers = {
    vip_month: {
      title:'VIP月額プラン', art:'vip-month', price:'$9.99', cadence:'USD / 月', cta:'月額 $9.99 で登録',
      perks:["コインなしで開始、広告なしでコンティニュー。", "名作のブラウザ版で倍速機能、追加セーブ枠、攻略ガイドを利用できます。", "Windows版はずっと無料です。"],
      terms:'毎月自動更新。いつでも解約できます。モバイルの対応機能は各版で異なります。',
      hint:'サイトと対象作品に同じメールアドレスでログインして特典を同期できます。',
      route:'vip-month'
    },
    coins_999: {
      title:'コーヒーで応援', art:'coffee-thanks', price:'$0.99', cadence:'USD / 回', cta:'$0.99 で応援',
      perks:["応援ごとにミニゲーム用コイン999枚と全サイト共通のVIP体験24時間分をプレゼント。", "初回は記念の初期サポーターバッジも付きます。", "ミニゲームはコイン不要で広告なしで続行できます。ブラウザ版の名作では倍速機能、追加セーブ枠、攻略ガイドが使えます。"],
      terms:"単発の応援で、自動更新はありません。決済確認後に開始し、追加の応援で時間が加算されます。月額VIPとは同時に進みます。Windows版はずっと無料です。",
      hint:"同じメールアドレスでブラウザ版にログインしてください。ログイン済みなら購入の復元を選んでください。",
      route:'coffee'
    }
  }
  const box = document.createElement('dialog')
  box.id='nf-offer'
  box.setAttribute('aria-labelledby','offer-title')
  box.innerHTML=`
   <button type="button" class="offer-x" aria-label="閉じる" autofocus>×</button>
   <div class="offer-brand">NANOFUN &nbsp; / &nbsp; CLASSICS</div>
   <div class="offer-summary"><img width="80" height="80" alt=""><div>
     <h2 id="offer-title"></h2><div class="offer-price"><b></b><span></span></div>
   </div></div>
   <ul></ul>
   <p class="offer-terms"></p>
   <div class="offer-free">Windows版は無料。購入は不要です。</div>
   <div class="offer-action">
     <button class="offer-next btn gold" type="button"></button>
     <form class="offer-email" hidden>
       <label for="offer-mail">メールアドレス</label>
       <input id="offer-mail" type="email" autocomplete="email" maxlength="254" placeholder="you@example.com" required>
       <button class="btn gold" type="submit">認証コードを送信</button>
     </form>
     <form class="offer-code" hidden>
       <label for="offer-otp">認証コード</label>
       <input id="offer-otp" autocomplete="one-time-code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required placeholder="6桁のコード">
       <button class="btn gold" type="submit">認証してログイン</button>
     </form>
     <p class="offer-user" hidden></p>
     <button type="button" class="offer-buy btn gold" hidden></button>
     <p class="offer-status" role="status" aria-live="polite"></p>
     <button type="button" class="offer-switch" hidden>別のアドレスを使用</button>
     <a class="offer-fallback" hidden>ウォレットを開く</a>
   </div>
   <button type="button" class="offer-skip">購入せずに戻る</button>`
  document.body.appendChild(box)
  const q=s=>box.querySelector(s), next=q('.offer-next'), mail=q('.offer-email'), code=q('.offer-code'),
    pay=q('.offer-buy'), info=q('.offer-status'), user=q('.offer-user'), other=q('.offer-switch'), fallback=q('.offer-fallback')
  const authKey='nanofun.wallet.auth.v1'
  let plan, wallet, address='', generation=0, boundToken='', owner, busy=false
  const messages={invalid_code:'認証コードが違います。',code_expired:'期限切れです。コードを再取得してください。',try_later:'少し待ってからお試しください。',mail_sender_not_ready:'メールログインは一時的に利用できません。',invalid_email:'メールアドレスをご確認ください。',checkout_not_ready:'現在購入できません。後でもう一度ご確認ください。',login_required:'メールを再認証してください。'}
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
    next.textContent=plan==='vip_month'?'月額 $9.99 の手続きへ':'$0.99 の応援手続きへ'
    q('.offer-skip').textContent=plan==='vip_month'?'今は登録しない':'今は応援しない'
    pay.textContent=data.cta
    fallback.href='/ja/#'+data.route
    lock(false)
    mail.reset();code.reset()
    user.textContent=''
    boundToken='';wallet=null;address=''
    view('start','メール認証後にお支払いを確認できます。')
    if(!box.open)box.showModal()
    box.scrollTop=0
  }
  function signed(account){
    if(account?.kind!=='email'){view('mail',offers[plan].hint);q('#offer-mail').focus();return}
    boundToken=localStorage.getItem(authKey)
    user.textContent='アカウント・'+(account.email_label||address||'認証済みメール')
    if(!account.checkout_ready?.[plan]){
      const has=plan==='vip_month'&&(account.is_vip||account.has_subscription)
      view('blocked',has?'会員登録または契約済みです。ウォレットをご確認ください。':'今は購入できません。後でお試しください。')
      return
    }
    view('pay','次のStripe画面でメールアドレスと金額を確認してください。')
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
        info.textContent=messages[e.message]||'接続できません。再試行するかホームにお戻りください。'
        if(!messages[e.message])fallback.hidden=false
      }
    }finally{if(now===generation)lock(false)}
  }
  next.onclick=()=>run(async current=>{
    if(localStorage.getItem(authKey)){
      info.textContent='会員情報を確認中…'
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
      info.textContent='コードを送信中…'
      await wallet.requestLogin(addr)
      if(!current())return
      address=addr
      view('code','コードの送信先は'+address+'です。10分間有効です。')
    }).then(()=>{if(box.open&&!code.hidden)q('#offer-otp').focus()})
  }
  code.onsubmit=e=>{
    e.preventDefault()
    const otp=q('#offer-otp').value.trim()
    run(async current=>{
      info.textContent='メールを確認中…'
      const a=await wallet.login(address,otp)
      if(!current())return
      code.reset()
      signed(a)
    })
  }
  pay.onclick=()=>run(async current=>{
    const unchanged=()=>boundToken&&localStorage.getItem(authKey)===boundToken
    if(!unchanged()){view('start','アカウントが変更されました。再確認してください。');return}
    info.textContent='特典を確認中…'
    const player=wallet.snapshot?.player_id
    const a=await wallet.refresh()
    if(!current())return
    if(!unchanged()||a.player_id!==player){view('start','アカウントが変更されました。再確認してください。');return}
    if(a.kind!=='email'||!a.checkout_ready?.[plan]){signed(a);return}
    const url=wallet.checkoutUrl(plan)
    info.textContent='Stripeへ移動中…'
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
