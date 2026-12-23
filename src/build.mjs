import { mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs'
import { layout } from './layout.mjs'
import { home } from './home.mjs'
import { standard, contributors, faq } from './pages.mjs'

function writePage(id,content){
  const dir = id==='overview'?'dist':'dist/'+id
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/index.html',layout(id,content))
}
const people = JSON.parse(readFileSync('data/contributors.json','utf8'))
cpSync('public','dist',{recursive:true})
writePage('overview',home(people.length))
writePage('standard',standard())
writePage('contributors',contributors(people))
writePage('faq',faq())
