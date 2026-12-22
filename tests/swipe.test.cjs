'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {spawn}=require('node:child_process'),{once}=require('node:events'),net=require('node:net')
test('Feed assets match the static release and the preview wallet stays outside it',()=>{
 const files=['index.html','swipe.css','swipe.js','round-prompt.js',...fs.readdirSync('dist/assets/swipe').map(f=>'assets/swipe/'+f)]
 for(const file of files)assert.deepEqual(fs.readFileSync('docs/'+file),fs.readFileSync('dist/'+file),file)
 assert.ok(!fs.readFileSync('docs/index.html','utf8').includes('data-sandbox'))
 assert.ok(!fs.readFileSync('docs/wallet-client.js','utf8').includes('local-demo'))
 new vm.Script(fs.readFileSync('docs/swipe.js','utf8'))
})
test('Local feed shares comments per game, restricts deletes and isolates wallet', {timeout:12000}, async t=>{
 const socket=net.createServer().listen(0,'127.0.0.1')
 await once(socket,'listening')
 const port=socket.address().port,origin='http://127.0.0.1:'+port
 socket.close();await once(socket,'close')
 const child=spawn(process.execPath,['feed-server.mjs'],{windowsHide:true,env:{...process.env,PORT:String(port),FEED_DATA:require('node:os').tmpdir()+'/nanofun-'+require('node:crypto').randomUUID()}})
 t.after(()=>child.kill())
 await once(child.stdout,'data')
 const ctx={window:{}}
 vm.runInNewContext(await(await fetch(origin+'/wallet-client.js')).text(),ctx)
 const wallet=ctx.window.NanoFunWalletClient.createWalletClient()
 assert.equal((await wallet.start()).wallet.player_id,'local-demo')
 const url=origin+'/api/messages?game=',get=game=>fetch(url+game)
 const session=async()=> (await get('snake')).headers.get('set-cookie').split(';')[0]
 const a=await session(),b=await session()
 const post=(cookie,body)=>fetch(url+'snake',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify(body)})
 assert.equal((await post(a,{action:'post',text:'  '})).status,400)
 const page=await (await post(a,{action:'post',text:'Hello'})).json()
 assert.equal(page.total,1);assert.equal(page.items[0].mine,1)
 assert.equal((await (await get('2048')).json()).total,0)
 assert.equal((await (await get('snake')).json()).items[0].body,'Hello')
 const remove={action:'delete',id:page.items[0].id}
 assert.equal((await post(b,remove)).status,403)
 assert.equal((await (await post(a,remove)).json()).total,0)
})
