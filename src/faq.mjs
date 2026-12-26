import { writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import MarkdownIt from 'markdown-it'
import { chapter, escape, external, github, linkOut, repo } from './layout.mjs'

const documentURL=repo('docs/faq.md')
const sourceURL=github.replace('github.com','raw.githubusercontent.com')+'/master/docs/faq.md'
const groups=new Map([[1,'What the evidence shows'],[4,'In practice'],[13,'Audits and risk'],[16,'Working draft']])

async function download(url){
  for(let attempt=1; ; attempt++){
    try {
      const response=await fetch(url,{signal:AbortSignal.timeout(15000)})
      if(!response.ok) throw new Error('HTTP '+response.status)
      return await response.text()
    } catch(error) {
      if(attempt===3) throw new Error('Could not fetch '+url,{cause:error})
      await delay(500*attempt)
    }
  }
}

export function parseFAQ(source){
  const sections=source.replaceAll('\r\n','\n').split(/^## /m).slice(1)
  const entries=[]
  for(const section of sections){
    if(section.startsWith('Contents\n')) continue
    const [heading,...body]=section.split('\n')
    const match=heading.match(/^(\d+) · (.+)$/)
    const answer=body.join('\n').trim().replace(/\n---$/,'').trim()
    if(!match || Number(match[1])!==entries.length+1 || !answer){
      throw new Error('Unexpected FAQ section: '+heading)
    }
    entries.push({number:Number(match[1]),question:match[2],answer})
  }
  if(entries.length<18) throw new Error('Incomplete official FAQ')
  return entries
}

// Only accept the repository's diagram markup. All other Markdown is
// rendered with raw HTML disabled, including in table cells and links.
function preparePictures(answer,darkSources){
  return answer.replace('<!-- site-figure: gap-chart -->','')
    .replace(/<p align="center">\s*<picture>([\s\S]*?)<\/picture>\s*<\/p>/g,(_,markup)=>{
      const src=markup.match(/\bsrc="([^"]+)"/)?.[1]
      const alt=markup.match(/\balt="([^"]+)"/)?.[1]
      const dark=markup.match(/\bsrcset="([^"]+)"/)?.[1]
      if(!src || !alt) throw new Error('Incomplete FAQ diagram')
      if(dark) darkSources.set(src,dark)
      return '!['+alt+']('+src+')'
    })
}

// Wide comparisons stack on small screens. Keep the original header row
// for assistive technology and repeat its labels visually beside each value.
function responsiveTables(md){
  md.renderer.rules.table_open=(tokens,i,opts,env)=>{
    const headers=[]
    let numeric=false
    for(let j=i+1;tokens[j].type!=='thead_close';j++){
      if(tokens[j].type!=='th_open') continue
      headers.push(tokens[j+1].content)
      if(tokens[j].attrGet('style')==='text-align:right') numeric=true
    }
    env.columns=headers
    env.cell=0
    const stack=headers.length>2 && !numeric
    return `<table class="faq-table${stack?' comparison':''}" aria-labelledby="question-${env.number}" role="table">\n`
  }
  md.renderer.rules.td_open=(tokens,i,opts,env,renderer)=>{
    tokens[i].attrSet('data-label',env.columns[env.cell++ % env.columns.length])
    return renderer.renderToken(tokens,i,opts)+'<span>'
  }
  md.renderer.rules.td_close=()=>'</span></td>\n'
}

// Read the same parsed blocks used for the page, including table cells,
// link labels and code. Diagrams have no visible text in the answer.
function answerText(tokens){
  return tokens.map(token=>{
    if(token.type==='fence' || token.type==='code_block') return token.content.trimEnd()
    if(token.type!=='inline') return ''
    return token.children.map(part=>{
      if(part.type==='softbreak' || part.type==='hardbreak') return ' '
      if(part.type==='image') return ''
      return part.content
    }).join('')
  }).filter(Boolean).join(' ')
}

export function renderFAQ(entries,tierURL){
  const md=new MarkdownIt()
  responsiveTables(md)
  const darkSources=new Map()
  const images=new Map()
  function imageFile(src){
    const file=src.match(/^\.\.\/images\/diagrams\/([\w-]+\.svg)$/)?.[1]
    if(!file) throw new Error('Unexpected FAQ diagram path '+src)
    images.set(file,new URL(src,sourceURL))
    return file
  }
  md.renderer.rules.image=(tokens,i)=>{
    const src=tokens[i].attrGet('src')
    const file=imageFile(src)
    const dark=darkSources.get(src)
    const alternate=dark ? `<source media="(prefers-color-scheme: dark)" srcset="${imageFile(dark)}">` : ''
    return `<a class="faq-diagram" href="${images.get(file)}" ${external} title="Open full-size diagram"><picture>${alternate}<img src="${file}" alt="${escape(tokens[i].content)}"></picture><svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7"/></svg></a>`
  }
  md.renderer.rules.link_open=(tokens,i)=>{
    const href=tokens[i].attrGet('href')
    // Two links in the Markdown point to the original Society landing page.
    const url=new URL(href==='/proof-of-control#verifiability-tiers'?tierURL:href,documentURL)
    if(url.protocol!=='https:') throw new Error('Unexpected FAQ link '+href)
    return `<a href="${escape(url.href)}" ${external}>`
  }
  const sections=[]
  const structuredData={'@context':'https://schema.org','@type':'FAQPage',mainEntity:[]}
  for(const {number,question,answer} of entries){
    if(groups.has(number)) sections.push({title:groups.get(number),items:[]})
    const env={number}
    const tokens=md.parse(preparePictures(answer,darkSources),env)
    const html=md.renderer.render(tokens,md.options,env)
    structuredData.mainEntity.push({
      '@type':'Question',
      name:question,
      acceptedAnswer:{'@type':'Answer',text:answerText(tokens)}
    })
    sections.at(-1).items.push(`<details>
        <summary id="question-${number}">${escape(question)}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M0 10H20"/><path d="M10 0V20"/></svg></summary>
        <div class="answer">${html}</div>
      </details>`)
  }
  const content=`<div class="page-intro"><h1>Common <em>questions</em></h1></div>
    ${sections.map(({title,items},i)=>`<section class="manual-section">${chapter(i+1,title)}
      <div class="questions">${items.join('\n')}</div>
    </section>`).join('\n')}
    <div class="more">${linkOut(documentURL,'Official FAQ on GitHub','inline')}
      <small>© Advanced AI Society and the Proof-of-Control contributors. <a href="Apache-2.0.txt" ${external}>Apache 2.0</a><br>Layout and links adapted for this site.</small>
    </div>`
  return {content,images,structuredData}
}

export async function buildFAQ(tierURL,output){
  const entries=parseFAQ(await download(sourceURL))
  const {content,images,structuredData}=renderFAQ(entries,tierURL)
  await Promise.all(Array.from(images,async ([name,url])=>{
    const svg=await download(url)
    if(!svg.includes('<svg ') || !svg.includes('</svg>')) throw new Error('Invalid diagram '+name)
    writeFileSync(output+'/'+name,svg)
  }))
  console.log('Loaded '+entries.length+' questions from '+documentURL)
  return {content,structuredData}
}
