// The arcade rebuilds the navigation tree after a language change.
;(()=>{
 const root=document.getElementById('nf')
 if(!root)return
 const crest=`<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="m2 6 5.4 4L12 3l4.6 7L22 6l-2.6 11H4.6zM5 21h14"/><path d="m12 10 .8 1.3L12 13l-.8-1.7z" fill="currentColor"/></svg>`
 const arrow=`<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>`
 const games=[['stoneage','石器时代','StoneAge','art1.webp'],['crossgate','魔力宝贝','Cross Gate','art0.webp'],['wuxia','幻灵游侠','Monster & Wuxia','art1.webp'],['qunxia','金庸群侠传','Heroes of Jin Yong','cover.webp']]
 const compact=matchMedia('(max-width:940px),(max-height:560px)')
 function syncTargets(){
  const ribbon=root.querySelector('.classics-ribbon')
  if(!ribbon)return
  ribbon.querySelector('.classics-games').inert=compact.matches
  ribbon.querySelector('.classics-brand').inert=compact.matches
 }
 compact.addEventListener('change',syncTargets)
 function mount(){
  const center=root.querySelector('.nf-center')
  if(!center||center.querySelector('.classics-ribbon'))return
  const cn=window.NanoI18n?.lang==='zh-CN'
  const link='classics/index.html'
  const nav=`<a href="${link}" class="nf-menu to-classics" aria-label="${cn?'打开 NanoFun Classics 经典专区':'Open NanoFun Classics'}">${crest}<span>${cn?'经典专区':'Classics'}</span></a>`
  root.querySelector('.nf-side [data-act="discover"]')?.insertAdjacentHTML('afterend',nav)
  root.querySelector('.cream-dock [data-act="library"]')?.insertAdjacentHTML('afterend',nav)
  const main=document.createElement('div')
  main.className='arcade-stack'
  main.innerHTML=`<section class="classics-ribbon" aria-label="NanoFun Classics" translate="no">
    <a href="${link}" class="classics-brand"><img src="classics/assets/crest.svg" alt=""><span><strong>NanoFun <em>Classics</em></strong><small>${cn?'经典游戏 · 单机重制':'Classic RPGs · Single player'}</small></span></a>
    <div class="classics-games">${games.map(([dir,name,en,pic])=>`<a href="classics/${dir}/index.html" class="wall-${dir}" aria-label="${cn?name+'专题':en}"><img src="classics/assets/${dir}/${pic}" alt=""><b>${cn?name:en}</b></a>`).join('')}</div>
    <a class="classics-go" href="${link}" aria-label="${cn?'进入经典专区':'Explore NanoFun Classics'}"><span>${cn?'进入专区':'Explore'}</span>${arrow}</a>
  </section>`
  const stage=center.querySelector('#nf-stage')
  center.prepend(main)
  main.append(stage)
  syncTargets()
 }
 new MutationObserver(mount).observe(root,{childList:true})
 mount()
})()
