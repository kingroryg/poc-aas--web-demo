import { mkdirSync, cpSync, writeFileSync } from 'node:fs'
import { layout } from './layout.mjs'
import { home } from './home.mjs'
import { standard, contributors, faq } from './pages.mjs'

function writePage(id,content){
  const dir = id==='overview'?'dist':'dist/'+id
  mkdirSync(dir,{recursive:true})
  writeFileSync(dir+'/index.html',layout(id,content))
}
cpSync('public','dist',{recursive:true})
writePage('overview',home())
writePage('standard',standard())
writePage('contributors',contributors())
writePage('faq',faq())
