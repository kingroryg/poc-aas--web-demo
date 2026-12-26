import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { readContributors } from './directory.mjs'
import { layout } from './layout.mjs'
import { home } from './home.mjs'
import { standard, contributors, tierDefinitions } from './pages.mjs'
import { buildFAQ } from './faq.mjs'
import { buildTarget, discoveryFiles } from './discovery.mjs'

const site=buildTarget(process.argv.slice(2))
const urls={}
function writePage(id,content,structuredData){
  const path=id==='overview'?'':id+'/'
  const dir=site.output+'/'+path
  urls[id]=new URL(path,site.baseURL).href
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'index.html',layout(id,content,{...site,pageURL:urls[id],structuredData}))
}
const people = readContributors()
cpSync('public',site.output,{recursive:true})
writePage('overview',home(people))
writePage('standard',standard())
writePage('contributors',contributors(people))
const faq=await buildFAQ(tierDefinitions,site.output+'/faq')
writePage('faq',faq.content,faq.structuredData)
if(site.launch){
  for(const [name,contents] of Object.entries(discoveryFiles(urls))){
    writeFileSync(site.output+'/'+name,contents)
  }
}
