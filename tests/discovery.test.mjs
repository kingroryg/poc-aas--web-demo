import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { buildTarget, discoveryFiles } from '../src/discovery.mjs'
import { layout } from '../src/layout.mjs'
import { renderFAQ } from '../src/faq.mjs'

const pages={overview:'',standard:'standard/',contributors:'contributors/',faq:'faq/'}
const files=['sitemap.xml','robots.txt','llms.txt']

test('FAQ JSON-LD preserves literal code, quotes and link text in a single script',()=>{
  const question='Can a record contain "</script>"?'
  const answer='**Yes.** See [the example](example.md) with `</script>` &amp; `<sample>`.'
  const {content,structuredData}=renderFAQ([{number:1,question,answer}])
  const html=layout('faq',content,{...buildTarget([]),pageURL:'https://example.org/faq/',structuredData})
  const block=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]
  assert.ok(!block.includes('<'))
  const [item]=JSON.parse(block).mainEntity
  assert.equal(item.name,question)
  assert.equal(item.acceptedAnswer.text,'Yes. See the example with </script> & <sample>.')
})

test('Pages defaults to a public demo with noindex in the initial HTML',()=>{
  const demo=buildTarget([])
  assert.equal(demo.output,'dist')
  assert.equal(demo.launch,false)
  for(const path of Object.values(pages)){
    const head=readFileSync('dist/'+path+'index.html','utf8').split('</head>')[0]
    assert.match(head,/<meta name="robots" content="noindex">/)
    assert.doesNotMatch(head,/rel="canonical"/)
  }
  for(const file of files) assert.equal(existsSync('dist/'+file),false)
})

test('launch requires an explicit HTTPS root for robots.txt',()=>{
  for(const value of ['', 'http://example.com/', 'https://example.com/path/', 'https://example.com/?test']){
    assert.throws(()=>buildTarget(['--launch',value]),/HTTPS site root/)
  }
  assert.throws(()=>buildTarget(['--launch']),/HTTPS site root/)
})

test('launch uses the supplied domain for sharing, the sitemap and both guides',()=>{
  const origin='https://proof-of-control.example'
  const launch=buildTarget(['--launch',origin])
  assert.equal(launch.output,'dist-launch')
  const urls={}
  for(const [id,path] of Object.entries(pages)){
    const pageURL=origin+'/'+path
    urls[id]=pageURL
    const html=layout(id,'',{...launch,pageURL})
    assert.doesNotMatch(html,/noindex|smunshi\.net/)
    assert.ok(html.includes('property="og:url" content="'+pageURL+'"'))
    assert.ok(html.includes('property="og:image" content="'+origin+'/proof-of-control.png'))
  }
  const generated=discoveryFiles(urls)
  assert.deepEqual(Object.keys(generated).sort(),[...files].sort())
  const addresses=[...generated['sitemap.xml'].matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  assert.deepEqual(addresses,Object.values(urls))
  assert.equal(generated['robots.txt'],'User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n')
  for(const url of addresses) assert.ok(generated['llms.txt'].includes(']('+url+')'))
  assert.doesNotMatch(Object.values(generated).join(''),/smunshi\.net|undefined/)
})
