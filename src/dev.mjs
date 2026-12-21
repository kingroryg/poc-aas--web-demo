// Rebuild the same static files used in production, including imported data.
import { execFileSync } from 'node:child_process'
import { watch } from 'node:fs'
import { createServer } from 'vite'

const build = () => execFileSync(process.execPath, ['src/build.mjs'], { stdio: 'inherit' })
build()
const server = await createServer({ root:'dist', server:{ host:'127.0.0.1' } })
await server.listen()
server.printUrls()
let debounce
for (const folder of ['src','public','data']) {
  watch(folder,{recursive:true},()=>{
    clearTimeout(debounce)
    debounce = setTimeout(()=>{
      try { build() }
      catch { console.error('Build failed. Save your changes to retry.') }
    },120)
  })
}
