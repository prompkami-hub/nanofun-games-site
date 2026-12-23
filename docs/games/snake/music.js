/* Independent music preference, sharing the gesture-unlocked effects context. */
(() => {
  const key='nanofun.snake.music.muted.v1';
  const button=document.getElementById('music-toggle');
  let active=false, muted=false;
  try{muted=localStorage.getItem(key)==='true';}catch{}
  function sync(){
    window.NanoScore?.set(NanoSFX.context,active && !muted);
    button.textContent=muted?'音乐：关':'音乐：开';
    button.setAttribute('aria-pressed',String(!muted));
  }
  window.NanoMusic=Object.freeze({setActive(value){active=value;sync();}});
  button.addEventListener('click',()=>{
    muted=!muted;
    try{localStorage.setItem(key,String(muted));}catch{}
    if(!muted)NanoSFX.unlock();
    sync();
  });
  sync();
})();
