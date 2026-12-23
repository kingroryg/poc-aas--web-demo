const menu = document.querySelector('.menu')
const nav = document.querySelector('#nav')
function setOpen(open) {
  nav.classList.toggle('visible',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open ? 'Close menu' : 'Open menu')
}
menu.addEventListener('click',()=>{
  const open=!nav.classList.contains('visible')
  setOpen(open)
  if(open) nav.querySelector('a').focus({preventScroll:true})
})
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) setOpen(false)
})
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && nav.classList.contains('visible')){
    setOpen(false)
    menu.focus()
  }
})
document.addEventListener('focusin',event=>{
  if(!event.target.closest('.site-header')) setOpen(false)
})

// Keep the draft accessible when the comment period ends. The deadline
// includes the entire closing day in the visitor’s local time zone.
const notice=document.querySelector('.review-note')
if(notice){
  const [year,month,day]=notice.querySelector('time').dateTime.split('-').map(Number)
  const closesAt=new Date(year,month-1,day+1).getTime()
  const labels=[...document.querySelectorAll('[data-review-label]')].map(el=>[el,el.textContent])
  function updateReview(){
    const remaining=closesAt-Date.now()
    notice.hidden=remaining<=0
    for(const [label,defaultText] of labels){
      label.textContent=remaining>0 ? label.dataset.reviewLabel : defaultText
    }
    // Update open tabs at midnight without exceeding the browser's timer limit.
    if(remaining>0) setTimeout(updateReview,Math.min(remaining,86400000))
  }
  updateReview()
}

async function animationRecords(){
  // This is a local integrity check on sample data, not proof that a real
  // operation happened. Only the recorder needs access to the signing key.
  const algo = {name:'ECDSA',hash:'SHA-256'}
  const encoder = new TextEncoder()
  const pair = await window.crypto?.subtle?.generateKey(
    {name:algo.name,namedCurve:'P-256'},false,['sign','verify']
  ).catch(()=>null)
  const bytes = entry => encoder.encode(JSON.stringify(entry))
  async function check(publicKey,entry,signature){
    if(!signature) return null
    return crypto.subtle.verify(algo,publicKey,signature,bytes(entry)).catch(()=>null)
  }
  const request = (action,decision) => ({agent:'Agent 07',file:'notes.txt',action,decision})
  async function sign(event){
    return pair && await crypto.subtle.sign(algo,pair.privateKey,bytes(event)).catch(()=>null)
  }
  async function verify(event,signature,entry=event){
    return {event,entry,altered:event!==entry,valid:await check(pair?.publicKey,entry,signature)}
  }
  const deletion=request('Delete','Denied')
  const read=request('Read','Allowed')
  const [deleteSignature,readSignature]=await Promise.all([sign(deletion),sign(read)])
  // The altered copy is checked against the original denial's signature.
  return Promise.all([
    verify(deletion,deleteSignature,{...deletion,decision:'Allowed'}),
    verify(read,readSignature)
  ])
}

function setupDirectory(){
  const input = document.querySelector('.search input')
  const select = document.querySelector('.directory-tools select')
  const picker = document.querySelector('.organizations')
  const reset = document.querySelector('.no-results button')
  const normalize = s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
  const phrase = s=>' '+normalize(s).replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' '
  const groups = [...document.querySelectorAll('.directory-group')].map(section=>({
    section,rows:[...section.querySelectorAll('li')].map(el=>({
      el,text:normalize(el.textContent),role:phrase(el.querySelector('span').textContent)
    }))
  }))
  // Match a complete organization in the published role. A search for
  // “Scale AI” must not include people who mention “AI” and “Scale” separately.
  const people = groups.flatMap(group=>group.rows)
  const organizations = new Map()
  for(const button of picker.querySelectorAll('button')){
    const name=button.textContent
    const term=phrase(name)
    const matches=new Set(people.filter(person=>person.role.includes(term)).map(person=>person.el))
    if(!matches.size){
      button.closest('li').hidden=true
      continue
    }
    organizations.set(normalize(name),matches)
    button.addEventListener('click',()=>{
      input.value=name
      select.value=''
      picker.open=false
      filter()
      picker.querySelector('summary').focus({preventScroll:true})
      document.querySelector('.directory').scrollIntoView({block:'start',behavior:'instant'})
    })
  }
  picker.hidden=!organizations.size
  function filter(){
    const query = normalize(input.value.trim())
    const members = organizations.get(query)
    const words = query.split(/\s+/)
    let total=0
    groups.forEach(({section,rows})=>{
      let count=0
      const match = !select.value || select.value===section.dataset.group
      rows.forEach(({el,text})=>{
        const found=members ? members.has(el) : words.every(word=>text.includes(word))
        el.hidden=!match || !found
        if(!el.hidden) count++
      })
      section.hidden=!count
      total+=count
    })
    document.querySelector('#count').textContent=total+(total===1?' person':' people')
    document.querySelector('.no-results').hidden=total>0
  }
  input.addEventListener('input',filter)
  select.addEventListener('change',filter)
  window.addEventListener('pageshow',filter)
  reset.addEventListener('click',()=>{
    input.value=''
    select.value=''
    filter()
    input.focus()
  })
}

const flow=document.querySelector('.flow')
if(flow) animationRecords().then(records=>setupPlayback(flow,records))
if(document.querySelector('.directory')) setupDirectory()
