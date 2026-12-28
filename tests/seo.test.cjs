const {test}=require('node:test')
const fs=require('node:fs'),assert=require('node:assert/strict')
const {pages,languages}=require('../scripts/seo/config.cjs')
const root='https://nanofungames.com/', read=f=>fs.readFileSync('docs/'+f,'utf8')
const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
const esc=s=>s.replaceAll('&','&amp;')
test('The sitemap lists all crawlable games and has no duplicate, fragment, tracking or file URLs',()=>{
 assert.equal(new Set(urls).size,urls.length)
 assert.ok(urls.includes(root+'swordflight.html'))
 assert.ok(read('robots.txt').includes('Sitemap: '+root+'sitemap.xml'))
 for(const url of urls){
  assert.ok(url.startsWith(root))
  assert.doesNotMatch(url,/#|\?|\/index\.html|\.zip|\.apk|\.ipa/)
  const path=url.slice(root.length)+(url.endsWith('/')?'index.html':'')
  assert.ok(read(path).includes(`rel="canonical" href="${url}"`),url)
 }
})
const titles=new Set(),descs=new Set()
for(const [i,[lang,code,,dir]] of languages.entries()){
 for(const [slug,page] of Object.entries(pages)){
  const f=dir+slug+'index.html',url=root+dir+slug
  test('Indexable localized page with valid assets, navigation and graph: '+f,()=>{
    const html=read(f)
    assert.ok(urls.includes(url))
    assert.ok(html.includes('<html lang="'+lang+'"'))
    assert.equal((html.match(/<title>/g)||[]).length,1)
    assert.equal((html.match(/<h1\b/g)||[]).length,1)
    assert.ok(html.includes('<title>'+esc(page.title[i])+'</title>'))
    assert.ok(html.includes('<meta name="description" content="'+esc(page.desc[i])+'">'))
    assert.ok(!titles.has(page.title[i])&&!descs.has(page.desc[i]))
    titles.add(page.title[i]);descs.add(page.desc[i])
    assert.ok(html.includes('content="index,follow,max-image-preview:large"'))
    assert.doesNotMatch(html,/noindex|localhost|127\.0\.0\.1|__PRIVATE__|\.apk\b|\.aab\b|\.ipa\b/i)
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1)
    for(const [,c,,d] of [...languages,[null,'x-default',null,'']]){
      assert.ok(html.includes(`<link rel="alternate" hreflang="${c}" href="${root+d+slug}">`))
    }
    assert.ok(html.includes('property="og:url" content="'+url+'"'))
    assert.ok(html.includes('name="twitter:image" content="'+root+page.image+'"'))
    assert.ok(fs.existsSync('docs/'+page.image))
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph']
    assert.ok(graph.find(g=>g['@id']===url+'#page'&&g.inLanguage===code))
    if(page.original){
      const game=graph.find(g=>g['@type']==='VideoGame')
      assert.ok(html.includes('href="'+game.downloadUrl+'"'))
      assert.equal(game.offers.price,0)
      assert.equal((html.match(/href="[^"]+\.zip"/g)||[]).length,slug.endsWith("xianjian/")?2:1)
      const route=slug.split('/')[1]
      const suffix=dir?'?lang='+dir.slice(0,-1):''
      const start=html.split('id="download"')[1].match(/<a [^>]*data-h5="([^"]+)"[^>]*href="([^"]+)"[^>]*>/g)
      assert.equal(start?.length,1)
      assert.ok(start[0].includes('data-h5="'+route+'"'))
      assert.ok(start[0].includes('href="https://nanofun-classics-pilot.nanofungames.workers.dev/'+route+'/'+suffix+'"'))
      assert.doesNotMatch(start[0],/disabled|target="_blank"/)
      assert.equal(html.match(/href="#download"/g).length,2)
      assert.ok(html.indexOf('id="download"')>html.indexOf('id="faq"'))
    }else assert.equal(graph.find(g=>g['@type']==='CollectionPage').mainEntity.itemListElement.length,5)
    if(!slug)assert.equal(html,fs.readFileSync('dist/'+f,'utf8'))
    for(const [,ref] of html.matchAll(/\s(?:src|href|data-src)="([^"]+)"/g)){
       const local=new URL(ref,url)
       if(local.origin+'/'!==root)continue
       const path=local.pathname.slice(1)+(local.pathname.endsWith('/')?'index.html':'')
       assert.ok(fs.existsSync('docs/'+path),ref)
       if(local.hash&&local.pathname===new URL(url).pathname&&slug)assert.ok(html.includes('id="'+local.hash.slice(1)+'"'),ref)
    }
  })
 }
}
