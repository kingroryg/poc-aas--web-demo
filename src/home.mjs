import { timeline } from './timeline.mjs'
import { definitions, terminal, recorder, printer } from './figure.mjs'
import { chapter, arrow, checklist, escape, external, linkOut, draft, github, repo, join, society, slack, reviewDeadline } from './layout.mjs'

const stages = [
  [terminal,'Agent activity'],
  [recorder,'Flight recorder'],
  [printer,'<span class="wide-label">Independent </span>verifier']
]
function diagram(){
  return `<figure class="flow" data-phase="idle" aria-label="How an independent verifier checks a recorded event">
    ${definitions}
    <div class="steps">
      ${stages.map(([draw,title],i)=>`<div class="flow-step">
        ${draw()}<span class="plate-label"><span>[0${i+1}]</span> ${title}</span>
      </div>`).join('')}
      ${[1,2].map(i=>`<svg class="route route-${i}" aria-hidden="true" viewBox="0 0 110 19" fill="none"><path d="M0 9.5H102" stroke="currentColor" stroke-width="1.6" stroke-dasharray="8 5"/><path d="M97 2L110 9.5 97 17 100 9.5Z" fill="currentColor"/><circle class="signal" r="4.3" cx="0" cy="9.5" fill="currentColor" opacity="0"/></svg>`).join('')}
    </div>
    <button class="playback js-only" type="button" aria-label="Pause animation" hidden>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path/></svg>
    </button>
  </figure>`
}

const talk = (start,speaker,title) => linkOut(
  'https://www.youtube.com/live/hE4DxdODw58?t='+start,
  `<svg class="watch" viewBox="0 0 32 32" aria-hidden="true">
     <circle cx="16" cy="16" r="14.8" stroke="currentColor" fill="none" stroke-width="1.4"/>
     <path d="M13 10l9 6-9 6z" fill="currentColor"/>
   </svg><span>${title}<small>${speaker}</small></span>`, 'talk')

export function home(people){
  const board=people.filter(p=>p.group==='Distinguished Review Board' && p.portrait).slice(0,6)
  return `<div class="hero">
    <h1>Can you verify what <em>your AI agent did?</em></h1>
    <div class="intro">
      <p>Proof-of-Control is an open standard for checking whether AI agents stayed within their limits.</p>
      <div class="actions">${linkOut(draft,'<span data-review-label="Read and comment">Read the draft</span>','button primary')}<a class="button" href="#protocol">How it works ${arrow('down')}</a></div>
      ${reviewDeadline}
    </div>
    ${diagram()}
    <div class="stamp">
      <ul class="project-stats" aria-label="Standard at a glance">
        <li><a href="./contributors/"><b>${people.length}</b> <span>contributors</span></a></li>
        <li><a href="${checklist.url}" ${external}><b>${checklist.requirements}</b> <span>requirements</span></a></li>
        <li><a href="./standard/#domains"><b>6</b> <span>domains</span></a></li>
        <li>v1.0 target <time datetime="2027-02-01">Feb 1, 2027</time></li>
      </ul>
    </div>
  </div>
  <section class="manual-section" id="protocol">
    ${chapter(1,'How it works')}
    <div class="section-copy">
      <p>A tamper-evident record lets any relevant party openly verify whether an agent followed its rules.</p>
    </div>
    ${timeline()}
    <a href="./standard/#tiers" class="inline" id="verifiability-tiers">Compare the four tiers ${arrow('right')}</a>
  </section>
  <section class="manual-section" id="github">
    ${chapter(2,'Explore on GitHub')}
    <div class="section-copy">
      <div class="ruled-links">
        ${linkOut(github+'/tree/master/0.1/en','Read the requirements')}
        ${linkOut(repo('impl/README.md'),'Run the reference implementation')}
        ${linkOut(checklist.url,'Use the audit checklist')}
        ${linkOut(repo('mappings/README.md'),'See how it maps to NIST, ISO and SOC 2')}
        ${linkOut(repo('paper/README.md'),'Read the research paper')}
        ${linkOut(repo('CONTRIBUTING.md'),'Contribute')}
      </div>
    </div>
  </section>
  <section class="manual-section" id="talks">
    ${chapter(3,'Watch the talks')}
    <div class="ruled-links">
      ${talk(4065,'Tricia Wang','What is Proof-of-Control?')}
      ${talk(4991,'Jim Schwoebel','What could Proof-of-Control have shown in the OpenAI and Hugging Face incident?')}
    </div>
  </section>
  <section class="manual-section" id="get-involved">
    <div>
      ${chapter(4,'Get involved')}
      <a class="meet" href="./contributors/">
        <span class="faces">${board.map(p=>`<img class="portrait" src="./${escape(p.portrait)}" width="44" height="44" alt="" loading="lazy" decoding="async">`).join('')}</span>
        <span class="inline">Meet the contributors ${arrow('right')}</span>
      </a>
    </div>
    <div class="ruled-links">
      ${linkOut(draft,'<span data-review-label="Comment on the v1.0 draft">Read the v1.0 draft</span>')}
      ${linkOut(join,'<span id="founding-contributors">Apply as a founding contributor <small>Individuals · Google sign-in required</small></span>')}
      ${linkOut(society+'/consortium#membership','<span>Join the Verifiable AI Consortium <small>Organizations</small></span>')}
      ${linkOut(slack,'Join the discussion on Slack')}
    </div>
  </section>`
}
