import { escape, github, repo } from './layout.mjs'

export function buildTarget(args){
  if(!args.length){
    return {output:'dist',baseURL:'https://smunshi.net/poc-aas--web-demo/',launch:false}
  }
  const [mode,address]=args
  const base=URL.parse(address)
  // robots.txt must be served from the host root.
  if(mode!=='--launch' || args.length!==2 || base?.protocol!=='https:' || base.href!==base.origin+'/'){
    throw new Error('Provide the HTTPS site root with npm run build:launch -- https://your-domain.example/')
  }
  return {output:'dist-launch',baseURL:base.href,launch:true}
}

export function discoveryFiles(urls){
  return {
    'sitemap.xml':`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.values(urls).map(url=>'  <url><loc>'+escape(url)+'</loc></url>').join('\n')}
</urlset>
`,
    'robots.txt':`User-agent: *
Allow: /

Sitemap: ${urls.overview}sitemap.xml
`,
    'llms.txt':`# Proof-of-Control

> An open standard for verifying whether AI agents stayed within their assigned limits. Existing controls make the decisions. Proof-of-Control defines the evidence for checking them.

## Guide

- [Overview](${urls.overview}) shows how verification detects an altered record.
- [Standard](${urls.standard}) covers the six domains and four Verifiability Tiers.
- [Contributors](${urls.contributors}) lists the working group and contributors.
- [FAQ](${urls.faq}) contains the official questions and answers.

## Primary sources

- [Standard repository](${github})
- [Official FAQ](${repo('docs/faq.md')})
`
  }
}
