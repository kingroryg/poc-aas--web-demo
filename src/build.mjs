import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { readContributors } from './directory.mjs'
import { layout } from './layout.mjs'
import { home } from './home.mjs'
import { standard, contributors, tierDefinitions } from './pages.mjs'
import { buildFAQ } from './faq.mjs'

function writePage(id,content){
  const dir = id==='overview'?'dist':'dist/'+id
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/index.html',layout(id,content))
}
const people = readContributors()
cpSync('public','dist',{recursive:true})
writePage('overview',home(people))
writePage('standard',standard())
writePage('contributors',contributors(people))
writePage('faq',await buildFAQ(tierDefinitions))
