import { existsSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'

// The directory uses one CSV record per line. Quoted titles can contain
// commas, and a pair of double quotes represents one literal quote.
function fields(line,number) {
  const input=','+line
  const field=/,(?:"((?:[^"]|"")*)"|([^",]*))(?=,|$)/gy
  const values=[]
  while(field.lastIndex<input.length){
    const match=field.exec(input)
    if(!match) throw new Error('Invalid contributor CSV at line '+number)
    values.push(match[1]?.replaceAll('""','"') ?? match[2])
  }
  if(values.length!==6) throw new Error('Expected six fields at line '+number)
  return values
}

function portraitPath(photo) {
  if(!photo) return ''
  const slug=basename(new URL(photo).pathname,'.jpg')
  // The regular ken-huang.webp is the larger testimonial portrait.
  const file='portraits/'+(slug==='ken-huang'?'ken-huang-96':slug)+'.webp'
  if(!existsSync('public/'+file)) throw new Error('Missing directory portrait '+file)
  return file
}

export function readContributors() {
  const csv=readFileSync('data/proof-of-control-contributors.csv','utf8')
  const [header,...lines]=csv.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/)
  if(header!=='Group,Name,Role,Profile link,Link type,Photo link'){
    throw new Error('Unexpected contributor CSV columns')
  }
  return lines.map((line,i)=>{
    const [group,name,role,url,linkType,photo]=fields(line,i+2)
    if(new URL(url).protocol!=='https:') throw new Error('Expected an HTTPS profile for '+name)
    return {group,name,role,url,linkType,portrait:portraitPath(photo)}
  })
}
