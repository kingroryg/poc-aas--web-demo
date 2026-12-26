import { hash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const versioned = file => file+'?v='+hash('sha256',readFileSync('public/'+file)).slice(0,12)
const stylesheet = versioned('style.css')
const animation = versioned('flow.js')
const shareFile = versioned('proof-of-control.png')
const shareAlt = 'Proof-of-Control. Can you verify what your AI agent did? An exploded view of a flight recorder.'

export const github = 'https://github.com/LFDT-ProofOfControl/ov-poc-standard'
export const draft = 'https://docs.google.com/document/d/1EiiGDwLXvMxoSHp3Ru56AhR2u9gNd-6Fjs_CKZ4kU-w/edit?tab=t.uxpkscqh0nij'
export const society = 'https://advancedaisociety.org'
export const slack = society+'/slack'
export const join = 'https://forms.gle/3tqcGHQyLi3d5bzv5'
export const repo = file => github+'/blob/master/'+file
export const checklist = {url:repo('0.1/en/0x94-Appendix-E_Audit-Checklist.md'),requirements:127}
export const reviewDeadline = '<small class="review-note" hidden>Comments close <time datetime="2026-12-31">December 31, 2026</time></small>'
export const external = 'target="_blank" rel="noopener noreferrer"'
export const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const arrow = (way='up-right') => `<svg viewBox="0 0 24 24" class="arrow ${way}" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 12H20M12 4L20 12 12 20"/></svg>`
export const linkOut = (href,text,cls='') => `<a class="link-out ${cls}" href="${href}" ${external}>${text}${arrow()}</a>`
export const chapter = (number,title,attrs='') => `<h2 ${attrs} class="chapter"><span>§ ${number}.0</span>${title}</h2>`

const meta = {
  overview:['Proof-of-Control | Advanced AI Society','Can you verify what your AI agent did? Follow two gateway decisions from capture to verification and see what happens when a record changes.'],
  standard:['The standard | Proof-of-Control','What to record when an agent acts, who can verify it, and how to compare the four Verifiability Tiers.'],
  contributors:['Contributors | Proof-of-Control','Read six perspectives on AI verification and search the Proof-of-Control contributor directory.'],
  faq:['Frequently asked questions | Proof-of-Control','Read the official answers about what Proof-of-Control verifies, how it works with existing controls, and how to contribute.'],
}

export function layout(page,content,{baseURL,pageURL,launch,structuredData}) {
  const home = page==='overview'
  const root = home ? './' : '../'
  const [title,description] = meta[page].map(escape)
  const shareImage = new URL(shareFile,baseURL).href
  // Keep literal angle brackets in source text from closing the script tag.
  const jsonLD = structuredData
    ? `<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<','\\u003c')}</script>\n`
    : ''
  const mark = root+'mark.svg?v=2'
  const brand = `<a class="brand" href="${root}"><img src="${mark}" width="84" height="80" alt="">Proof-of-Control</a>`
  const links = [['overview','Overview',root],['protocol','How it works',home?'#protocol':root+'#protocol'],['standard','Standard',root+'standard/'],['contributors','Contributors',root+'contributors/'],['faq','FAQ',root+'faq/']]
  const nav = (footer=false) => links
    .filter(([id])=>footer || (id!=='overview' && id!=='protocol'))
    .map(([id,name,href])=>`<a href="${href}"${id===page?' aria-current="page"':''}>${name}</a>`).join('')
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
${launch?'':'<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Proof-of-Control">
<meta property="og:url" content="${pageURL}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${shareImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${shareAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${shareImage}">
<meta name="twitter:image:alt" content="${shareAlt}">
<meta name="theme-color" content="#F0EDEA">
<link rel="icon" type="image/svg+xml" sizes="any" href="${mark}">
<link rel="preload" href="${root}fonts/jost.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}${stylesheet}">
<noscript><style>
  .menu, .directory-tools, .js-only {display:none}
  @media(max-width:900px){
    .site-header{flex-wrap:wrap}
    .site-header nav{display:flex;flex-wrap:wrap;gap:0 18px;width:100%;order:3}
  }
</style></noscript>
${home?`<script src="./${animation}" defer></script>`:''}
${page==='contributors'?'<script src="../voices.js" defer></script>':''}
<script src="${root}app.js" defer></script>
${jsonLD}</head>
<body class="${page}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header wrap">
  ${brand}
  <nav id="nav" aria-label="Main">${nav()}</nav>
  <a class="github" href="${github}" ${external}><img src="${root}github.svg" width="28" height="28" alt="Proof-of-Control on GitHub"></a>
  <button class="menu" aria-label="Open menu" aria-controls="nav" aria-expanded="false"><span></span><span></span></button>
</header>
<main id="main" class="wrap">${content}</main>
<footer id="footer">
  <div class="wrap footer-content">
    <div class="footer-logos">
      ${brand}
      <div class="footer-supporters">
        <div role="group" aria-labelledby="maintainer-label">
          <span id="maintainer-label">Maintained by</span>
          <a href="${society}" ${external}><img src="${root}advanced-ai-society.png" width="1193" height="71" alt="Advanced AI Society"></a>
        </div>
        <div role="group" aria-labelledby="host-label">
          <span id="host-label">Hosted as a lab at</span>
          <a href="https://www.lfdecentralizedtrust.org/" ${external}><img src="${root}lfdt-horizontal-color.svg" width="699" height="39" alt="LF Decentralized Trust"></a>
        </div>
      </div>
    </div>
    <nav aria-label="Footer">${nav(true)}</nav>
    <div class="footer-resources">
      ${linkOut(slack,'Slack')}
      ${linkOut(github,'GitHub')}
      ${linkOut(repo('LICENSE.md'),'Apache 2.0 license')}
      ${linkOut(society+'/contact','Contact')}
    </div>
  </div>
</footer>
</body>
</html>`
}
