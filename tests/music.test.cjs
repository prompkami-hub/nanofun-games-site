const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const base=path.join(__dirname,'../docs/games');
const code=fs.readFileSync(path.join(base,'theme.js'),'utf8');
const games=['2048','snake','swordflight','drift-coast','signal-breaker','volleyball'];
const flush=()=>new Promise(resolve=>setImmediate(resolve));

for(const game of games)test('Theme lifecycle and release asset: '+game,async()=>{
  const folder=game==='volleyball'?'pikachu-volleyball':game;
  const html=fs.readFileSync(path.join(base,folder,'index.html'),'utf8');
  assert.ok(html.includes('data-theme="'+game+'"'));
  const nodes=[],urls=[],events={};
  const listen=(name,fn)=>{events[name]=fn;};
  const document={currentScript:{src:'https://example.org/games/theme.js',dataset:{theme:game}},hidden:false,addEventListener:listen};
  const window={AudioContext:class {},addEventListener:listen};
  let release;
  const ctx={
    state:'running',currentTime:0,addEventListener:listen,destination:{},
    decodeAudioData:()=>new Promise(resolve=>{release=resolve;}),
    createBufferSource(){
      const node={connect:g=>g,start(t,at){this.offset=at;},stop(){this.stopped=true;}};
      nodes.push(node);return node;
    },
    createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},connect(){}};}
  };
  vm.runInNewContext(code,{window,document,URL,console,fetch:async url=>{
    urls.push(url.pathname);
    return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};
  }});
  const {set}=window.NanoScore;
  set(ctx,false);assert.equal(urls.length,0);
  set(ctx,true);set(ctx,true);await flush();
  set(ctx,false);release({duration:100});await flush();
  assert.equal(nodes.length,0,'a late decode cannot start a paused round');
  set(ctx,true);set(ctx,true);
  assert.deepEqual(urls,['/games/themes/'+game+'.mp3']);
  assert.ok(fs.statSync(path.join(base,'themes',game+'.mp3')).size>1000000);
  assert.equal(nodes.length,1);
  const [first]=nodes;
  assert.ok(first.loop && first.loopEnd-first.loopStart>=60);
  ctx.currentTime=first.loopEnd-first.loopStart+1.5;
  document.hidden=true;events.visibilitychange();
  assert.ok(first.stopped);
  document.hidden=false;events.visibilitychange();
  assert.ok(Math.abs(nodes[1].offset-1.7)<.001);
  events.pagehide();assert.ok(nodes[1].stopped);
});
