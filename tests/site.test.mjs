import { before, after, test } from 'node:test'
import assert from 'node:assert/strict'
import { hash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { AxeBuilder } from '@axe-core/playwright'
import { createServer } from 'vite'
import { parseFAQ } from '../src/faq.mjs'

let server, browser, page, url
const errors=[]
const routes=['','standard/','contributors/','faq/']
const visit = async (path='',width=1340) => {
  await page.setViewportSize({width,height:900})
  await page.goto(url+path)
  await page.evaluate(()=>document.fonts.ready)
}

before(async()=>{
  server=await createServer({configFile:false,root:'dist',server:{host:'127.0.0.1',port:0},logLevel:'error'})
  await server.listen()
  url=server.resolvedUrls.local[0]
  browser=await chromium.launch(process.env.CHROME_PATH ?
    {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  const context=await browser.newContext({reducedMotion:'reduce'})
  page=await context.newPage()
  page.setDefaultTimeout(6500)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('response',response=>{
    if(response.status()>=400) errors.push(response.url())
  })
})

after(async()=>{
  await browser?.close()
  await server?.close()
  assert.deepEqual(errors,[])
})

test('all internal links and fragments resolve, and page headings fit',async()=>{
  const links=[]
  const ids=new Map()
  for (const route of routes){
    await visit(route)
    assert.equal(await page.locator('h1').count(),1)
    const anchors=await page.locator('[id]').evaluateAll(nodes=>nodes.map(el=>el.id))
    assert.equal(anchors.length,new Set(anchors).size,'duplicate IDs on '+route)
    ids.set(url+route,anchors)
    links.push(...await page.locator('a[href]').evaluateAll(nodes=>nodes.map(el=>el.href)))
    for(const width of [320,390,600,721,768,900,901,1024,1280,1440,1920]){
      await page.setViewportSize({width,height:900})
      const overflow=await page.evaluate(()=>[document.body,...document.querySelectorAll('h1,.chapter,.plate-label,.footer-logos')]
        .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.textContent.trim().slice(0,50)))
      assert.deepEqual(overflow,[],route+' at '+width+'px')
    }
  }
  for (const href of links.filter(link=>link.startsWith(url))) {
    const [path,fragment]=href.split('#')
    if(path.endsWith('.txt')){
      assert.ok((await page.request.get(href)).ok(),href)
      continue
    }
    assert.ok(ids.has(path),href)
    if(fragment) assert.ok(ids.get(path).includes(fragment),href)
  }
})

test('each page has its own static share tags and the same large flight recorder image',async t=>{
  const visitor=await browser.newPage({javaScriptEnabled:false})
  t.after(()=>visitor.close())
  const site='https://smunshi.net/poc-aas--web-demo/'
  const png=readFileSync('dist/proof-of-control.png')
  const image=site+'proof-of-control.png?v='+hash('sha256',png).slice(0,12)
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630])
  const titles=new Set(), descriptions=new Set()
  for(const route of routes){
    await visitor.goto(url+route)
    const title=await visitor.title()
    const description=await visitor.locator('meta[name="description"]').getAttribute('content')
    titles.add(title)
    descriptions.add(description)
    const og=key=>visitor.locator('head meta[property="og:'+key+'"]').getAttribute('content')
    const card=key=>visitor.locator('head meta[name="twitter:'+key+'"]').getAttribute('content')
    assert.equal(await og('url'),site+route)
    assert.equal(await og('type'),'website')
    assert.equal(await og('site_name'),'Proof-of-Control')
    assert.equal(await card('card'),'summary_large_image')
    assert.equal(await og('image:type'),'image/png')
    assert.equal(await og('image:width'),'1200')
    assert.equal(await og('image:height'),'630')
    const alt=await og('image:alt')
    assert.match(alt,/flight recorder/)
    for(const get of [og,card]){
      assert.equal(await get('title'),title)
      assert.equal(await get('description'),description)
      assert.equal(await get('image'),image)
      assert.equal(await get('image:alt'),alt)
    }
  }
  assert.equal(titles.size,routes.length)
  assert.equal(descriptions.size,routes.length)
})

test('each page requests the stylesheet version shipped in this build',async()=>{
  const version=hash('sha256',readFileSync('dist/style.css')).slice(0,12)
  for(const route of routes){
    await visit(route)
    const href=await page.locator('link[rel="stylesheet"]').evaluate(link=>link.href)
    assert.equal(href,url+'style.css?v='+version)
  }
})

test('all four pages share the warm paper and ink palette, with highlighted qualifying tiers',async()=>{
  for(const route of routes){
    await visit(route)
    assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'),'#F0EDEA')
    for(const element of ['html','footer']){
      const colors=await page.locator(element).evaluate(el=>{
        const style=getComputedStyle(el)
        return [style.backgroundColor,style.color]
      })
      assert.deepEqual(colors,['rgb(240, 237, 234)','rgb(10, 10, 10)'])
    }
  }
  await visit('standard/')
  const tiers=await page.locator('.tiers .code').evaluateAll(labels=>labels.map(el=>getComputedStyle(el).backgroundColor))
  assert.deepEqual(tiers,['rgba(0, 0, 0, 0)','rgba(0, 0, 0, 0)','rgb(207, 255, 4)','rgb(207, 255, 4)'])
})

test('Standard keeps each full Verifiability Tier label on one line and stacks it on phones',async()=>{
  await visit('standard/')
  const tiers=page.locator('#tiers')
  assert.equal(await tiers.locator('p').textContent(),'Proof-of-Control requires Verifiability Tier 3 or 4.')
  const labels=tiers.locator('.code')
  assert.deepEqual(await labels.allTextContents(),[1,2,3,4].map(n=>'Verifiability Tier '+n))
  for(const width of [320,390,620,621,720,901,1280,1920]){
    await page.setViewportSize({width,height:900})
    const fits=await labels.evaluateAll(nodes=>nodes.every(label=>{
      const tag=label.getBoundingClientRect()
      const text=label.nextElementSibling.getBoundingClientRect()
      const range=document.createRange()
      range.selectNodeContents(label)
      return range.getClientRects().length===1 && label.scrollWidth<=label.clientWidth &&
        (innerWidth<=620 ? tag.bottom<text.top : tag.right<text.left)
    }))
    assert.ok(fits,'tier labels at '+width+'px')
  }
})

test('the Standard groups linked tiers and marks where Proof-of-Control starts',async()=>{
  await visit('standard/')
  const section=page.locator('#tiers')
  const target='https://github.com/LFDT-ProofOfControl/ov-poc-standard/blob/master/0.1/en/0x10-C08-Verifiability-Tiers.md#the-four-tiers'
  for(const [name,nums] of [['Human verification',[1,2]],['Machine verification',[3,4]]]){
    const list=section.getByRole('list',{name})
    assert.deepEqual(await list.locator('.code').allTextContents(),nums.map(n=>'Verifiability Tier '+n))
    assert.equal(await list.getByRole('link').count(),2)
  }
  const divider=section.getByText('Proof-of-Control starts here')
  const links=section.getByRole('link')
  assert.equal(await links.count(),5)
  assert.ok(await links.evaluateAll((rows,href)=>rows.every(a=>
    a.href===href && a.target==='_blank' && a.relList.contains('noopener')
  ),target))
  for(const width of [320,390,620,621,901,1280]){
    await page.setViewportSize({width,height:900})
    const before=await links.nth(1).boundingBox()
    const after=await links.nth(2).boundingBox()
    const mark=await divider.boundingBox()
    assert.ok(before.y+before.height<mark.y && mark.y+mark.height<after.y)
  }
})

test('keyboard menu, static diagram labels and direct How it works link',async()=>{
  await visit('',390)
  const menu=page.locator('.menu')
  await menu.press('Enter')
  assert.ok(await page.locator('#nav a:focus').count())
  await page.keyboard.press('Escape')
  assert.equal(await menu.getAttribute('aria-expanded'),'false')
  assert.equal(await page.locator('.flow-step').count(),3)
  assert.equal(await page.locator('.steps button,.steps [aria-expanded],.flow figcaption').count(),0)
  assert.match(await page.locator('.intro .primary').getAttribute('href'),/^https:\/\/docs.google.com\//)
  await page.locator('.intro a[href="#protocol"]').press('Enter')
  await page.waitForURL('**/#protocol')
  assert.ok(await page.locator('#nav').isHidden())
})

test('homepage figures match the directory, audit checklist and six domains',async()=>{
  await visit('contributors/')
  const people=await page.locator('.directory-group li').count()
  await visit('standard/')
  const domains=await page.locator('#domains .requirements a').count()
  await visit()
  const checklistURL=await page.getByRole('link',{name:'Use the audit checklist'}).getAttribute('href')
  const stats=page.getByRole('list',{name:'Standard at a glance'})
  assert.deepEqual(await stats.locator('b').allTextContents(),[String(people),'127',String(domains)])
  assert.deepEqual(await stats.locator('a').evaluateAll(links=>links.map(link=>link.href)),[
    url+'contributors/',checklistURL,url+'standard/#domains'
  ])
  assert.equal(await stats.locator('time').getAttribute('datetime'),'2027-02-01')
  assert.equal(await stats.locator('a').nth(1).getAttribute('target'),'_blank')
})

test('the postage stamp clears the intro and moves below the diagram on smaller screens',async()=>{
  await visit()
  for(const width of [1920,1440,1280,1080,1079,900,721,720,390,320]){
    await page.setViewportSize({width,height:900})
    const {rows,fits,above,below}=await page.locator('.stamp').evaluate(stamp=>{
      const box=s=>document.querySelector(s).getBoundingClientRect()
      const links=[...stamp.querySelectorAll('a')]
      const rows=new Set(links.map(a=>a.parentElement.offsetTop)).size
      const rect=stamp.getBoundingClientRect()
      const range=document.createRange()
      range.selectNodeContents(document.querySelector('.intro p'))
      return {
        rows,
        fits:rect.left>=0 && rect.right<=innerWidth && links.every(a=>
          a.offsetHeight>=32 && a.scrollWidth<=a.clientWidth && a.scrollHeight<=a.clientHeight+1),
        above:rect.top>box('.hero h1').bottom && rect.bottom<box('.flow').top &&
          rect.right<Math.min(range.getBoundingClientRect().left,box('.intro .primary').left),
        below:rect.top>box('.flow').bottom && rect.bottom<box('#protocol').top
      }
    })
    assert.equal(rows,width>=1080?3:1,'stamp rows at '+width)
    assert.ok(fits && (width>=1080?above:below),'stamp spacing at '+width)
  }
})

test('How it works keeps a short introduction and emphasizes separation from operator logs',async()=>{
  await visit()
  assert.equal(await page.locator('.record, .choices, #tamper, [data-action]').count(),0)
  const intro=page.locator('#protocol .section-copy p')
  assert.equal(await intro.textContent(),'A tamper-evident record lets any relevant party openly verify whether an agent followed its rules.')
  const emphasis=page.locator('#protocol .timeline li:nth-child(2) strong')
  assert.equal(await emphasis.textContent(),'separate from the operator’s logs')
  assert.equal(await emphasis.evaluate(el=>getComputedStyle(el).fontWeight),'600')
  for(const width of [320,350,360,375,390,520,768,901,1280,1440]){
    await page.setViewportSize({width,height:900})
    const lines=await intro.evaluate(el=>
      Math.round(el.getBoundingClientRect().height/parseFloat(getComputedStyle(el).lineHeight)))
    assert.ok(lines>0 && lines<=(width<=520?3:2),'How it works at '+width+'px')
  }
})

test('the four-stage timeline changes direction and the two talks open at their chapters',async()=>{
  await visit()
  const moments=page.locator('#protocol .timeline li')
  assert.deepEqual(await moments.locator('h3').allTextContents(),[
    'Set the rules','Record the action','Verify the evidence','Trace an incident'
  ])
  for(const width of [1440,901,768,390,320]){
    await page.setViewportSize({width,height:900})
    const boxes=await moments.evaluateAll(items=>items.map(el=>el.getBoundingClientRect().toJSON()))
    for(let i=1;i<boxes.length;i++){
      const prev=boxes[i-1],next=boxes[i]
      if(width>900) assert.ok(next.left>prev.right && prev.top===next.top)
      else assert.ok(next.top>prev.bottom && prev.left===next.left)
    }
  }
  assert.equal(await page.locator('#verifiability-tiers').getAttribute('href'),'./standard/#tiers')
  assert.deepEqual(await page.locator('#talks .talk').evaluateAll(links=>links.map(a=>a.href)),[
    'https://www.youtube.com/live/hE4DxdODw58?t=4065','https://www.youtube.com/live/hE4DxdODw58?t=4991'
  ])
  assert.equal(await page.locator('iframe').count(),0)
})

test('GitHub resources follow the timeline and Standard keeps the evidence schemas',async()=>{
  const github='https://github.com/LFDT-ProofOfControl/ov-poc-standard/'
  const expected=[
    'tree/master/0.1/en',
    'blob/master/impl/README.md',
    'blob/master/0.1/en/0x94-Appendix-E_Audit-Checklist.md',
    'blob/master/mappings/README.md',
    'blob/master/paper/README.md',
    'blob/master/CONTRIBUTING.md'
  ].map(path=>github+path)
  const chapters=()=>page.locator('.manual-section').evaluateAll(sections=>sections.map(el=>el.id))
  await visit()
  assert.deepEqual(await chapters(),['protocol','github','talks','get-involved'])
  const links=page.locator('#github a')
  assert.deepEqual(await links.evaluateAll(rows=>rows.map(a=>a.href)),expected)
  assert.ok(await links.evaluateAll(rows=>rows.every(a=>a.target==='_blank' && a.relList.contains('noopener'))))
  await visit('standard/')
  assert.deepEqual(await chapters(),['tiers','domains','evidence','draft'])
  const remaining=await page.locator('main a').evaluateAll(rows=>rows.map(a=>a.href))
  assert.deepEqual(remaining.filter(href=>expected.includes(href)),[])
  assert.equal(await page.locator('#evidence').getByRole('link',{name:'Evidence schemas'}).getAttribute('href'),
    github+'blob/master/schema/README.md')
})

test('the comment invitation expires after December 31 without removing the draft',async t=>{
  const p=await browser.newPage({reducedMotion:'reduce',timezoneId:'America/Los_Angeles'})
  t.after(()=>p.close())
  for(const during of [true,false]){
    await p.clock.setFixedTime(new Date(during?'2027-01-01T07:59:00Z':'2027-01-01T08:01:00Z'))
    for(const path of ['','standard/']){
      await p.goto(url+path)
      assert.equal(await p.locator('.review-note').isVisible(),during)
      assert.equal(await p.locator('.primary').textContent(),during && !path?'Read and comment':'Read the draft')
      const invitation=p.locator('.ruled-links a:has([data-review-label])')
      assert.equal(await invitation.innerText(),during?'Comment on the v1.0 draft':'Read the v1.0 draft')
      const draft=await p.locator('.primary').getAttribute('href')
      assert.match(draft,/docs.google.com/)
      assert.equal(await invitation.getAttribute('href'),draft)
    }
  }
})

test('the homepage draft link stays available when an open tab crosses local midnight',async t=>{
  const p=await browser.newPage({reducedMotion:'reduce',timezoneId:'America/Los_Angeles'})
  t.after(()=>p.close())
  await p.clock.install({time:new Date('2027-01-01T07:59:00Z')})
  await p.clock.pauseAt(new Date('2027-01-01T07:59:59Z'))
  await p.goto(url)
  const button=p.locator('.intro .primary')
  const href=await button.getAttribute('href')
  const diagramGap=()=>p.locator('.flow').evaluate(el=>el.getBoundingClientRect().top-document.querySelector('.intro').getBoundingClientRect().bottom)
  const gapBefore=await diagramGap()
  assert.equal(await button.textContent(),'Read and comment')
  await p.clock.runFor(1000)
  assert.equal(await p.locator('.review-note').isVisible(),false)
  assert.equal(await diagramGap(),gapBefore)
  assert.equal(await button.textContent(),'Read the draft')
  assert.equal(await button.getAttribute('href'),href)
  assert.equal(await p.locator('#get-involved [data-review-label]').textContent(),'Read the v1.0 draft')
})

test('Get involved ends with a single-line link to the Society’s Slack invitation',async()=>{
  await visit('',320)
  const section=page.locator('#get-involved')
  assert.ok(await section.getByRole('heading',{name:/Get involved/}).isVisible())
  const links=section.locator('.ruled-links a')
  assert.equal(await links.count(),4)
  const slack=links.last()
  assert.equal(await slack.innerText(),'Join the discussion on Slack')
  assert.equal(await slack.getAttribute('href'),'https://advancedaisociety.org/slack')
  assert.equal(await slack.getAttribute('target'),'_blank')
  assert.ok(await slack.evaluate(a=>a.relList.contains('noopener') && !a.querySelector('small')))
})

test('the homepage review board links to the co-chairs and contributor directory',async()=>{
  await visit('',390)
  const meet=page.getByRole('link',{name:'Meet the contributors'})
  await meet.scrollIntoViewIfNeeded()
  const photos=await meet.locator('img').evaluateAll(async imgs=>{
    await Promise.all(imgs.map(img=>img.decode()))
    return imgs.map(img=>img.src)
  })
  assert.equal(new Set(photos).size,6)
  for(const width of [320,390,900,901,1280,1832,1920]){
    await page.setViewportSize({width,height:900})
    const rows=await meet.locator('img').evaluateAll(imgs=>new Set(imgs.map(img=>img.offsetTop)).size)
    assert.equal(rows,1,'portraits stay in one row at '+width+'px')
    const faces=await meet.locator('.faces').boundingBox()
    const label=await meet.locator('.inline').boundingBox()
    assert.ok(width<=900 ? label.x>=faces.x+faces.width : label.y>=faces.y+faces.height)
    assert.ok((await meet.boundingBox()).height>=44)
  }
  await meet.press('Enter')
  await page.waitForURL(url+'contributors/')
  const intro=page.locator('.page-intro p')
  assert.match(await intro.innerText(),/Tricia Wang and Ken Huang co-chair/)
  assert.deepEqual(await intro.locator('a').evaluateAll(links=>links.map(a=>a.href)),[
    'https://advancedaisociety.org/about','https://advancedaisociety.org/lab'
  ])
  const board=page.locator('.directory-group').filter({hasText:'Distinguished Review Board'})
  assert.deepEqual(photos,await board.locator('img').evaluateAll(imgs=>imgs.map(img=>img.src)))
})

test('the carousel loops by keyboard with no movement in reduced motion or shift in search',async()=>{
  for(const width of [320,390,901,1440]){
    await visit('contributors/',width)
    const top=(await page.locator('.search').boundingBox()).y
    const active=page.locator('.voice:not([inert])')
    const toggle=page.locator('.voice-toggle')
    assert.ok(top<(width===320?568:740))
    assert.equal(await toggle.getAttribute('aria-label'),'Play testimonials')
    assert.equal(await page.locator('#voices .voice p').count(),0)
    await page.locator('#voices img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
    assert.equal(await page.locator('#voices .inline').getAttribute('href'),'https://advancedaisociety.org/proof-of-control#voices')
    await page.locator('.voice-prev').press('Enter')
    assert.equal(await active.getAttribute('aria-label'),'6 of 6')
    await page.keyboard.press('ArrowRight')
    for(let i=1;i<=6;i++){
      assert.equal(await active.getAttribute('aria-label'),i+' of 6')
      const quote=active.locator('blockquote')
      assert.equal(await quote.getAttribute('cite'),'https://advancedaisociety.org/proof-of-control#voices')
      assert.match(await quote.textContent(),/^“.+”$/)
      assert.equal(await page.locator('.voice-index span').textContent(),'0'+i)
      assert.equal((await page.locator('.search').boundingBox()).y,top)
      assert.equal(await active.evaluate(el=>el.getAnimations().length),0)
      assert.equal(await page.evaluate(()=>document.body.scrollWidth),width)
      await page.locator('.voice-next').press('Enter')
    }
    assert.equal(await active.getAttribute('aria-label'),'1 of 6')
    await active.locator('a').press('ArrowLeft')
    assert.equal(await active.locator('a:focus').count(),1)
    assert.equal(await active.getAttribute('aria-label'),'6 of 6')
  }
})

test('testimonials time each quote by length and stop on hover, pause, offscreen or reduced motion',async t=>{
  const p=await browser.newPage({viewport:{width:1366,height:860},reducedMotion:'no-preference'})
  t.after(()=>p.close())
  p.on('pageerror',error=>errors.push(error.message))
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  // Exercise the timer independently of editorial changes. These samples
  // include a hyphenated word and standalone punctuation.
  const samples=['Short quote.', 'Proof-of-Control -- '+'word '.repeat(59), 'word '.repeat(25)+'…']
  await p.route(url+'contributors/',async route=>{
    const response=await route.fetch()
    const body=(await response.text()).replace(/(<blockquote[^>]*>)(.*?)(<\/blockquote>)/g,
      (original,open,_,close)=>samples.length?open+samples.shift()+close:original)
    await route.fulfill({response,body})
  })
  await p.goto(url+'contributors/')
  const viewport=p.locator('.voice-window')
  const toggle=p.locator('.voice-toggle')
  const current=()=>p.locator('.voice-index span').textContent()
  const scroll=async y=>viewport.evaluate((el,y)=>new Promise(resolve=>{
    window.scrollTo({top:y,behavior:'instant'})
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting===(y===0)){
        observer.disconnect()
        resolve()
      }
    })
    observer.observe(el)
  }),y)
  await scroll(0)
  await p.clock.fastForward(8900)
  assert.equal(await current(),'01')
  await p.clock.fastForward(200)
  assert.equal(await current(),'02')
  await viewport.hover()
  await p.clock.fastForward(30000)
  assert.equal(await current(),'02')
  await p.mouse.move(0,0)
  await p.clock.fastForward(25900)
  assert.equal(await current(),'02')
  await p.clock.fastForward(200)
  assert.equal(await current(),'03')
  await toggle.click()
  assert.equal(await toggle.getAttribute('aria-label'),'Play testimonials')
  await p.clock.fastForward(20000)
  assert.equal(await current(),'03')
  await toggle.click()
  await scroll(3200)
  await p.clock.fastForward(20000)
  assert.equal(await current(),'03')
  await scroll(0)
  await p.clock.fastForward(11900)
  assert.equal(await current(),'03')
  await p.clock.fastForward(200)
  assert.equal(await current(),'04')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.locator('.voice-toggle.paused').waitFor()
  await p.clock.fastForward(40000)
  assert.equal(await current(),'04')
})

test('a touch swipe follows the finger and settles on the adjacent speaker',async t=>{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  t.after(()=>p.close())
  p.on('pageerror',error=>errors.push(error.message))
  await p.goto(url+'contributors/')
  await p.evaluate(()=>document.fonts.ready)
  const session=await p.context().newCDPSession(p)
  const viewport=await p.locator('.voice-window').boundingBox()
  const y=Math.round(viewport.y+viewport.height*.65)
  const touch=(type,x)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
  const active=p.locator('.voice:not([inert])')
  await touch('touchStart',310)
  await touch('touchMove',265)
  await touch('touchMove',155)
  // Chrome can deliver a coalesced touch move on the following frame.
  await p.waitForFunction(x=>document.querySelector('.voice:not([inert])').getBoundingClientRect().x<x-100,viewport.x,{timeout:1500})
  await touch('touchEnd')
  await p.locator('.voice-window').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)))
  assert.equal(await active.getAttribute('aria-label'),'2 of 6')
  assert.equal((await active.boundingBox()).x,viewport.x)
  assert.equal(await p.evaluate(()=>scrollY),0)
})

test('co-chairs appear before the review board and can be filtered by group and name',async()=>{
  await visit('contributors/',390)
  const groups=page.locator('.directory-group')
  assert.match(await groups.first().locator('h2').textContent(),/Co-chairs$/)
  assert.match(await groups.nth(1).locator('h2').textContent(),/Distinguished Review Board$/)
  await page.locator('select').selectOption({label:'Co-chairs'})
  const shown=page.locator('.directory-group li:visible a')
  assert.deepEqual(await shown.evaluateAll(links=>links.map(a=>[a.querySelector('strong').textContent,a.href,a.target])),[
    ['Tricia Wang','https://www.linkedin.com/in/triciawang/','_blank'],
    ['Ken Huang','https://www.linkedin.com/in/kenhuang8/','_blank']
  ])
  assert.equal(await page.locator('#count').textContent(),'2 people')
  await page.getByRole('searchbox').fill('wang')
  assert.deepEqual(await shown.locator('strong').allTextContents(),['Tricia Wang'])
  assert.equal(await page.locator('#count').textContent(),'1 person')
})

test('directory filters combine and reset, and FAQ disclosures open by keyboard',async()=>{
  await visit('contributors/',390)
  const entries=page.locator('.directory-group li:visible')
  const total=await entries.count()
  assert.ok(total>100)
  await page.locator('input').fill('schneier')
  assert.equal(await entries.count(),1)
  await page.locator('select').selectOption({label:'Founding Contributors'})
  assert.equal(await entries.count(),0)
  await page.locator('.no-results button').click()
  assert.equal(await entries.count(),total)
  await visit('faq/')
  await page.locator('summary').first().press('Enter')
  assert.ok(await page.locator('details[open] a').first().isVisible())
  await page.locator('summary').first().press('Space')
  assert.equal(await page.locator('details[open]').count(),0)
})

test('the official FAQ rejects empty, out-of-order and truncated releases',()=>{
  assert.throws(()=>parseFAQ(''),/Incomplete/)
  assert.throws(()=>parseFAQ('## 2 · Second?\nText'),/Unexpected/)
  assert.throws(()=>parseFAQ('## 1 · First?\n'),/Unexpected/)
  assert.throws(()=>parseFAQ('## 1 · First?\nText'),/Incomplete/)
})

test('only the FAQ embeds JSON-LD, with every visible question and complete answer in order',async t=>{
  const visitor=await browser.newPage({javaScriptEnabled:false})
  t.after(()=>visitor.close())
  const selector='script[type="application/ld+json"]'
  for(const route of routes){
    await visitor.goto(url+route)
    assert.equal(await visitor.locator(selector).count(),route==='faq/'?1:0)
    if(route!=='faq/') continue
    const data=JSON.parse(await visitor.locator('head '+selector).textContent())
    assert.equal(data['@context'],'https://schema.org')
    assert.equal(data['@type'],'FAQPage')
    const entries=await visitor.locator('.questions details').evaluateAll(rows=>rows.map(row=>({
      question:row.querySelector('summary').textContent,
      answer:row.querySelector('.answer').textContent
    })))
    assert.ok(entries.length>=18)
    assert.equal(data.mainEntity.length,entries.length)
    const normalize=text=>text.replace(/\s+/g,' ').trim()
    for(const [index,entry] of entries.entries()){
      const item=data.mainEntity[index]
      assert.equal(item['@type'],'Question')
      assert.equal(item.name,entry.question)
      assert.equal(item.acceptedAnswer['@type'],'Answer')
      assert.equal(normalize(item.acceptedAnswer.text),normalize(entry.answer),entry.question)
    }
  }
})

test('official questions, diagrams, tables and links work at phone and desktop widths',async()=>{
  await visit('faq/')
  const entries=page.locator('.questions details')
  assert.ok(await entries.count()>=18)
  assert.equal(await page.locator('details[open]').count(),0)
  await entries.evaluateAll(items=>items.forEach(item=>item.open=true))
  const answers=entries.locator('.answer')
  assert.ok(await answers.evaluateAll(els=>els.every(el=>el.innerText.trim() && !el.innerText.includes('<picture>'))))
  assert.equal(await answers.locator('table').count(),7)
  const comparisons=answers.locator('table.comparison')
  assert.equal(await comparisons.count(),3)
  assert.ok(await comparisons.evaluateAll(tables=>tables.every(table=>
    [...table.tBodies[0].rows].every(row=>[...row.cells].every((cell,i)=>
      cell.dataset.label===table.tHead.rows[0].cells[i].textContent)))))
  const links=await answers.locator('a').evaluateAll(els=>els.map(el=>el.getAttribute('href')))
  assert.ok(links.every(href=>href.startsWith('https://')))
  const root='https://github.com/LFDT-ProofOfControl/ov-poc-standard/blob/master/'
  assert.ok(links.includes(root+'docs/why-verification-matters.md'))
  assert.ok(links.includes(root+'impl/README.md#post-quantum-signing'))
  assert.ok(links.includes(root+'0.1/en/0x10-C08-Verifiability-Tiers.md#the-four-tiers'))
  const diagrams=answers.locator('picture img')
  assert.equal(await diagrams.count(),2)
  for(const colorScheme of ['dark','light']){
    await page.emulateMedia({colorScheme})
    await page.waitForFunction(scheme=>[...document.querySelectorAll('picture img')].every(img=>img.currentSrc.endsWith('-'+scheme+'.svg')),colorScheme)
    const loaded=await diagrams.evaluateAll(images=>Promise.all(images.map(async img=>{
      await img.decode()
      return img.naturalWidth>0 && img.alt.length>0
    })))
    assert.ok(loaded.every(Boolean))
  }
  for(const width of [320,375,720,901,1440]){
    await page.setViewportSize({width,height:960})
    const bad=await page.evaluate(()=>[document.body,...document.querySelectorAll('.questions,.answer,summary,pre')]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.tagName))
    assert.deepEqual(bad,[],'FAQ overflow at '+width)
  }
})

test('organization choices filter by full affiliation and work with group and text search',async()=>{
  await visit('contributors/',390)
  const toggle=page.locator('.organizations summary')
  const options=page.locator('.organizations button:visible')
  const shown=page.locator('.directory-group li:visible')
  const roles=await shown.locator('span').allTextContents()
  const search=page.getByRole('searchbox')
  const group=page.locator('.directory-tools select')
  assert.equal(await options.count(),0)
  await toggle.press('Enter')
  const labels=await options.allTextContents()
  assert.equal(labels.length,24)
  assert.deepEqual(labels,[...new Set(labels)].sort((a,b)=>a.localeCompare(b,'en')))
  for(const width of [320,390,720,721,900,901,1280]){
    await page.setViewportSize({width,height:850})
    assert.ok(await options.evaluateAll(nodes=>nodes.every(b=>b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)))
  }
  await group.selectOption({label:'Distinguished Review Board'})
  for(const label of labels){
    await page.getByRole('button',{name:label,exact:true}).press('Enter')
    assert.equal(await options.count(),0)
    assert.ok(await toggle.evaluate(el=>el===document.activeElement))
    assert.equal(await search.inputValue(),label)
    assert.equal(await group.inputValue(),'')
    const expected=roles.filter(role=>role.includes(label))
    assert.ok(expected.length,label)
    assert.deepEqual(await shown.locator('span').allTextContents(),expected,label)
    assert.equal(await page.locator('#count').textContent(),expected.length+(expected.length===1?' person':' people'))
    await toggle.press('Space')
  }
  await page.getByRole('button',{name:'Scale AI',exact:true}).click()
  assert.equal(await shown.count(),1)
  await group.selectOption({label:'Distinguished Review Board'})
  assert.equal(await shown.count(),0)
  await page.getByRole('button',{name:'Clear filters'}).click()
  assert.equal(await shown.count(),roles.length)
  await search.fill('scale ai')
  assert.equal(await shown.count(),1)
  await search.fill('schneier')
  assert.match(await shown.innerText(),/Schneier/)
})

test('axe accessibility checks across the four pages',async()=>{
  for(const route of routes){
    await visit(route)
    if(route==='contributors/') await page.locator('.organizations summary').click()
    if(route==='faq/') await page.locator('details').evaluateAll(items=>items.forEach(item=>item.open=true))
    const {violations}=await new AxeBuilder({page}).analyze()
    assert.deepEqual(violations.map(x=>[x.id,x.nodes[0].target]),[],route)
  }
})

test('reduced motion shows the altered delete result and links to How it works',async()=>{
  await visit('',390)
  await page.locator('.flow[data-signature=invalid]').waitFor()
  assert.equal(await page.locator('.flow').getAttribute('data-phase'),'idle')
  assert.equal(await page.locator('.terminal .event-action').textContent(),'DELETE')
  assert.equal(await page.locator('.terminal .event-decision').textContent(),'× DENIED')
  assert.equal(await page.locator('.print-action').textContent(),'RECORD')
  assert.equal(await page.locator('.print-decision').textContent(),'ALTERED')
  assert.equal(await page.locator('.print-signature').textContent(),'SIG INVALID')
  assert.equal(await page.locator('.edit-copy').evaluate(el=>el.style.opacity),'1')
  assert.equal(await page.locator('.changed').evaluate(el=>el.style.opacity),'1')
  assert.equal(await page.locator('.strike').getAttribute('stroke-dashoffset'),'0')
  assert.match(await page.locator('.printer').getAttribute('aria-label'),/changed from Denied to Allowed/)
  await page.locator('.playback[aria-label="How it works"]').press('Enter')
  await page.waitForURL('**/#protocol')
})

test('a browser without signing support shows and announces unavailable verification',async t=>{
  const p=await browser.newPage({reducedMotion:'reduce'})
  t.after(()=>p.close())
  p.on('pageerror',error=>errors.push(error.message))
  await p.addInitScript(()=>Object.defineProperty(crypto,'subtle',{value:undefined}))
  await p.goto(url)
  await p.locator('.flow[data-signature="unavailable"]').waitFor()
  const label='The copy of the delete record changed from Denied to Allowed. Signature verification unavailable.'
  assert.equal(await p.getByRole('img',{name:label,exact:true}).count(),1)
  assert.equal(await p.locator('.print-decision').textContent(),'ALTERED')
  assert.equal(await p.locator('.print-signature').textContent(),'UNVERIFIED')
})

test('the header, footer and favicon share the same mark with the local Jost wordmark',async()=>{
  for(const route of routes){
    await visit(route)
    const mark=await page.locator('link[rel=icon]').evaluate(el=>el.href)
    const brands=await page.locator('.brand').evaluateAll(links=>Promise.all(links.map(async link=>{
      const image=link.querySelector('img')
      await image.decode()
      const style=getComputedStyle(link)
      return [image.src,style.fontFamily.split(',')[0],style.fontWeight,link.textContent]
    })))
    assert.deepEqual(brands,Array(2).fill([mark,'Jost','600','Proof-of-Control']))
    assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family==='Jost' && f.status==='loaded')))
    assert.equal(await page.locator('#stack,use[href="#stack"]').count(),0)
  }
})

test('the header logo links home, GitHub is icon-only and every footer credits both partners and links Slack first',async()=>{
  for(const route of routes){
    await visit(route)
    assert.deepEqual(await page.locator('#nav a').allTextContents(),['Standard','Contributors','FAQ'])
    assert.equal(await page.locator('footer nav a').first().textContent(),'Overview')
    const howItWorks=page.locator('footer nav').getByRole('link',{name:'How it works',exact:true})
    assert.equal(await howItWorks.evaluate(link=>link.href),url+'#protocol')
    const link=page.locator('.site-header .github')
    const brand=await page.locator('.site-header .brand').boundingBox()
    const nav=await page.locator('#nav').boundingBox()
    const github=await link.boundingBox()
    assert.ok(nav.x>brand.x+brand.width)
    const gap=github.x-(nav.x+nav.width)
    assert.ok(gap>0 && gap<50,'navigation stays next to GitHub on '+route)
    assert.equal((await link.innerText()).trim(),'')
    assert.equal(await link.evaluate(el=>getComputedStyle(el).borderLeftWidth),'0px')
    assert.match(await link.locator('img').getAttribute('alt'),/GitHub/)
    const resources=page.locator('.footer-resources a')
    assert.deepEqual(await resources.allTextContents(),['Slack','GitHub','Apache 2.0 license','Contact'])
    assert.equal(await resources.first().getAttribute('href'),'https://advancedaisociety.org/slack')
    assert.equal(await resources.first().getAttribute('target'),'_blank')
    const footer=page.locator('footer')
    const maintainer=footer.getByRole('group',{name:'Maintained by'})
    const host=footer.getByRole('group',{name:'Hosted as a lab at'})
    assert.equal(await maintainer.getByRole('link',{name:'Advanced AI Society'}).count(),1)
    assert.equal(await host.getByRole('link',{name:'LF Decentralized Trust'}).count(),1)
    const logos=footer.locator('.footer-supporters a')
    assert.deepEqual(await logos.evaluateAll(links=>Promise.all(links.map(async link=>{
      const img=link.querySelector('img')
      await img.decode()
      return [link.href,img.alt]
    }))),[['https://advancedaisociety.org/','Advanced AI Society'],['https://www.lfdecentralizedtrust.org/','LF Decentralized Trust']])
    for(const width of [1440,901,900,390,320]){
      await page.setViewportSize({width,height:900})
      const project=await page.locator('footer .brand').boundingBox()
      const caption=await maintainer.locator('span').boundingBox()
      const hostCaption=await host.locator('span').boundingBox()
      assert.ok(caption.y-project.y-project.height>=32)
      const first=await logos.first().boundingBox()
      const second=await logos.last().boundingBox()
      assert.ok(first.y>=caption.y+caption.height && second.y>=hostCaption.y+hostCaption.height)
      assert.equal(first.x,caption.x)
      assert.equal(second.x,hostCaption.x)
      assert.ok(Math.abs(first.width-second.width)<1)
      if(width>900){
        const footerNav=await page.locator('footer nav').boundingBox()
        assert.equal(caption.y,hostCaption.y)
        assert.ok(second.x>=first.x+first.width+20)
        assert.ok(Math.abs(first.y+first.height/2-(second.y+second.height/2))<1)
        assert.ok(footerNav.x>=second.x+second.width+20)
      }else{
        assert.ok(hostCaption.y>=first.y+first.height)
        assert.equal(first.x,second.x)
      }
    }
    await page.locator('.site-header .brand').click()
    await page.waitForURL(url)
    assert.equal(await page.locator('body').getAttribute('class'),'overview')
  }
})

test('the directory preserves the CSV groups, order, roles and profile links',async()=>{
  await visit('contributors/')
  const groups=page.locator('.directory-group')
  assert.deepEqual(await groups.evaluateAll(sections=>sections.map(s=>[
    s.querySelector('h2').lastChild.textContent,s.querySelectorAll('li').length
  ])),[['Co-chairs',2],['Distinguished Review Board',6],['Leadership Team',17],['Founding Contributors',144]])
  assert.equal(await page.locator('#count').textContent(),'169 people')
  const links=groups.locator('li a')
  assert.ok(await links.evaluateAll(rows=>rows.every(a=>a.target==='_blank' && a.relList.contains('noopener') && a.relList.contains('noreferrer'))))
  assert.equal(await links.filter({hasText:'Joel Hillier'}).locator('span').textContent(),'CEO and Founder, Certisyn')
  assert.equal(await links.filter({hasText:'Sam Nathans'}).getAttribute('href'),'https://www.linkedin.com/in/shnathans')
  assert.deepEqual(await groups.last().locator('li:nth-child(n+8):nth-child(-n+9) strong').allTextContents(),['Zorie Barber','Danielle Beaulieu'])
})

test('directory links identify their destination with a named icon beside the arrow',async()=>{
  await visit('contributors/')
  const directory=page.locator('#directory')
  for(const [name,type] of [['Ken Huang','LinkedIn'],['Bruce Schneier','Website'],['Sheera Sabur','X']]){
    const link=directory.getByRole('link',{name:new RegExp(name+'.*'+type+'$')})
    assert.equal(await link.getByRole('img',{name:type}).count(),1)
  }
  const icons=directory.locator('.directory-group a .profile-link')
  assert.equal(await icons.count(),169)
  for(const width of [1280,390,320]){
    await page.setViewportSize({width,height:900})
    const invalid=await icons.evaluateAll(nodes=>nodes.filter(el=>{
      const link=el.closest('a')
      const expected=link.hostname==='www.linkedin.com'?'LinkedIn':link.hostname==='x.com'?'X':'Website'
      const icon=el.querySelector('svg[role="img"]')
      const arrow=el.querySelector('.arrow')
      return el.title!==expected || el.innerText.trim() || icon.getAttribute('aria-label')!==expected ||
        icon.querySelector('use').getAttribute('href')!=='#profile-'+expected || icon.getBBox().width<20 ||
        icon.getBoundingClientRect().right>arrow.getBoundingClientRect().left ||
        arrow.getBoundingClientRect().right>innerWidth
    }).map(el=>el.closest('a').href))
    assert.deepEqual(invalid,[],'Profile icons at '+width+'px')
  }
})

test('the directory uses local portraits and plain circles for the two empty photo fields',async()=>{
  await visit('contributors/',390)
  const placeholders=page.locator('.directory-group a > .portrait[aria-hidden=true]:first-child')
  assert.deepEqual(await placeholders.evaluateAll(nodes=>nodes.map(el=>el.nextElementSibling.textContent)),['Zorie Barber','Jeremie Miller'])
  assert.ok(await placeholders.evaluateAll(nodes=>nodes.every(el=>el.offsetWidth>0 && el.offsetWidth===el.offsetHeight && getComputedStyle(el).borderRadius==='50%')))
  const photos=await page.locator('.directory-group li a > img.portrait:first-child').evaluateAll(
    images=>Promise.all(images.map(async img=>{
      img.loading='eager'
      await img.decode()
      return [img.src,img.naturalWidth,img.naturalHeight,getComputedStyle(img).borderRadius,img.nextElementSibling.tagName]
    })))
  assert.equal(photos.length,167)
  assert.equal(photos.length+await placeholders.count(),await page.locator('.directory-group li').count())
  assert.equal(new Set(photos.map(row=>row[0])).size,photos.length)
  for(const [src,w,h,r,next] of photos) {
    assert.ok(src.startsWith(url+'portraits/'))
    assert.deepEqual([w,h,r,next],[96,96,'50%','STRONG'])
  }
})

async function timedDemo(t,width=1280) {
  const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'no-preference'})
  p.setDefaultTimeout(5000)
  t.after(()=>p.close())
  p.on('pageerror',error=>errors.push(error.message))
  await p.clock.install({time:new Date('2026-01-01T00:00:00Z')})
  await p.clock.pauseAt(new Date('2026-01-01T00:00:01Z'))
  await p.goto(url)
  await p.locator('.playback').waitFor()
  await p.evaluate(()=>document.fonts.ready)
  return p
}

test('the flight recorder opens on the altered delete, verifies a read and loops back to the edit',async t=>{
  const p=await timedDemo(t)
  assert.equal(await p.locator('.flow-result,.operations,[data-operation]').count(),0)
  const phase=()=>p.locator('.flow').getAttribute('data-phase')
  const text=selector=>p.locator(selector).textContent()
  const fill=selector=>p.locator(selector).evaluate(el=>getComputedStyle(el).fill)
  assert.equal(await text('.terminal .event-action'),'DELETE')
  assert.equal(await text('.terminal .event-decision'),'× DENIED')
  await p.clock.runFor(1000)
  for(const action of ['DELETE','READ','DELETE']){
    const altered=action==='DELETE'
    await p.clock.runFor(900)
    assert.equal(await phase(),'feed')
    assert.equal(await text('.terminal .event-action'),action)
    assert.equal(await text('.terminal .event-decision'),altered?'× DENIED':'✓ ALLOWED')
    await p.clock.runFor(1500)
    assert.equal(await phase(),'record')
    for(const [part,z] of [['.cover',109],['.circuit',61]]){
      const offset=await p.locator(part).evaluate(el=>el.transform.baseVal[0].matrix.f)
      assert.ok(Math.abs(offset-z*Math.cos(19*Math.PI/180))<.1,part+' seats on the recorder')
    }
    assert.equal(await p.locator('.paper-feed').getAttribute('visibility'),'hidden')
    if(altered){
      const opacity=selector=>p.locator(selector).evaluate(el=>getComputedStyle(el).opacity)
      const strike=()=>p.locator('.strike').getAttribute('stroke-dashoffset')
      const gateway=p.locator('.terminal .event-decision')
      const originalPosition=await gateway.boundingBox()
      await p.clock.runFor(1500)
      assert.equal(await phase(),'send')
      assert.equal(await text('.edit-copy .original'),'DENIED')
      assert.equal(await text('.edit-copy .changed'),'ALLOWED')
      assert.equal(await opacity('.edit-copy'),'1')
      assert.equal(await strike(),'1')
      assert.equal(await opacity('.changed'),'0')
      await p.clock.runFor(700)
      const offset=Number(await strike())
      assert.ok(offset>0 && offset<1,'strike through DENIED before revealing ALLOWED')
      assert.equal(await opacity('.changed'),'0')
      for(const delay of [900,1400]){
        await p.clock.runFor(delay)
        assert.equal(await strike(),'0')
        assert.equal(await opacity('.edit-copy'),'1')
        assert.equal(await opacity('.changed'),'1')
        assert.equal(await text('.terminal .event-action'),'DELETE')
        assert.equal(await text('.terminal .event-decision'),'× DENIED')
        assert.deepEqual(await gateway.boundingBox(),originalPosition)
        assert.equal(await p.locator('.paper-feed').getAttribute('visibility'),'hidden')
      }
    }
    const copy=p.locator('.edit-content')
    const heldPosition=await copy.boundingBox()
    const checkCopy=async()=>{
      assert.equal(await p.locator('.edit-copy').evaluate(el=>el.style.opacity),altered?'1':'0')
      if(!altered) return
      assert.deepEqual(await copy.boundingBox(),heldPosition)
      assert.equal(await text('.terminal .event-decision'),'× DENIED')
      assert.equal(await text('.original'),'DENIED')
      assert.equal(await p.locator('.strike').getAttribute('stroke-dashoffset'),'0')
      assert.equal(await text('.changed'),'ALLOWED')
      assert.equal(await p.locator('.changed').evaluate(el=>el.style.opacity),'1')
    }
    await p.clock.runFor(1100)
    assert.equal(await phase(),'print')
    await checkCopy()
    await p.clock.runFor(1200)
    assert.equal(await phase(),'result')
    await checkCopy()
    const recordLabel=altered?'RECORD':action
    assert.equal(await text('.print-action'),recordLabel)
    assert.equal(await text('.print-decision'),altered?'ALTERED':'ALLOWED')
    assert.equal(await text('.print-signature'),altered?'SIG INVALID':'SIG VALID')
    const printColor=altered?'rgb(179, 38, 30)':'rgb(10, 10, 10)'
    assert.equal(await fill('.stock'),altered?'rgb(240, 237, 234)':'rgb(207, 255, 4)')
    assert.equal(await fill('.print-decision'),printColor)
    assert.equal(await fill('.print-signature'),printColor)
    const mark=p.locator('.seal path')
    assert.equal(await mark.getAttribute('d'),altered?'M-7 -7 7 7M-7 7 7 -7':'M-9 0 -3 6 10 -8')
    for(const shape of ['.seal path','.seal circle']){
      assert.equal(await p.locator(shape).evaluate(el=>getComputedStyle(el).stroke),printColor)
      assert.equal(await fill(shape),'none')
    }
    const sheet=await p.locator('.stock').getAttribute('d')
    await p.clock.runFor(5100)
    assert.equal(await phase(),'idle')
    assert.equal(await text('.print-action'),recordLabel)
    assert.equal(await p.locator('.stock').getAttribute('d'),sheet)
    await checkCopy()
    await p.clock.runFor(200)
    // Finish clearing the previous receipt before switching the gateway.
    for(let frame=0;frame<3 && await phase()==='idle';frame++) await p.clock.runFor(16)
    assert.equal(await phase(),'clear')
    assert.equal(await text('.terminal .event-action'),action)
    for(let frame=0;frame<26 && await phase()==='clear';frame++) await p.clock.runFor(16)
    assert.equal(await phase(),'feed')
    assert.equal(await p.locator('.edit-copy').evaluate(el=>el.style.opacity),'0')
    assert.equal(await p.locator('.paper-feed').getAttribute('visibility'),'hidden')
  }
})

test('the gateway denial stays legible alongside the altered record copy',async t=>{
  const p=await timedDemo(t,390)
  const widths=[320,360,390,430,520,580,581,720,768,960,961,1280,1440]
  const fitsGlass=()=>p.locator('.terminal .event-action,.terminal .event-decision').evaluateAll(
    labels=>labels.every(label=>{
      // The glass spans 12–222 in the terminal's local coordinates.
      const {x,width}=label.getBBox()
      return x>12 && x+width<222
    }))
  await p.clock.runFor(7000)
  for(const width of widths){
    await p.setViewportSize({width,height:900})
    const {fits,readable,gateway}=await p.evaluate(()=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect()
      const copy=box('.edit-content')
      const fits=copy.left>0 && copy.right<innerWidth &&
        copy.top>box('.intro .actions').bottom && copy.bottom<box('.plate-label').top
      const readable=['.original','.changed'].every(selector=>{
        const el=document.querySelector('.edit-copy '+selector)
        const size=parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().a
        return size>=15 && getComputedStyle(el).opacity==='1'
      })
      const terminal=box('.terminal > g')
      const gateway=terminal.left>=0 && terminal.right<copy.left &&
        terminal.bottom<box('.plate-label').top &&
        ['.event-action','.event-decision'].every(selector=>{
          const el=document.querySelector('.terminal '+selector)
          const size=parseFloat(getComputedStyle(el).fontSize)*el.getScreenCTM().d
          return size>=(innerWidth<390?9.8:11.8)
        })
      return {fits,readable,gateway}
    })
    assert.ok(fits && readable,'record copy at '+width+'px')
    assert.ok(gateway && await fitsGlass(),'original gateway decision at '+width+'px')
  }
  // Check the curved edge as the receipt feeds, enlarges on phones and rests.
  for(const delay of [2200,900,2400]){
    await p.clock.runFor(delay)
    for(const width of widths){
      await p.setViewportSize({width,height:900})
      const {gap,clearance}=await p.evaluate(()=>{
        const copy=document.querySelector('.edit-content').getBoundingClientRect()
        const paper=document.querySelector('.stock')
        const matrix=paper.getScreenCTM(), length=paper.getTotalLength()
        const xs=Array.from({length:200},(_,i)=>paper.getPointAtLength(i*length/200).matrixTransform(matrix).x)
        const clearance=paper.getBoundingClientRect().top-document.querySelector('.review-note').getBoundingClientRect().bottom
        return {gap:Math.min(...xs)-copy.right,clearance}
      })
      assert.ok(gap>2,'gap between record and receipt at '+width+'px: '+gap)
      assert.ok(clearance>=40,'gap between deadline and receipt at '+width+'px: '+clearance)
    }
  }
  await p.clock.runFor(10000)
  assert.equal(await p.locator('.terminal .event-decision').textContent(),'✓ ALLOWED')
  for(const width of widths){
    await p.setViewportSize({width,height:900})
    assert.ok(await fitsGlass(),'allowed read at '+width+'px')
  }
})

test('the verifier checks the edited copy with the original signature and public key',async t=>{
  const p=await browser.newPage({reducedMotion:'reduce'})
  t.after(()=>p.close())
  await p.addInitScript(()=>{
    const sign=crypto.subtle.sign.bind(crypto.subtle)
    const verify=crypto.subtle.verify.bind(crypto.subtle)
    window.checks=[]
    window.signedEvents=new Map()
    crypto.subtle.sign=async (algo,key,data)=>{
      const sig=await sign(algo,key,data)
      window.signedEvents.set(sig,data)
      return sig
    }
    crypto.subtle.verify=async (algo,key,sig,data)=>{
      const valid=await verify(algo,key,sig,data)
      window.checks.push({entry:JSON.parse(new TextDecoder().decode(data)),key,sig,valid})
      return valid
    }
  })
  await p.goto(url)
  await p.locator('.playback').waitFor()
  const checks=await p.evaluate(async()=>{
    const copy=window.checks.find(row=>row.entry.action==='Delete')
    const read=window.checks.find(row=>row.entry.action==='Read')
    const data=window.signedEvents.get(copy.sig)
    const original=JSON.parse(new TextDecoder().decode(data))
    const count=window.checks.length
    // Verify the untouched denial independently, without adding a third scene.
    const valid=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},copy.key,copy.sig,data)
    return [count,copy.key.type,original.action,original.decision,valid,copy.entry.decision,copy.valid,read.valid]
  })
  assert.deepEqual(checks,[2,'public','Delete','Denied',true,'Allowed',false,true])
})


test('pause freezes motion and receipt reading time, and reduced motion stops the loop',async t=>{
  const p=await timedDemo(t,390)
  const phase=()=>p.locator('.flow').getAttribute('data-phase')
  const pose=()=>p.locator('.traveler').getAttribute('transform')
  const click=selector=>p.locator(selector).evaluate(button=>button.click())
  await p.clock.runFor(1900)
  assert.equal(await phase(),'feed')
  const matrix=await pose()
  const control=p.locator('.playback')
  const icon=()=>control.locator('path').getAttribute('d')
  assert.equal((await control.textContent()).trim(),'')
  assert.equal(await control.getAttribute('aria-label'),'Pause animation')
  const pauseIcon=await icon()
  await click('.playback')
  assert.equal(await control.getAttribute('aria-label'),'Play animation')
  assert.notEqual(await icon(),pauseIcon)
  await p.clock.runFor(13000)
  assert.equal(await pose(),matrix)
  await click('.playback')
  assert.equal(await control.getAttribute('aria-label'),'Pause animation')
  assert.equal(await icon(),pauseIcon)
  await p.clock.runFor(10900)
  assert.equal(await phase(),'idle')
  // Sample the curled paper itself. The corners of the SVG's rectangular
  // bounding box extend beyond the visible outline when the slip rotates.
  const edges=await p.locator('.stock').evaluate(sheet=>{
    const length=sheet.getTotalLength(), matrix=sheet.getScreenCTM()
    const x=Array.from({length:500},(_,i)=>sheet.getPointAtLength(i*length/500).matrixTransform(matrix).x)
    return {left:Math.min(...x),right:Math.max(...x)}
  })
  assert.ok(edges.right-edges.left>80 && edges.right<=390)
  await click('.playback')
  await p.clock.runFor(13000)
  assert.equal(await p.locator('.print-decision').textContent(),'ALTERED')
  await click('.playback')
  await p.clock.runFor(2150)
  assert.equal(await phase(),'idle')
  await p.clock.runFor(1400)
  assert.equal(await phase(),'feed')
  assert.equal(await p.locator('.terminal .event-action').textContent(),'READ')
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.clock.runFor(100)
  await p.locator('.flow[data-phase=idle]').waitFor()
  await p.clock.runFor(20000)
  assert.equal(await phase(),'idle')
  assert.equal(await p.locator('.print-action').textContent(),'READ')
  assert.equal(await control.getAttribute('aria-label'),'How it works')
})

test('the loop suspends offscreen and continues through diagram clicks',async t=>{
  const p=await timedDemo(t)
  const click=selector=>p.locator(selector).evaluate(button=>button.click())
  const scroll=async y=>{
    await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y)
    // Wait for the observed intersection before advancing the simulated clock.
    await p.evaluate(y=>new Promise(resolve=>{
      const observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting===(y===0)){
          observer.disconnect()
          resolve()
        }
      })
      observer.observe(document.querySelector('.steps'))
    }),y)
  }
  await scroll(0)
  await p.clock.runFor(2050)
  const pose=()=>p.locator('.traveler').getAttribute('transform')
  const matrix=await pose()
  await scroll(4000)
  await p.clock.runFor(14000)
  assert.equal(await pose(),matrix)
  await scroll(0)
  await p.clock.runFor(500)
  assert.notEqual(await pose(),matrix)
  for(let i=1;i<=3;i++) await click('.flow-step:nth-child('+i+')')
  assert.equal(await p.locator('.flow figcaption,.flow .detail').count(),0)
  assert.equal(await p.locator('.playback').getAttribute('aria-label'),'Pause animation')
  await p.clock.runFor(11000)
  assert.equal(await p.locator('.print-decision').textContent(),'ALTERED')
  await p.clock.runFor(8500)
  assert.equal(await p.locator('.print-action').textContent(),'READ')
  assert.equal(await p.locator('.print-decision').textContent(),'ALLOWED')
})
