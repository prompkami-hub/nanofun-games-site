'use strict'
const $ = (s,ctx=document)=>ctx.querySelector(s)
const $$ = (s,ctx=document)=>[...ctx.querySelectorAll(s)]
const on = (s,fn)=>$$(s).forEach(el=>el.addEventListener('click',e=>fn(el,e)))
const pressed = (s,current)=>$$(s).forEach(el=>el.setAttribute('aria-pressed',String(el===current)))
const home = document.body.classList.contains('home')
const slides = $$('.slide')
let selected=slides.findIndex(slide=>slide.classList.contains('on'))
function series(key) {
  // The header follows the game selected in the hero or the gallery.
  const slide = $('.slide[data-game="'+key+'"]')
  $('[data-active-download]').href=slide.querySelector('a[href$="#download"]').href
  $('[data-active-play]').href=slide.querySelector('[data-web-play]').href
  $$('[data-series]').forEach(el=>el.hidden=el.dataset.series!==key)
  pressed('[data-series-btn]',$(`[data-series-btn="${key}"]`))
}
function change(i){
  if(!home)return
  selected=(i+slides.length)%slides.length
  const theme=slides[selected].dataset.game
  document.body.dataset.theme=theme
  slides.forEach((el,k)=>{
    el.inert=k!==selected
    el.classList.toggle('on',selected===k)
  })
  $('.number b').textContent='0'+(selected+1)
  pressed('[data-pick]',$(`[data-pick="${selected}"]`))
  series(theme)
}
if(home){
  try{
    const slide=sessionStorage.getItem('nf-classics-language-slide')
    sessionStorage.removeItem('nf-classics-language-slide')
    const restored=slides.findIndex(s=>s.dataset.game===slide)
    if(restored>=0)selected=restored
  }catch{}
  change(Math.max(0,selected))
  on('[data-pick]',el=>change(+el.dataset.pick))
  on('[data-series-btn]',el=>change(slides.findIndex(s=>s.dataset.game===el.dataset.seriesBtn)))
  on('[data-step]',el=>change(selected+Number(el.dataset.step)))
  const gesture=$('.hero')
  let start
  gesture.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  gesture.addEventListener('touchend',e=>{
    if(!start)return
    const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*2)change(selected-Math.sign(dx))
    start=null
  },{passive:true})
}
const head=$('header'), burger=$('.burger')
const languageMenu=$('.nf-languages')
function updateLanguageLinks(){
  if(!languageMenu)return
  const hash=location.hash
  for(const a of $$('a',languageMenu))a.hash=/^#[a-z-]+$/.test(hash)&&document.getElementById(hash.slice(1))?hash:''
}
updateLanguageLinks()
window.addEventListener('hashchange',updateLanguageLinks)
languageMenu?.addEventListener('click',event=>{
  if(!home||!event.target.closest('a')||event.metaKey||event.ctrlKey||event.shiftKey)return
  try{sessionStorage.setItem('nf-classics-language-slide',slides[selected].dataset.game)}catch{}
})
document.addEventListener('click',e=>{
  if(languageMenu&&!languageMenu.contains(e.target))languageMenu.open=false
})
languageMenu?.addEventListener('keydown',e=>{
  if(e.key==='Escape'){languageMenu.open=false;$('summary',languageMenu).focus()}
})
function toggleMenu(open){
  burger.setAttribute('aria-expanded',String(open))
  head.classList.toggle('opened',open)
}
burger.addEventListener('click',()=>toggleMenu(!head.classList.contains('opened')))
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleMenu(false)})
const links=$$('nav a[href^="#"]').map(a=>[a,$(a.hash)])
if(home)links.sort((a,b)=>a[1].offsetTop-b[1].offsetTop)
function mark(){
  head.classList.toggle('moved',scrollY>12)
  let current=links.filter(([,el])=>el.getBoundingClientRect().top<=innerHeight*.38).at(-1)
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4) current=links.at(-1)
  links.forEach(([a])=>a.classList.toggle('here',a===current?.[0]))
}
window.addEventListener('scroll',mark,{passive:true})
window.addEventListener('resize',mark)
mark()
const range=$('input[type="range"]')
if (range) {
 const split=()=>$('.compare').style.setProperty('--pos',range.value+'%')
 range.addEventListener('input',split)
 on('[data-compare]',el=>{
    pressed('[data-compare]',el)
    $$('.pair').forEach((p,i)=>p.hidden=i!==Number(el.dataset.compare))
    range.value='50'
    split()
 })
}
const box=$('#artbox')
let collection=[], frame=0
function showImage(index){
 frame=(index+collection.length)%collection.length
 const {src,caption,source,link}=collection[frame].dataset
 const img=$('img',box),ref=$('a',box)
 img.src=src
 img.alt=caption
 $('strong',box).textContent=caption
 $('small',box).textContent=`${frame+1} / ${collection.length}`
 ref.textContent=source+(link?' ↗':'')
 if(link) ref.href=link
 else ref.removeAttribute('href')
}
on('.zoom',el=>{
  collection=$$('[data-group="'+el.dataset.group+'"]').filter(b=>!b.classList.contains('showart')&&!b.closest('[hidden]'))
  showImage(collection.findIndex(b=>b.dataset.src===el.dataset.src))
  box.showModal()
})
on('[data-imgstep]',el=>showImage(frame+Number(el.dataset.imgstep)))

on('[data-close]',el=>el.closest('dialog').close())
on('#artbox',(el,e)=>{
 if(e.target===el){
 const {left,top,right,bottom}=el.getBoundingClientRect()
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)el.close()
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')toggleMenu(false)
 if(document.querySelector('#nf-offer[open]'))return
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea'))return
 const direction=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!direction)return
 if(box.open)showImage(frame+direction)
 else if(home&&scrollY<innerHeight*.5)change(selected+direction)
})
