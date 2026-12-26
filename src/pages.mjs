import {readFileSync} from 'node:fs'
import {arrow, chapter, draft, escape, github, join, linkOut, repo, society, external, reviewDeadline} from './layout.mjs'

const voices = JSON.parse(readFileSync('data/perspectives.json','utf8'))
const organizations = JSON.parse(readFileSync('data/organizations.json','utf8'))
const sections = JSON.parse(readFileSync('data/standard.json','utf8'))
const chapterLink = number => repo('0.1/en/0x10-C'+String(number).padStart(2,'0')+'-'+sections[number-1][2]+'.md')
const tierDefinitions = chapterLink(8)+'#the-four-tiers'
const tierRows = [
  ['Assertion','The operator says the agent followed the rule.'],
  ['Attestation','An auditor verifies the operator’s records with privileged access.'],
  ['Trust-minimized','Anyone can verify the evidence after an action. Missing records can go undetected.'],
  ['Self-enforcing','The system verifies continuously. Each action in scope requires evidence before it can proceed.']
]
function tierLinks(start,end){
  return tierRows.slice(start-1,end).map(([name,description],i)=>`
    <li><a class="tier-link" href="${tierDefinitions}" ${external}>
      <span class="code">Verifiability Tier ${start+i}</span>
      <div><strong>${name}</strong>${description}</div>${arrow()}
    </a></li>`).join('')
}

function requirements(start,end){
  return `<div class="requirements">${sections.slice(start-1,end).map(([name,prompt],i)=>`
    <a href="${chapterLink(start+i)}" ${external}>
    <span class="code">C${start+i}</span><span><strong>${name}</strong>${prompt}</span>${arrow()}</a>`).join('')}</div>`
}

export function standard() {
  return `
    <div class="page-intro">
      <h1>The <em>standard</em></h1>
      <p>What to capture when an agent acts and how an independent reviewer can verify it.</p>
      <div class="actions">${linkOut(draft,'Read the draft','button primary')}${linkOut(github,'View on GitHub','button')}</div>
      ${reviewDeadline}
    </div>
    <section class="manual-section" id="tiers">
      ${chapter(1,'Verifiability Tiers')}
      <div class="section-copy">
        <p>Proof-of-Control requires Verifiability Tier 3 or 4.</p>
        <div class="verification-heading"><h3 id="human">Human verification</h3></div>
        <ol class="tiers" aria-labelledby="human">${tierLinks(1,2)}</ol>
        <div class="verification-heading machine">
          <h3 id="machine">Machine verification</h3>
          <span>Proof-of-Control starts here${arrow('down')}</span>
        </div>
        <ol class="tiers machine" aria-labelledby="machine" start="3">${tierLinks(3,4)}</ol>
        ${linkOut(tierDefinitions,'Read the Verifiability Tier definitions','inline')}
      </div>
    </section>
    <section class="manual-section" id="domains">
      ${chapter(2,'Six domains')}
      <div class="section-copy">${requirements(1,6)}</div>
    </section>
    <section class="manual-section" id="evidence">
      ${chapter(3,'Evidence and scope')}
      <div class="section-copy">
        ${requirements(7,10)}
        ${linkOut(repo('schema/README.md'),'Evidence schemas','inline')}
      </div>
    </section>
    <section class="manual-section" id="draft">
      ${chapter(4,'Working draft')}
      <div class="section-copy">
        <div class="ruled-links">
        ${linkOut(draft,'<span data-review-label="Comment on the v1.0 draft">Read the v1.0 draft</span>')}
        ${linkOut(repo('0.1/en/0x93-Appendix-D_Open-Issues.md'),'Open issues')}
        ${linkOut(repo('docs/roadmap.md'),'Roadmap')}
        ${linkOut(repo('docs/governance.md'),'Governance')}
        </div>
      </div>
    </section>`
}

const voiceSource=society+'/proof-of-control#voices'
function perspective({name,role,url,portrait,excerpt},i){
  // Keep the source's double hyphens together across line breaks.
  const quote=escape(excerpt).replace(/-- \w+/g,'<span class="keep-together">$&</span>')
  return `<figure class="voice" aria-roledescription="slide" aria-label="${i+1} of ${voices.length}">
    <figcaption>
      <img class="portrait" src="../portraits/${portrait}.webp" width="56" height="56" alt="">
      <span>${linkOut(url,escape(name))}<small>${escape(role)}</small></span>
    </figcaption>
    <blockquote cite="${voiceSource}">“${quote}”</blockquote>
  </figure>`
}
function perspectives(){
  return `<section id="voices" aria-label="Perspectives on open verification">
    <div class="voice-bar">
      <div class="voice-controls" hidden>
        <button class="voice-toggle" type="button" aria-label="Pause testimonials">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path class="pause" d="M6 4h4v16H6zm8 0h4v16h-4z"/>
            <path class="play" d="M6 3.5 20 12 6 20.5z"/>
          </svg>
        </button>
        <button class="voice-prev" type="button" aria-label="Previous testimonial">${arrow('left')}</button>
        <span class="voice-index" aria-hidden="true"><span>01</span> / ${String(voices.length).padStart(2,'0')}</span>
        <button class="voice-next" type="button" aria-label="Next testimonial">${arrow('right')}</button>
        <span class="voice-status" role="status" aria-atomic="true"></span>
      </div>
      ${linkOut(voiceSource,'Full statements','inline')}
    </div>
    <div class="voice-window">${voices.map(perspective).join('')}</div>
  </section>`
}

function contributor({portrait,name,role,url}){
  const photo=portrait
    ? `<img class="portrait" src="../${escape(portrait)}" width="48" height="48" alt="" loading="lazy" decoding="async">`
    : '<div class="portrait" aria-hidden="true"></div>'
  return `<li><a href="${escape(url)}" ${external}>${photo}<strong>${escape(name)}</strong> <span>${escape(role)}</span>${arrow()}</a></li>`
}

export function contributors(people){
  const groups = [...new Set(people.map(p=>p.group))]
  return `<div class="page-intro">
      <h1><em>Contributors</em></h1>
      <p>Ken Huang and Tricia Wang co-chair the working group at the <a href="${society}/about" ${external}>Advanced AI Society</a>’s <a href="${society}/lab" ${external}>Open Verification Lab</a>.</p>
      <div class="contribute">${linkOut(join,'Apply to join','inline')}${linkOut(repo('CONTRIBUTING.md'),'Contribution guide','inline')}</div>
      <small>Applications require Google sign-in.</small>
    </div>
    ${perspectives()}
    <section id="directory" class="directory" aria-label="Contributor directory">
      <div class="directory-tools">
        <label class="search">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>
          <input type="search" placeholder="Name, role or organization" aria-label="Search by name, role or organization">
        </label>
        <select aria-label="Contributor group"><option value="">All groups</option>${groups.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select>
        <span class="code" id="count" role="status">${people.length} people</span>
      </div>
      <details class="organizations" hidden>
        <summary><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 10h16"/><path d="M10 2v16"/></svg>Browse by organization</summary>
        <p>Contributors participate as individuals.</p>
        <ul>${organizations.map(name=>`<li><button type="button">${escape(name)}</button></li>`).join('')}</ul>
      </details>
      <div class="no-results" hidden><p>No matches.</p><button class="text-button">Clear filters</button></div>
      ${groups.map((name,i)=>`<section class="manual-section directory-group" data-group="${i}">
        ${chapter(i+1,escape(name))}
        <ul>${people.filter(p=>p.group===name).map(contributor).join('')}</ul>
      </section>`).join('')}
    </section>`
}

const questions = [
  ['What the evidence shows',[
    ['What can I verify?', 'You can check whether an agent followed a specific rule, such as writing only to an approved folder. You still decide whether that rule was adequate.',chapterLink(7)],
    ['Why compare it to a flight recorder?', 'The system captures evidence as events happen. Investigators can later check the same record independently.',chapterLink(7)],
    ['Who allows or blocks an action?', 'A control such as a gateway enforces the policy. Proof-of-Control defines the evidence needed to check that the control worked.',chapterLink(4)],
    ['Can a blocked request have a valid signature?', 'Yes. The gateway can deny a request and sign that decision. Editing the decision breaks the signature check.',chapterLink(7)],
    ['Is a signed log enough?', 'No. An operator can sign an inaccurate account. The evidence must also connect the record to the system that handled the action.',chapterLink(8)],
    ['Does it cover every action?', 'The operator declares the scope. Tier 3 lets reviewers check available records. Tier 4 requires evidence for each action in scope.',chapterLink(10)],
    ['What private data can a reviewer see?', 'That depends on what the system discloses. A reviewer might check a folder restriction using a file path without reading the file.',chapterLink(2)]
  ]],
  ['In practice',[
    ['Where does evidence come from?', 'The system captures evidence where it applies a control, such as the gateway handling a tool call. Account for every route to that tool.',repo('0.1/en/0x03-Using-Proof-of-Control.md')],
    ['Does this work with local or closed models?', 'Yes. The evidence concerns actions, so the model can run locally or through a hosted API.',chapterLink(9)],
    ['Do I need a particular technology?', 'Implementers choose the mechanism and disclose its trust assumptions. The draft lists options including hardware attestation and zero-knowledge proofs.',repo('0.1/en/0x91-Appendix-B_Proof-Mechanism-Inventory.md')],
    ['How does this differ from formal verification?', 'Formal verification can establish properties of code. Proof-of-Control asks what happened when a specific agent acted.',repo('docs/standards-landscape.md')],
    ['How long can I rely on the evidence?', 'Plan for the full retention period. The security chapter covers long-term verification and post-quantum signatures.',chapterLink(6)],
    ['Can I try an implementation?', 'The repository includes working examples and sample evidence.',repo('impl/README.md')]
  ]],
  ['Audits and risk',[
    ['When is independent verification useful?', 'When a customer, auditor or incident responder needs to check an action without relying on the operator’s account.',repo('docs/why-verification-matters.md')],
    ['How does it fit with existing standards?', 'An auditor can compare the evidence with existing requirements. The project maps them to frameworks including SOC 2 and ISO/IEC 42001.',repo('mappings/README.md')],
    ['How could insurers use it?', 'A claims reviewer could check who authorized an agent, what it attempted and which controls held.',society+'/consortium/insurance'],
    ['Does a record settle responsibility?', 'A record can help reconstruct an incident. Responsibility may also depend on contracts, policy choices and other facts.',repo('docs/faq.md')],
    ['Is certification available?', 'The project is still developing its certification program.',repo('docs/roadmap.md')]
  ]],
  ['Working draft',[
    ['What stage is the standard at?', 'The Society publishes the v1.0 working draft. GitHub tracks open issues and proposed changes.',repo('0.1/en/0x93-Appendix-D_Open-Issues.md')],
    ['Who develops the standard?', 'The Advanced AI Society convenes the working group. LF Decentralized Trust hosts the lab.',repo('docs/governance.md')],
    ['Which license applies?', 'The project uses the Apache License 2.0.',repo('LICENSE.md')],
    ['How can I contribute?', 'Individuals can apply to help write or review the standard. Organizations can join the Verifiable AI Consortium.','../#get-involved']
  ]]
]

export function faq(){
  return `<div class="page-intro"><h1>Common <em>questions</em></h1></div>
    ${questions.map(([title,items],i)=>`<section class="manual-section">${chapter(i+1,title)}
        <div class="questions">${items.map(([q,a,url])=>`<details>
        <summary>${q}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M0 10H20"/><path d="M10 0V20"/></svg></summary>
        <div><p>${a}</p>${url.startsWith('../')?`<a class="inline" href="${url}">Ways to participate ${arrow('right')}</a>`:linkOut(url,url.includes('insurance')?'Insurance Working Group':'Details on GitHub','inline')}</div>
      </details>`).join('')}</div>
    </section>`).join('')}
    <div class="more">${linkOut(repo('docs/faq.md'),'Technical FAQ on GitHub','inline')}</div>`
}
