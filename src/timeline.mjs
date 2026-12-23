// Static engravings follow the same order as the evidence lifecycle.
const textures = `<svg width="0" height="0" class="definitions" aria-hidden="true"><defs>
<pattern id="timeline-hatch" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
<rect width="4" height="4" fill="var(--pale)"/><path d="M0 0V4" stroke="var(--line)" stroke-width="1.6"/></pattern>
<pattern id="timeline-shade" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)">
<rect width="4" height="4" fill="var(--hair)"/><path d="M0 0V4" stroke="var(--link)" stroke-width="2.5"/></pattern>
</defs></svg>`

const stages = [
  {
    when:'Before', title:'Set the rules',
    description:'The operator defines what the agent may do.',
    art:`<g transform="rotate(-8 49 48)">
      <rect x="20" y="16" width="60" height="73" rx="5" fill="url(#timeline-shade)"/>
      <rect x="17" y="12" width="60" height="73" rx="5" fill="url(#timeline-hatch)"/>
      <rect x="23" y="18" width="48" height="61" rx="1.4"/>
      <path d="M33 25v-9q0-4 4-4h4a6.5 6.5 0 0 1 13 0h4q4 0 4 4v9z" fill="url(#timeline-shade)"/>
      <path d="M36 21v-5h23v5Z"/><circle cx="47.5" cy="11.2" r="2.2"/>
      <path d="M29 34h8v8h-8Zm0 15h8v8h-8Zm0 15h8v8h-8Z" fill="var(--signal)" stroke-width="1.15"/>
      <path d="M43 35h22M43 40h16m-16 10h22m-22 5h15m-15 10h22m-22 5h12" fill="none" stroke-width="1.15"/>
      <path d="m29 37 4 4 8-10M29 52l4 4 8-10" stroke-width="2.8" fill="none"/></g>`
  },
  {
    when:'During', title:'Record the action',
    description:'The system writes each request and outcome, in real time, to a tamper-evident record <strong>separate from the operator’s logs</strong>.',
    art:`<path d="M11 25 21 15H86L76 25Z" fill="url(#timeline-hatch)"/>
      <path d="M76 25 86 15V71L76 81Z" fill="url(#timeline-shade)"/>
      <rect x="10" y="24" width="66" height="57" rx="3" fill="url(#timeline-hatch)"/>
      <rect x="15" y="29" width="56" height="31" rx="2" fill="var(--ink)"/>
      <circle cx="30" cy="44.5" r="12" fill="url(#timeline-hatch)"/><circle cx="56" cy="44.5" r="12" fill="url(#timeline-hatch)"/>
      <path d="M30 34H56M30 55H56" stroke="var(--pale)" fill="none"/>
      <circle cx="30" cy="44.5" r="7" fill="var(--signal)"/><circle cx="56" cy="44.5" r="7" fill="var(--signal)"/>
      <circle cx="30" cy="44.5" r="2.7" fill="var(--ink)"/><circle cx="56" cy="44.5" r="2.7" fill="var(--ink)"/>
      <rect x="15" y="64" width="56" height="12" rx="1.8"/>
      <path d="M19 70h9l3-4 4 7 5-8 3 6 3-2h8" fill="none"/>
      <circle cx="64" cy="70" r="3" fill="var(--signal)"/>
      <path d="M80 31l3-3m-3 9 3-3m-3 9 3-3m-3 9 3-3" fill="none"/>`
  },
  {
    when:'Verify', title:'Verify the evidence',
    description:'Any relevant party can openly verify the outcome and spot later edits.',
    art:`<g transform="rotate(8 45 46)">
      <path d="M15 10h42l13 13v60H15Z" fill="url(#timeline-shade)" transform="translate(4 3)"/>
      <path d="M15 10h42l13 13v60H15Z"/>
      <path d="M57 10v13h13" fill="url(#timeline-hatch)"/>
      <path d="M23 22h24M23 29h37M23 37h39M23 43h39M23 49h17M23 55h12" stroke-width="1.3"/>
      <path d="M22 73q12-31 10-9t13 5" fill="none"/></g>
      <circle cx="62" cy="64" r="23" fill="url(#timeline-shade)"/>
      <circle cx="60" cy="61" r="22" fill="url(#timeline-hatch)"/><circle cx="60" cy="61" r="17" fill="var(--signal)"/>
      <path d="m50 61 7 7 13-15" stroke-width="4" fill="none"/>`
  },
  {
    when:'After', title:'Trace an incident',
    description:'Investigators work from the same tamper-evident record as everyone else.',
    art:`<g transform="rotate(-7 40 39)">
      <rect x="12" y="19" width="54" height="59" rx="2" fill="url(#timeline-shade)"/>
      <rect x="10" y="16" width="54" height="59" rx="2" fill="url(#timeline-hatch)"/>
      <rect x="15" y="21" width="44" height="49"/>
      <path d="M20 28h13m-13 7h29m-29 7h27m-27 7h34m-34 7h29m-29 7h19" stroke-width="1.25"/></g>
      <path d="M63 56l22 24-7 7-23-24z" fill="url(#timeline-shade)"/>
      <path d="m66 63 18 16 3 5-5 5-5-3-16-18z" fill="url(#timeline-hatch)"/>
      <circle cx="53" cy="44" r="24" fill="url(#timeline-shade)"/><circle cx="51" cy="41" r="24" fill="url(#timeline-hatch)"/>
      <circle cx="51" cy="41" r="19" fill="var(--signal)"/>
      <path d="M39 33h19m-22 8h28m-24 8h16" stroke-width="2"/>
      <path d="M36 36q2-9 12-10" stroke="var(--shade)" fill="none"/>`
  },
]

export function timeline(){
  return `${textures}
    <ol class="timeline" aria-label="From permissions to incident review">
      ${stages.map(({when,title,description,art},i)=>`<li>
        <svg class="illustration" aria-hidden="true" viewBox="0 0 96 96" stroke="var(--ink)" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="var(--paper)">${art}</svg>
        ${i<stages.length-1?'<span class="rail" aria-hidden="true"></span>':''}
        <div class="when">[0${i+1}] ${when}</div>
        <h3>${title}</h3><p>${description}</p>
      </li>`).join('')}
    </ol>`
}
