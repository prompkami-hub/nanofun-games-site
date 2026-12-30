const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test')
const {createWalletClient}=require('../dist/wallet-client.js')
const vm=require('node:vm')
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
test('Classics pairs playable H5 links with verified Windows downloads and keeps native mobile packages disabled',()=>{
 const builds={
   'xianjian/':['SwordAndFairy','c9175aefe8c20be2399b1132258716b4bc2555d70708825b52fb291a1f6dce52','0.3.0'],
   'stoneage/':['StoneAge001','634db2e1771b50c098fc2e957a371c822fc17b05816d722fad7e571561e42951','1.0.1'],
   'crossgate/':['Crossgate002','53020429a715273baac6bde9481e6133ae641160bc1fd45bee0e9420ec07ff39','1.2.0'],
   'wuxia/':['HuanLing003','87be7eee3230a1631ca31dfca47a4b75fc11f9e31f01295fc2b48f13cc66b6ef','1.0.0'],
   'qunxia/':['QunXia006','c78df11fc383179c12ed485ace5f2f922c23ee5a00a4cca62a60e1a1f061a932','1.0.0']
 }
 const release='https://github.com/prompkami-hub/nanofun-games-site/releases/download/classics-win-v'
 const deployment=JSON.parse(read('docs/deployment.json'))
 assert.equal(deployment.classics_downloads,true)
 assert.equal(deployment.classics_mobile_downloads,false)
 for(const path of ['',...Object.keys(builds)]){
 const s=read('docs/classics/'+path+'index.html')
 assert.doesNotMatch(s,/localhost|127\.0\.0|[A-Za-z]:\\|\.aab|\.apk|href="[^"]*\.exe|play\.google|apps\.apple|drive\.google|测试收件箱|data-valid|本地预览|本地演示|模拟支付|buy\.stripe\.com|example\.com|暂未开放公开下载|试玩进度/i)
 const expected=path?[builds[path]]:[]
 const pal=path==='xianjian/'
 const urls=Array.from(s.matchAll(/href="([^"]*\.zip[^"]*)"/gi),m=>m[1])
 assert.deepEqual(urls.slice().sort(),pal?["HD-Cutscenes","Windows-x64"].map(x=>release.replace("win-v","swordandfairy-v")+"0.3.0/NanoFun-SwordAndFairy-"+x+"-v0.3.0.zip"):expected.map(([name,,version])=>(path==='crossgate/'?release.replace('classics-win-v','crossgate-win-v'):release)+version+'/NanoFun-'+name+'-Windows-x64-v'+version+'.zip').sort())
 if(path){
   const [name,digest,version]=builds[path]
   for(const locale of ['','en/','ja/','zh-hant/']){
     const html=read('docs/'+locale+'classics/'+path+'index.html')
     assert.ok(html.includes('href="'+urls[0]+'"')&&html.includes('"downloadUrl":"'+urls[0]+'"'),locale+path)
     assert.ok(html.includes('"softwareVersion":"'+version+'"')&&html.includes('<code class="checksum">'+digest+'</code>'),locale+path)
   }
   const bottom=s.split('id="download"')[1].split('</main>')[0]
   assert.ok((pal?bottom.includes('SwordAndFairy.exe'):bottom.includes(name.slice(0,-3)))&&bottom.includes('<code class="checksum">'+digest+'</code>'),path)
   assert.ok(bottom.includes(urls[0])&&bottom.includes(pal?'完整解压':'全部解压'),path)
   assert.ok(s.indexOf('id="faq"')>0&&s.indexOf('id="download"')>s.indexOf('id="faq"'))
   assert.doesNotMatch(bottom,/<section\b/)
   assert.equal((s.match(/href="#download"/g)||[]).length,2)
   assert.ok(bottom.indexOf('data-h5=') > 0 && bottom.indexOf('data-h5=') < bottom.indexOf('data-windows='))
   assert.doesNotMatch(bottom,/H5 · 即将开放|data-h5=[^>]*disabled/)
   assert.doesNotMatch(bottom,/\.apk|\.ipa|sandbox\.js|data-nf-action/)
 }else{
   assert.doesNotMatch(s,/releases\/download|data-windows=/)
   for(const slug of Object.keys(builds)){
     const hero=s.split('data-game="'+slug.slice(0,-1)+'"')[1].split('</article>')[0]
     assert.ok(hero.includes('href="'+slug+'#download"'),slug)
     assert.ok(s.split('id="download"')[1].includes('href="'+slug+'#download"'))
   }
   assert.match(s,/<a [^>]*data-active-download[^>]*>/)
 }
 for(const token of ['id="download"','data-tip','data-web-vip','offers.js','windows.css','wallet-client.js'])assert.ok(s.includes(token),path+token)
 assert.match(read("docs/classics/offers.js"),/每次打赏送 999 枚小游戏币和 24 小时全站 VIP 体验/)
 assert.match(s,/Windows 完整版永久免费/)
 assert.match(s,/brand\/nanofun\.svg/)
 assert.doesNotMatch(s,/60\s*分钟|每个存档累计|立即试玩|\/play\/|\/downloads\/|\.pck|\.wasm|\.rar|\.7z|\.ipa/)
 for(const [,ref] of s.matchAll(/(?:href|src|data-src)="([^"]+)"/g)){
  if(ref.startsWith('#')){assert.ok(s.includes('id="'+ref.slice(1)+'"'));continue}
  const u=new URL(ref,'https://nanofungames.com/classics/'+path)
  if(u.hostname==='nanofungames.com')assert.ok(fs.existsSync('docs'+u.pathname),ref)
 }
 }
 for(const f of ['index.html','wallet-client.js','arcade.js','i18n.js','classic-entry.js','classic-entry.css','sitemap.xml','help.html'])assert.equal(read('dist/'+f),read('docs/'+f))
 const live=read('docs/index.html')
 const entry=read('docs/classic-entry.js')
 assert.ok(entry.includes('href="${link}${dir}/"')&&entry.includes("+'classics/'"))
 assert.doesNotMatch(entry,/index\.html/)
 assert.doesNotMatch(live,/50 枚能量|年度 VIP|年度通行证/)
 assert.match(live,/初代支持者/)
 assert.match(live,/9\.99 USD \/ 月/)
})
test('Classic play and download shortcuts stay paired and localized on each slide, card and feature',()=>{
 for(const locale of ['', 'en/', 'ja/', 'zh-hant/']){
  const root='docs/'+locale+'classics/'
  const hub=read(root+'index.html')
  const header=page=>page.match(/<nav id="menu">([\s\S]+?)<\/nav>/)[1]
  const row=(page,cls)=>page.split('class="'+cls+'">')[1].split('</div>')[0]
  function pair(content,url,download,label){
   const links=Array.from(content.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g),m=>m[1])
   assert.deepEqual(links,[url,download],locale+label)
  }
  for(const game of ['xianjian','stoneage','crossgate','wuxia','qunxia']){
   const feature=read(root+game+'/index.html')
   const url=feature.split('data-h5="'+game+'"')[1].match(/href="([^"]+)"/)[1]
   assert.equal(url,'https://nanofun-classics-pilot.nanofungames.workers.dev/'+game+'/'+(locale?'?lang='+locale.slice(0,-1):''))
   const slide=hub.split('data-game="'+game+'"')[1].split('</article>')[0]
   const card=hub.split('class="game-route" data-game="'+game+'"')[1].split('</article>')[0]
   pair(row(slide,'ctas'),url,game+'/#download',game+' slide')
   pair(row(card,'route-links'),url,game+'/#download',game+' card')
   pair(row(feature,'ctas'),url,'#download',game+' feature')
   assert.ok(header(feature).includes('href="'+url+'">'))
   assert.ok(slide.includes('href="'+game+'/" class="more-game"'))
   if(game==='xianjian')assert.ok(header(hub).includes('href="'+url+'" data-active-play'))
  }
 }
})
test('Windows support links describe the one-time coffee gift before sign-in and leave the normal wallet intact',()=>{
 const html=read('docs/index.html').split('id="wallet-dialog"')[1].split('</dialog>')[0]
 assert.ok(html.indexOf('nf-coffee-summary')<html.indexOf('id="email-form"'))
 assert.match(html,/nf-coffee-summary[^]*?\$0\.99 USD · 一次性[^]*?打赏一次，送 999 枚小游戏币和 24 小时全站 VIP 体验。体验到期自动结束，不续费/)
 assert.match(html,/验证不会扣款/)
 assert.match(html,/nf-vip-only[^]*?\$9\.99 USD \/ 月 · 自动续费/)
 assert.match(read('docs/arcade.js'),/toggleAttribute\('data-coffee',hash==='#coffee'\)/)
 assert.match(read('docs/arcade.js'),/toggleAttribute\('data-month',hash==='#vip-month'\)/)
 assert.match(read('docs/arcade.js'),/else routeOffer\(\)/)
 assert.doesNotMatch(read('docs/classics/site.js'),/location\.assign\([^)]*#(?:coffee|vip-month)/)
 for(const name of ['coffee','vip-month'])assert.ok(read('docs/index.html').includes('data-offer="'+name+'"'))
 assert.match(read('docs/arcade.js'),/removeAttribute\('data-coffee'\)/)
})

test('Both Classics offers wait for email login and explicit confirmation, then recheck the account before checkout',async()=>{
 for(const vip of [false,true]){
   const parts=new Map()
   function element(key){
     if(!parts.has(key))parts.set(key,{
       addEventListener(k,fn){this[k]=fn},querySelector:element,querySelectorAll:()=>[],
       setAttribute(){},hasAttribute:()=>vip,replaceChildren(){},reset(){},focus(){},
       showModal(){this.open=true}
     })
     return parts.get(key)
   }
   const trigger=element('trigger'),box=element('dialog'),calls=[],redirects=[]
   let token=null
   const localStorage={getItem:()=>token,setItem:(_,v)=>{token=v}}
   const account={ok:true,player_id:'nf_00000000-1111-2222-3333-444444444444',kind:'email',checkout_ready:{vip_month:true,coins_999:true}}
   const fetcher=async (_url,{body})=>{
     const {action}=JSON.parse(body)
     calls.push(action)
     const result=action==='login'?{ok:true,token:'test-session',wallet:account}:action==='wallet'?account:{ok:true}
     return {ok:true,json:async()=>result}
   }
   const document={createElement:element,body:{appendChild(){}},querySelectorAll:()=>[trigger]}
   const window={location:{assign:u=>redirects.push(u)},NanoFunWalletClient:{createWalletClient:opts=>createWalletClient({...opts,storage:localStorage,fetcher})}}
   vm.runInNewContext(read('docs/classics/offers.js'),{document,window,localStorage})
   const open=()=>trigger.click({preventDefault(){}})
   const submit=async selector=>{
     element(selector).onsubmit({preventDefault(){}})
     await new Promise(resolve=>setImmediate(resolve))
   }
   open()
   assert.ok(box.open)
   assert.equal(element('.offer-price b').textContent,vip?'$9.99':'$0.99')
   await element('.offer-next').onclick()
   assert.equal(element('.offer-email').hidden,false)
   assert.deepEqual(calls,[])
   element('#offer-mail').value='test@example.invalid'
   await submit('.offer-email')
   assert.equal(element('.offer-code').hidden,false)
   element('#offer-otp').value='123456'
   await submit('.offer-code')
   assert.deepEqual(calls,['request_login','login'])
   assert.equal(element('.offer-buy').hidden,false)
   assert.deepEqual(redirects,[])
   token='different-session'
   await element('.offer-buy').onclick()
   assert.deepEqual(redirects,[])
   assert.equal(element('.offer-next').hidden,false)
   await element('.offer-next').onclick()
   await element('.offer-buy').onclick()
   assert.deepEqual(calls.slice(-2),['wallet','wallet'])
   assert.equal(redirects.length,1)
   const url=new URL(redirects[0])
   assert.equal(url.host,'buy.stripe.com')
   assert.equal(url.pathname,vip?'/28E28q7kH0vD3m3aQif7i06':'/aFa9AS48v0vD4q72jMf7i02')
   assert.equal(url.searchParams.get('client_reference_id'),account.player_id)
   open()
   await element('.offer-next').onclick()
   account.checkout_ready[vip?'vip_month':'coins_999']=false
   await element('.offer-buy').onclick()
   assert.equal(redirects.length,1)
   assert.equal(element('.offer-buy').hidden,true)
 }
})

test('Coffee explains both benefits on every localized home, topic and checkout',()=>{
 for(const lang of ['', 'en/', 'ja/', 'zh-hant/']){
  const root='docs/'+lang
  for(const file of ['index.html','classics/offers.js',...['','stoneage/','crossgate/','qunxia/','wuxia/','xianjian/'].map(s=>'classics/'+s+'index.html')]){
   const text=read(root+file)
   assert.match(text,/999.{0,70}24.{0,40}VIP|999.{0,70}VIP.{0,12}24/,root+file)
   assert.doesNotMatch(text,/不开通 VIP|不開通 VIP|No recurring charge or VIP|VIP登録はありません/)
  }
 }
})
