// Run from the repository root after build-i18n.cjs. The simplified pages are the source.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {languages,pages}=require('./config.cjs'),words=require('./copy.json'),{translate}=require('../../dist/i18n.js')
const origin='https://nanofungames.com/',keys=Object.keys(pages),games=keys.slice(2)
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
function write(f,s){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const ld=x=>`<script type="application/ld+json">${json({'@context':'https://schema.org',...x})}</script>`
const rootGraph=JSON.parse(read('dist/index.html').match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'].filter(x=>['WebSite','Organization'].includes(x['@type']))
function SEO(k,i,body){
 const [lang,code,locale,dir]=languages[i],page=pages[k],url=origin+dir+k,title=page.title[i],description=page.desc[i],image=origin+page.image
 const alt=languages.map((row,n)=>`<link rel="alternate" hreflang="${row[1]}" href="${origin+row[3]+k}">`+(i===n?'':`<meta property="og:locale:alternate" content="${row[2]}">`))
 alt.push(`<link rel="alternate" hreflang="x-default" href="${origin+k}">`)
 const graph=k?[]:[...rootGraph]
 const collection=page.original===undefined
 const entry={'@type':collection?'CollectionPage':'WebPage','@id':url+'#page',url,name:title,description,inLanguage:code,image,isPartOf:{'@id':origin+'#website'}}
 if(k){
  const trail=['','classics/',...(collection?[]:[k])]
  entry.breadcrumb={'@id':url+'#breadcrumb'}
  graph.push({'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:trail.map((sub,j)=>({'@type':'ListItem',position:j+1,name:pages[sub].name[i],item:origin+dir+sub}))})
 }
 if(collection){
  entry.mainEntity={'@type':'ItemList',name:'NanoFun Classics',itemListElement:games.map((sub,j)=>({'@type':'ListItem',position:j+1,name:pages[sub].name[i],url:origin+dir+sub}))}
 }else{
  const zip=body.match(/href="(https:\/\/github\.com\/[^"]+?\.zip)"/)[1]
  entry.mainEntity={'@id':url+'#game'}
  graph.push({'@type':'VideoGame','@id':url+'#game',name:page.name[i],alternateName:[...new Set(page.name.filter(n=>n!==page.name[i]))],url,description,image,gamePlatform:'PC',operatingSystem:'Windows x64',playMode:'https://schema.org/SinglePlayer',applicationCategory:'GameApplication',inLanguage:'zh',softwareVersion:zip.match(/-v([\d.]+)\.zip$/)[1],downloadUrl:zip,offers:{'@type':'Offer',price:0,priceCurrency:'USD',url:url+'#download'}})
 }
 graph.push(entry)
 const tags=Object.entries({'og:type':'website','og:site_name':k?'NanoFun Classics':'NanoFun Games','og:locale':locale,'og:title':title,'og:description':description,'og:url':url,'og:image':image,'og:image:alt':page.name[i],'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image}).map(([name,value])=>`<meta ${name.startsWith('og:')?'property':'name'}="${name}" content="${escape(value)}">`)
 return [`<title>${escape(title)}</title>`,`<meta name="description" content="${escape(description)}">`,'<meta name="robots" content="index,follow,max-image-preview:large">',`<link rel="canonical" href="${url}">`,...alt,...tags,ld({'@graph':graph})].join('\n')
}
const marker=/(?:\n)?<!-- NF LOCAL -->[^]*?<!-- END LOCAL -->/g
const inject=s=>'\n<!-- NF LOCAL -->'+s+'<!-- END LOCAL -->'
function clean(s){
 return s.replace(marker,'').replace(/<html [^>]*>/,'<html lang="zh-CN">').replace(/<head>[^]*?<\/head>/,head=>head.replace(/<title>[^]*?<\/title>|<meta (?:name|property)="(?:robots|description|twitter:[^"]*|og:[^"]*)"[^>]*>|<link rel="(?:canonical|alternate)"[^>]*>|<script type="application\/ld\+json">[^]*?<\/script>/g,'').replace(/\n+/g,'\n').replace(/\n<\/head>/,'</head>'))
}
function renderText(html,fn){
 return html.split(/(<[^>]+>)/).map(part=>part.startsWith('<')?part.replace(/((?:aria-label|title|alt|data-caption|data-source|placeholder)=")([^"]*)"/g,(_,a,t)=>a+fn(t)+'"'):fn(part)).join('')
}
function mainText(text,lang){
 if(!text.trim()||!/\p{Script=Han}/u.test(text))return text
 if(text==='中文'||text==='日本語'||text==='繁體中文'||text==='简体中文')return text
 if(text==='语言')return {'ja':'言語',en:'Language','zh-Hant':'語言'}[lang]
 if(text==='Auto · 自动')return lang==='en'?'Auto':lang==='ja'?'自動':'自動'
 return translate(text,lang)
}
function gameText(text,i){
 const trimmed=text.trim()
 if(!trimmed||!/\p{Script=Han}/u.test(trimmed))return text
 const translation=words[trimmed]?.[i-1]
 assert(translation,'Add a translation for '+trimmed)
 return text.replace(trimmed,()=>escape(translation))
}
function localizedOffers(i){
 const l=languages[i]
 let js=read('docs/classics/offers.js')
 const keys=Object.keys(words).filter(key=>js.includes(key)).sort((a,b)=>b.length-a.length)
 js=js.replace(new RegExp(keys.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),match=>words[match][i-1])
 js=js.replace('/?lang=zh-CN#','/'+l[3]+'#')
 new (require('node:vm').Script)(js)
 write('docs/'+l[3]+'classics/offers.js',js)
}
const source=Object.fromEntries(keys.map(k=>[k,clean(read((k?'docs/':'dist/')+k+'index.html'))]))
for(const [i,[lang,code,locale,dir,display,label]] of languages.entries()){
 if(i)localizedOffers(i)
 for(const k of keys){
  const [head,body]=source[k].split('</head>')
  let layout=head.replace('<html lang="zh-CN">',`<html lang="${lang}"${i&&!k?' data-page-lang="'+lang+'"':''}>`)
  const links=languages.map(([l,c,,d,text],j)=>`<a lang="${l}" hreflang="${c}" href="/${d+k}"${i===j?' aria-current="page"':''}>${text}</a>`).join('')
  let content=body
  if(k){
   if(i){
    content=renderText(content,t=>gameText(t,i))
    const assets=t=>t.replace(/((?:href|src|data-src)=")(?:\.\.\/)?(assets\/[^"]+|(?:style|web-vip|qunxia|windows|site|locales)\.(?:css|js)[^"]*)"/g,'$1/classics/$2"')
    layout=assets(layout)
    content=assets(content).replaceAll('href="/?lang=zh-CN"',`href="/${dir}"`)
    if(i===1){
     content=content.replace(/<div class="subtitle">(?:StoneAge New Era|CROSSGATE my Era|Monster &(?:amp;)? Wuxia)<\/div>/gi,'<div class="subtitle">Windows · Single player</div>')
     content=content.replaceAll('Monster &amp; Wuxia · Single-player remake','Huanling Youxia · Single player')
    }
   }
   layout=layout.replace('site.js?v=play101','site.js?v=seo1').replace('offers.js?v=play101','offers.js?v=seo1')
   layout+=inject('<link rel="stylesheet" href="/classics/locales.css?v=seo1">')
   const switcher=`<details class="nf-languages"><summary aria-label="${label} · ${display}"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M2 12h20"/></svg><span>${['简','EN','日','繁'][i]}</span></summary><div>${links}</div></details>`
   content=content.replace('</nav>',()=>'</nav>'+inject(switcher))
  }else{
   layout=layout.replace(/(swipe|arcade|classic-entry|i18n)\.js\?v=[\w-]+/g,'$1.js?v=seo1')
   content=content.replace('<option value="zh-CN">中文</option>','<option value="zh-CN">简体中文</option><option value="zh-Hant">繁體中文</option>')
   if(i){
    const rootAssets=s=>s.replace(/((?:href|src)=")(?!https?:|mailto:|#|\/|\.\/|classics\/)([^"]+)"/g,'$1/$2"')
    layout=rootAssets(layout)
    content=renderText(rootAssets(content),s=>mainText(s,lang))
   }
   const list=games.map(sub=>`<a href="/${dir+sub}">${escape(pages[sub].name[i])}</a>`).join(' · ')
   const about=`<section class="nf-games-index" translate="no"><h2><a href="/${dir}classics/">NanoFun Classics</a></h2><p>${escape(pages['classics/'].desc[i])}</p><p>${list}</p><div aria-label="${label}">${links}</div></section>`
   content=content.replace('</main>',()=>inject(about)+'</main>')
   layout+=inject('<link rel="stylesheet" href="/classics/locales.css?v=seo1">')
  }
  const html=layout+inject(SEO(k,i,content))+'</head>'+content
  write('docs/'+dir+k+'index.html',html)
  if(!k)write('dist/'+dir+'index.html',html)
 }
}
const names=[...languages.flatMap(l=>keys.map(k=>l[3]+k)),...['2048','snake','volleyball','drift-coast','signal-breaker','swordflight','help','privacy'].map(f=>f+'.html')]
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+names.map(f=>`  <url><loc>${origin+f}</loc></url>`).join('\n')+'\n</urlset>\n'
for(const dir of ['docs','dist'])write(dir+'/sitemap.xml',sitemap)
console.log('Built',keys.length*languages.length,'localized pages and',names.length,'sitemap entries')
