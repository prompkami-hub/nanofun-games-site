const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test')
const src=fs.readFileSync('apps-script/Code.gs','utf8')
const id='nf_00000000-1111-2222-3333-444444444444',email='fixture@example.org'
function setup(){
 const db={Players:[[id,email,'active',0,'','','','']],Ledger:[]},b={console}
 vm.runInNewContext(src,b)
 const {links,plans,cut}=vm.runInNewContext('({links:NF_LINKS,plans:NF_PLANS,cut:NF_COFFEE_START})',b)
 const receipts=new Map(),orders={}, S=()=>db.Players[0]
 b.nfRows=k=>db[k]
 b.nfLocked=fn=>fn()
 b.nfTryQueueReceipt=p=>{b.nfRenderReceipt({...p,currency:'usd',reference:'NF-20261225-AABBCCDDEEFF'});receipts.set(p.key,p);return 'queued'}
 b.nfSheet=k=>({appendRow:r=>db[k].push(r),getRange:(r,c)=>({setValues:v=>v[0].forEach((x,i)=>db[k][r-2][c-1+i]=x),setValue:x=>db[k][r-2][c-1]=x})})
 b.PropertiesService={getScriptProperties:()=>({getProperty:k=>k==='BILLING_TEST_EMAIL'?null:'true'})}
 b.nfMailReady=()=>true
 b.Utilities={formatDate:()=> '20261225'}
 const now=Math.floor(Date.now()/1000)
 function order(k,ref){
   const coin=k==='coins_50',a=plans[k].amount,period=k==='vip_month'?'month':'year'
   const price={id:'price_'+ref,currency:'usd',unit_amount:a,recurring:coin?null:{interval:period,interval_count:1}}
   const session={id:'cs_live_'+ref,livemode:true,status:'complete',payment_status:'paid',mode:plans[k].mode,currency:'usd',amount_total:a,client_reference_id:id,customer_details:{email},payment_link:links[k],payment_intent:'pi_'+ref,customer:'cus_'+ref,subscription:'sub_'+ref,line_items:{has_more:false,data:[{quantity:1,price}]}}
   const sub={id:session.subscription,customer:session.customer,status:'active',livemode:true,latest_invoice:'in_'+ref,items:{data:[{price,quantity:1,current_period_end:now+(coin?0:2592000)}]}}
   const invoice={id:sub.latest_invoice,subscription:sub.id,customer:sub.customer,livemode:true,currency:'usd',status:'paid',amount_paid:a,total:a,payment_intent:session.payment_intent,status_transitions:{paid_at:now}}
   const charge={livemode:true,id:'ch_'+ref,amount:a,currency:'usd',paid:true,captured:true,amount_refunded:0,created:cut+1,payment_intent:session.payment_intent}
   const intent={livemode:true,status:'succeeded',currency:'usd',amount_received:a,latest_charge:charge}
   const obj={session,sub,invoice,charge,intent,verify:()=>b.nfVerifyCheckout(id,session.id)}
   orders[ref]=obj
   return obj
 }
 b.nfStripe=path=>{
   const key=path.split('?')[0].split('/').pop()
   if(path.startsWith('checkout/sessions?'))return {data:Object.values(orders).map(x=>x.session).filter(s=>path.endsWith(s.payment_link)),has_more:false}
   if(path.startsWith('payment_links/'))return {url:plans[Object.keys(links).find(p=>links[p]===key)].url}
   for(const x of Object.values(orders)){
    if(key===x.session.id)return x.session
    if(key===x.sub.id)return x.sub
    if(key===x.invoice.id)return x.invoice
    if(key===x.session.payment_intent)return x.intent
   }
   throw Error('unexpected request')
 }
 return {db,b,receipts,order,S,cut,wallet:()=>b.nfWallet(id),restore:()=>b.nfRestoreOrders(id).wallet}
}
test('Coffee thank-you grants once, preserves historic orders, refunds and first supporter number',()=>{
 const {b,db,receipts,order,cut,wallet,restore}=setup()
 const old=order('coins_50','before');old.charge.created=cut-1
 assert.equal(old.verify().wallet.coins,50)
 assert.equal(wallet().supporter,null)
 old.charge.created=cut+1
 const c=order('coins_50','coffee')
 assert.equal(c.verify().wallet.coins,1049)
 assert.equal(c.verify().wallet.supporter.number,1)
 assert.equal(restore().coins,1049)
 assert.equal(receipts.size,2)
 assert.equal(receipts.get('checkout:'+c.session.id).kind,'coins_999')
 c.charge.amount_refunded=50
 assert.equal(restore().coins,50+Math.floor(999*49/99))
 c.charge.amount_refunded=99
 assert.equal(restore().supporter,null)
 assert.equal(restore().coins,50)
 const next=order('coins_50','again');assert.equal(next.verify().wallet.supporter.number,1)
 assert.equal(db.Ledger.filter(r=>r[2]==='coins_999').length,2)
 next.session.customer_details.email='other@example.org'
 assert.throws(next.verify,/owner_mismatch/)
 next.session.payment_status='unpaid'
 assert.throws(next.verify,/not_verified/)
})
test('Monthly access across game clients, free arcade starts, renewal, cancellation, expiry, resubscribe and restore',()=>{
 const {b,db,order,wallet,restore,receipts}=setup()
 const m=order('vip_month','first')
 assert.equal(wallet().checkout_ready.vip_month,true)
 assert.equal(wallet().checkout_ready.vip_year,false)
 assert.equal(m.verify().wallet.is_vip,true)
 assert.equal(wallet().checkout_ready.vip_month,false)
 for(const game of ['001','002','003']){
   const w=wallet();assert.ok(w.is_vip&&w.vip_expires_at>w.server_time,game)
 }
 b.nfStart(id,'00000000-1111-2222-3333-444444444444')
 assert.equal(wallet().coins,0)
 assert.equal(db.Ledger.at(-1)[2],'vip_start')
 const prev=wallet().vip_expires_at
 m.sub.items.data[0].current_period_end+=2592000
 m.invoice.billing_reason='subscription_cycle';m.sub.latest_invoice=m.invoice.id='in_cycle'
 assert.equal(restore().vip_expires_at,prev+2592000000)
 assert.equal(receipts.get('invoice:in_cycle').kind,'vip_month_renewal')
 m.sub.cancel_at_period_end=true
 assert.equal(restore().is_vip,true)
 m.sub.status='canceled'
 assert.equal(restore().is_vip,false)
 assert.equal(wallet().checkout_ready.vip_month,true)
 assert.throws(()=>b.nfStart(id,'11111111-1111-2222-3333-444444444444'),/insufficient/)
 const n=order('vip_month','return')
 assert.equal(n.verify().wallet.is_vip,true)
 assert.equal(restore().is_vip,true)
 n.charge.amount_refunded=999
 assert.equal(restore().is_vip,false)
 n.charge.amount_refunded=0;n.sub.items.data[0].current_period_end=1
 assert.equal(restore().is_vip,false)
})
test('Monthly offer rejects annual cadence and historical subscription prevents double sale',()=>{
 const {order,wallet}=setup()
 const m=order('vip_month','other')
 m.sub.items.data[0].price.recurring.interval='year'
 assert.throws(m.verify,/not_verified/)
 m.sub.items.data[0].price.recurring.interval='month'
 const a=order('vip_year','legacy')
 assert.equal(a.verify().wallet.is_vip,true)
 assert.equal(wallet().checkout_ready.vip_month,false)
 assert.throws(m.verify,/multiple_subscriptions/)
 m.session.livemode=false
 assert.throws(m.verify,/live_object_required/)
})

test('Coffee VIP lasts 24h per settled gift, replay and restore do not extend it',()=>{
 const {db,order,wallet,restore}=setup()
 const start=Math.max(Date.parse('2026-12-28T10:00:00Z'),Date.now()),day=86400000
 const a=order('coins_50','gift1')
 a.verify();db.Ledger.find(r=>r[5]===a.session.id)[6]=new Date(start).toISOString()
 const x=a.verify().wallet
 assert.equal(x.coins,999);assert.equal(x.pass_expires_at,start+day);assert(x.is_vip)
 assert.equal(restore().pass_expires_at,start+day)
 const b=order('coins_50','gift2');b.verify();db.Ledger.find(r=>r[5]===b.session.id)[6]=new Date(start+60000).toISOString()
 assert.equal(wallet().pass_expires_at,start+day*2)
 assert.equal(wallet().coins,1998)
 b.charge.amount_refunded=99;b.verify();assert.equal(wallet().pass_expires_at,start+day)
 db.Ledger.push(['order',id,'vip_state',0,new Date(start+day*12).toISOString(),'sub',new Date().toISOString()])
 a.charge.amount_refunded=99;a.verify()
 assert.equal(wallet().pass_expires_at,null);assert.equal(wallet().vip_expires_at,start+day*12)
})

test('Coffee trial expires, excludes older grants, and is revoked for a partial refund',()=>{
 const {db,b,receipts,order,wallet,restore}=setup()
 const launch=Date.parse('2026-12-28T09:45:00Z')
 const a=order('coins_50','trial')
 a.verify()
 const grant=db.Ledger.find(r=>r[5]===a.session.id)
 grant[6]=new Date(launch-1)
 assert.equal(restore().pass_expires_at,null)
 grant[6]=new Date(launch)
 const clock=vm.runInNewContext('Date',b)
 clock.now=()=>launch+86400000-1
 assert.equal(restore().is_vip,true)
 assert.equal(receipts.get('checkout:'+a.session.id).coffeeTrial,true)
 clock.now=()=>launch+86400000
 assert.equal(restore().is_vip,false)
 assert.equal(wallet().coins,999)
 clock.now=()=>launch+1
 a.charge.amount_refunded=1
 assert.equal(restore().is_vip,false)
 assert.equal(wallet().coins,Math.floor(999*98/99))
 assert.equal(b.nfCheckCoffeeHours(999),24)
})
