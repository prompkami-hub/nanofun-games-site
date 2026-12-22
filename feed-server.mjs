// Same-origin local preview. The database lives outside the public site and the repository.
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomUUID} from 'node:crypto';
import {readFile,stat,mkdir} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {join,resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {homedir} from 'node:os';
const port=Number(process.env.PORT||4377),origin='http://127.0.0.1:'+port;
const dir=process.env.FEED_DATA||join(homedir(),'.nanofun','swipe-preview');
await mkdir(dir,{recursive:true});
const db=new DatabaseSync(join(dir,'feed.db'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY,game TEXT,owner TEXT,body TEXT,created INTEGER,hidden INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS recent ON messages(game,hidden,id);
CREATE TABLE IF NOT EXISTS flags(id INTEGER,owner TEXT,PRIMARY KEY(id,owner));`);
const root=fileURLToPath(new URL('./docs/',import.meta.url));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.mp4':'video/mp4','.mp3':'audio/mpeg','.ttf':'font/ttf','.json':'application/json'};
const games=['2048','snake','drift-coast','signal-breaker','swordflight','volleyball'];
function respond(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
const rate=new Map();
async function comments(req,res,url){
  const game=url.searchParams.get('game');
  if(!games.includes(game))return respond(res,400,{error:'game'});
  let owner=/\bnf_local=([0-9a-f-]{36})\b/.exec(req.headers.cookie||'')?.[1];
  if(!owner){owner=randomUUID();res.setHeader('Set-Cookie','nf_local='+owner+'; HttpOnly; SameSite=Strict; Path=/api/; Max-Age=31536000')}
  if(req.method!=='GET'){
    if(req.headers.origin!==origin||req.headers['content-type']!=='application/json'||req.method!=='POST')return respond(res,403,{error:'origin'});
    let data='';req.setEncoding('utf8');for await(const c of req){data+=c;if(data.length>4096)return respond(res,413,{error:'size'})}
    let body;try{body=JSON.parse(data)}catch{return respond(res,400,{error:'format'})}
    const id=Number(body?.id),now=Date.now()
    if(body?.action==='post'){
      let text=typeof body.text==='string'?body.text.normalize().trim().replace(/[\x00-\x09\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,''):''
      if(!text.trim()||[...text].length>240)return respond(res,400,{error:'size'});
      if(now-(rate.get(owner)||0)<1600||db.prepare('SELECT count(*) AS n FROM messages WHERE owner=? AND created>?').get(owner,now-60000).n>=8)return respond(res,429,{error:'rate'})
      rate.set(owner,now)
      db.prepare('INSERT INTO messages(game,owner,body,created) VALUES(?,?,?,?)').run(game,owner,text,now)
    }else if(body?.action==='delete'&&Number.isSafeInteger(id)){
      if(!db.prepare("UPDATE messages SET hidden=1,body='' WHERE game=? AND id=? AND owner=?").run(game,id,owner).changes)return respond(res,403,{error:'owner'})
    }else if(body?.action==='report'&&Number.isSafeInteger(id)){
      db.prepare('INSERT OR IGNORE INTO flags SELECT id,? FROM messages WHERE id=? AND game=? AND owner<>?').run(owner,id,game,owner)
      db.prepare('UPDATE messages SET hidden=1 WHERE id=? AND (SELECT count(*) FROM flags WHERE id=?)>=3').run(id,id)
    }else return respond(res,400,{error:'action'})
  }
  const before=Number(url.searchParams.get('before'))||Number.MAX_SAFE_INTEGER
  const filter=' FROM messages m WHERE game=? AND hidden=0 AND NOT EXISTS (SELECT 1 FROM flags f WHERE f.id=m.id AND f.owner=?)'
  const total=db.prepare('SELECT count(*) AS n'+filter).get(game,owner).n
  const items=db.prepare('SELECT id,body,created,owner=? AS mine'+filter+' AND id<? ORDER BY id DESC LIMIT 31').all(owner,game,owner,before)
  return respond(res,200,{total,items:items.slice(0,30),more:items.length>30})
}
// Isolate play tests from the real wallet service and from shopping.
const demo=`window.NanoFunWalletClient={createWalletClient:()=>{const session={player_id:'local-demo',kind:'guest',coins:99,is_vip:true,mail_ready:false,checkout_ready:{}};
return {guest:async()=>session,refresh:async()=>session,logout(){},start:async()=>({wallet:session})}}};`
const server=http.createServer(async(req,res)=>{
 try{
   if(req.headers.host!=='127.0.0.1:'+port)return respond(res,403,{error:'host'})
   const url=new URL(req.url,origin),p=decodeURIComponent(url.pathname)
   res.setHeader('X-Content-Type-Options','nosniff')
   if(p==='/api/messages')return await comments(req,res,url)
   if(!['GET','HEAD'].includes(req.method))return respond(res,405,{error:'method'})
   if(p==='/wallet-client.js'){res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'});res.end(demo);return}
   const file=resolve(root,'.'+p+(p.endsWith('/')?'index.html':''))
   if(!file.startsWith(root)||p.includes('\\')||p.includes(':'))return respond(res,403,{error:'path'})
   const info=await stat(file);if(!info.isFile())throw Error()
   res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream')
   res.setHeader('Cache-Control','no-cache')
   if(file===join(root,'index.html')){let html=await readFile(file,'utf8');res.end(html.replace('<body>','<body data-sandbox>'));return}
   let a=0,b=info.size-1;const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
   if(range){a=+range[1];if(range[2])b=Math.min(+range[2],b);if(a>b){res.writeHead(416).end();return}
    res.statusCode=206;res.setHeader('Content-Range','bytes '+a+'-'+b+'/'+info.size)}
   res.setHeader('Accept-Ranges','bytes');res.setHeader('Content-Length',b-a+1);
   if(req.method==='HEAD'){res.end();return}
   const stream=createReadStream(file,{start:a,end:b});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res)
 }catch{if(!res.headersSent)respond(res,404,{error:'unavailable'});else res.destroy()}
})
server.listen(port,'127.0.0.1',()=>console.log(origin))
