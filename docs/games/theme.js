/* NanoFun original scores. Only the game iframe loads music, never its feed card. */
(() => {
  'use strict';
  const script = document.currentScript;
  const game = script.dataset.theme;
  // BPM, playback gain. Each arrangement has 32 bars in common time.
  const [tempo, volume] = {
    '2048':[82,.115], snake:[116,.13], volleyball:[108,.16],
    'drift-coast':[128,.14], swordflight:[84,.18], 'signal-breaker':[102,.235]
  }[game];
  const url = new URL('themes/'+game+'.mp3?v=1',script.src);
  const length = Math.round(128*60/tempo*44100)/44100;
  // Embedded browsers without Web Audio can still play the same file.
  if(!window.AudioContext && !window.webkitAudioContext){
    let audio, active=false, frame=0;
    function wrap(){
      if(audio.currentTime>=length+.2)audio.currentTime-=length;
      frame=requestAnimationFrame(wrap);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(!active || document.hidden){audio?.pause();return;}
      if(!audio){
        audio=new Audio(url.href);
        audio.volume=volume;
        audio.loop=true;
        audio.addEventListener('loadedmetadata',()=>{audio.currentTime=.2;},{once:true});
      }
      if(audio.paused)audio.play().catch(()=>{});
      frame=requestAnimationFrame(wrap);
    }
    function set(_,on){
      if(active!==!!on){active=!!on;sync();}
    }
    for(const event of ['pointerup','keydown']){
      window.addEventListener(event,()=>{if(active&&audio?.paused)sync();},true);
    }
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('pagehide',()=>set(null,false));
    window.NanoScore=Object.freeze({set});
    return;
  }
  let ctx, bus, buffer, source, fade, loading, started, offset=0, active=false, gone=false;
  let retryAfter=0, failures=0;
  function pause() {
    if(!source)return;
    const now=ctx.currentTime;
    offset=(offset+Math.max(0,now-started))%length;
    fade.gain.cancelScheduledValues(now);
    fade.gain.setValueAtTime(fade.gain.value,now);
    fade.gain.linearRampToValueAtTime(0,now+.038);
    source.stop(now+.04);
    source=null;
  }
  function sync() {
    if(!ctx || gone || !active || document.hidden || ctx.state!=='running')return pause();
    if(source || loading)return;
    if(!buffer) {
      if(Date.now()<retryAfter || failures>=3)return;
      loading=true;
      fetch(url).then(r=>{
        if(!r.ok)throw Error('HTTP '+r.status);
        return r.arrayBuffer();
      }).then(bytes=>ctx.decodeAudioData(bytes)).then(decoded=>{
        if(decoded.duration<length+.35)throw Error('Truncated theme');
        buffer=decoded;
        loading=false;
        sync();
      }).catch(error=>{
        loading=false;
        failures++;
        retryAfter=Date.now()+3000*failures;
        console.warn('Score unavailable',game,error);
        if(failures<3&&!gone)setTimeout(sync,3100*failures);
      });
      return;
    }
    // Encoded with 200ms of wrapped audio at BOTH ends. Never loop codec padding.
    const node=ctx.createBufferSource(), gain=ctx.createGain();
    node.buffer=buffer;
    node.loop=true;
    node.loopStart=.2;
    node.loopEnd=.2+length;
    node.connect(gain).connect(bus);
    node.onended=()=>{node.disconnect();gain.disconnect();};
    started=ctx.currentTime;
    gain.gain.setValueAtTime(0,started);
    gain.gain.linearRampToValueAtTime(volume,started+.12);
    node.start(started,node.loopStart+offset);
    source=node;
    fade=gain;
  }
  function set(context,on,destination) {
    if(!context || gone || (ctx===context && active===!!on))return;
    if(!ctx) {
      ctx=context;
      bus=destination || ctx.destination;
      ctx.addEventListener('statechange',sync);
    }
    active=!!on;
    sync();
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{gone=true;pause();});
  window.addEventListener('pageshow',()=>{gone=false;sync();});
  window.NanoScore=Object.freeze({set});
})();
