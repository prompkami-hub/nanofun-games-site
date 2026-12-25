const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test')
const {createWalletClient}=require('../dist/wallet-client.js')
const read=p=>fs.readFileSync(p,'utf8')
test('Checkout binds the correct active NanoFun links to the verified account, and respects server locks',async()=>{
 const id='nf_00000000-1111-2222-3333-444444444444'
 let flags={coins_999:true,vip_month:true,vip_year:false,coins_50:false}
 const api=createWalletClient({endpoint:'https://script.google.com/macros/s/example/exec',storage:{getItem(){return null},setItem(){}},fetcher:async()=>({ok:true,json:async()=>({ok:true,player_id:id,kind:'email',checkout_ready:flags})})})
 assert.throws(()=>api.checkoutUrl('coins_999'))
 await api.refresh()
 for(const [k,href] of [['coins_999','https://buy.stripe.com/aFa9AS48v0vD4q72jMf7i02'],['vip_month','https://buy.stripe.com/28E28q7kH0vD3m3aQif7i06']]){
   const url=new URL(api.checkoutUrl(k))
   assert.equal(url.origin+url.pathname,href)
   assert.equal(url.searchParams.get('client_reference_id'),id)
 }
 assert.throws(()=>api.checkoutUrl('vip_year'))
 assert.throws(()=>api.checkoutUrl('coins_50'))
 flags={coins_999:true,vip_month:false}
 await api.refresh()
 assert.throws(()=>api.checkoutUrl('vip_month'))
})
test('Classics public pages contain no private downloads or simulated checkout and assets resolve',()=>{
 for(const path of ['','stoneage/','crossgate/','wuxia/','qunxia/']){
 const s=read('docs/classics/'+path+'index.html')
 assert.doesNotMatch(s,/localhost|127\.0\.0|[A-Za-z]:\\|\.aab|\.apk|\.exe|\.zip|play\.google|drive\.google|测试收件箱|data-valid|本地预览|本地演示|模拟支付|buy\.stripe\.com|example\.com/i)
 assert.match(s,/暂未开放公开下载/)
 assert.match(s,/随赠 999/)
 assert.match(s,/Windows 版永久免费/)
 assert.match(s,/手机版免费玩/)
 assert.doesNotMatch(s,/60\s*分钟|每个存档累计|立即试玩|\/play\/|\/downloads\/|\.pck|\.wasm|\.rar|\.7z|\.ipa/)
 for(const [,ref] of s.matchAll(/(?:href|src|data-src)="([^"]+)"/g)){
  if(ref.startsWith('#')){assert.ok(s.includes('id="'+ref.slice(1)+'"'));continue}
  const u=new URL(ref,'https://nanofungames.com/classics/'+path)
  if(u.hostname==='nanofungames.com')assert.ok(fs.existsSync('docs'+u.pathname),ref)
 }
 }
 for(const f of ['index.html','wallet-client.js','arcade.js','i18n.js','classic-entry.js','classic-entry.css','sitemap.xml','help.html'])assert.equal(read('dist/'+f),read('docs/'+f))
 const live=read('docs/index.html')
 assert.doesNotMatch(live,/50 枚能量|年度 VIP|年度通行证/)
 assert.match(live,/初代支持者/)
 assert.match(live,/9\.99 USD \/ 月/)
})
test('Windows support links describe the one-time coffee gift before sign-in and leave the normal wallet intact',()=>{
 const html=read('docs/index.html').split('id="wallet-dialog"')[1].split('</dialog>')[0]
 assert.ok(html.indexOf('nf-coffee-summary')<html.indexOf('id="email-form"'))
 assert.match(html,/nf-coffee-summary[^]*?\$0\.99 USD · 一次性[^]*?自愿支持一次，随赠 999 枚官网小游戏币/)
 assert.match(html,/验证不会扣款/)
 assert.match(read('docs/arcade.js'),/toggleAttribute\('data-coffee',location\.hash==='#coffee'\)/)
 assert.match(read('docs/arcade.js'),/removeAttribute\('data-coffee'\)/)
})
