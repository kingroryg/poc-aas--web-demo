// The three engravings share a 1420-unit coordinate system.
function setupPlayback(flow,sequence) {
  const find = selector => flow.querySelector(selector)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const playback = find('.playback')
  const cover = find('.cover')
  const circuit = find('.circuit')
  const guides = flow.querySelectorAll('.guides')
  const traveler = find('.traveler')
  const edit = find('.edit-copy')
  const inputArrow = find('.route-1')
  const signal = find('.route-2 .signal')
  const sheet = find('.paper-feed')
  const stock = find('.stock')
  const curl = find('.curl')
  const printed = [...find('.print').children]
  // Keep the geometry on its original timeline, played at 80% speed.
  // The slip is complete 1.64s before the recorder resets, then rests for 4s.
  const speed = .8
  const rest = 4000
  const duration = 4800
  const feedEnd = 1200
  const printStart = 2450
  const printEnd = 3490
  // Freeze the main timeline with the copy fully visible. These reading
  // and transition times are in real milliseconds, independent of speed.
  const editStart = 2200
  const strikeStart = 1500
  const revealStart = strikeStart + 600
  const revealEnd = revealStart + 400
  const editDuration = (revealEnd + 2000) * speed
  const rad = Math.PI / 180
  const pitch = 19 * rad
  const sin = Math.sin(pitch), cos = Math.cos(pitch)
  const mix = (a,b,k) => a + (b-a)*k
  function ease(t,start,end) {
    const k = Math.max(0,Math.min(1,(t-start)/(end-start)))
    return k*k*(3-2*k)
  }

  // First the event leaves the screen. Its plane rotates to match the
  // recorder board, then the cover closes over it.
  function feed(t,drop) {
    const flight=ease(t,80,1320)
    const pose=ease(t,200,1280)
    const yaw=mix(-28,30,pose)*rad
    const tilt=ease(t,670,1270)*Math.PI/2
    const scale=mix(.72,1,ease(t,80,430))
    const a=scale*Math.cos(yaw), b=scale*Math.sin(yaw)*sin
    const c=-scale*Math.sin(yaw)*Math.sin(tilt)
    const d=scale*(Math.cos(yaw)*Math.sin(tilt)*sin+Math.cos(tilt)*cos)
    const x=mix(257-440,270,flight)
    const y=mix(172,301-134*cos,flight)-23*Math.sin(flight*Math.PI)+drop
    traveler.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${x} ${y})`)
    traveler.setAttribute('opacity',ease(t,50,285)*(1-ease(t,1370,1650)))
    inputArrow.style.opacity=1-ease(t,140,400)+ease(t,980,1310)
  }

  // Pause transmission on the third pass to show a single edit to the copy.
  function transmit(t,editElapsed) {
    const progress=ease(t,1960,printStart)
    signal.setAttribute('cx',progress*104)
    signal.style.opacity=progress>0 && progress<1 && !receipt.altered?1:0
    const amount=receipt.altered ? ease(t,1960,editStart)-ease(t,editStart,printStart) : 0
    edit.style.opacity=amount
    if(!amount) return
    const x=mix(351,699,progress)
    const y=238-124*amount
    edit.setAttribute('transform',`translate(${x} ${y}) scale(${.45+amount*.55})`)
    find('.strike').setAttribute('stroke-dashoffset',1-ease(editElapsed,strikeStart,revealStart))
    find('.changed').style.opacity=ease(editElapsed,revealStart,revealEnd)
  }

  // Feed the paper along a fixed curve from the platen. Its bottom stays
  // inside the slot and every printed line follows the same bend as the edge.
  const teeth='l4 -4 4 4'.repeat(17)
  const offsets=[31,71,81,104,130]
  const bend = k => 96*k-156*k*k+114*k*k*k
  let lastHeight, lift=0
  function paper(amount,zoom=0) {
    if(zoom!==lift) {
      lift=zoom
      sheet.style.setProperty('--lift',zoom)
    }
    const h=amount*152
    if(h===lastHeight) return
    lastHeight=h
    sheet.setAttribute('visibility', h>0?'visible':'hidden')
    if(h<=0) return
    const left=32*amount
    const right=64*amount-52*amount*amount
    const edge=bend(amount)
    const curve=`C${left} ${-h/3} ${right} ${-2*h/3} ${edge} ${-h}`
    stock.setAttribute('d',`M0 0${curve}${teeth} C${136+right} ${-2*h/3} ${136+left} ${-h/3} 136 0Z`)
    let lines=''
    for(let i=1;i<10;i++) lines+=`M${i*1.3} 0c${curve.slice(1)}`
    curl.setAttribute('d',lines)
    printed.forEach((el,i)=>{
      const y=offsets[i]-h
      const k=Math.max(-.1,-y/152)
      const skew=-(96-312*k+342*k*k)/152
      el.setAttribute('transform',`matrix(1 0 ${skew} 1 ${72+bend(k)} ${y})`)
    })
  }

  let index=0, receipt=sequence[0], printedReceipt
  let elapsed=0, frame=0, previous=0
  let timer=0, startedAt=0, remaining=0
  let clearingHeight=0, clearingLift=0
  let visible=false, playing=false, paused=false, looping=false
  const editTime = () => receipt.altered ? editDuration : 0
  function describeEvent() {
    const {event,entry}=receipt
    const denied=event.decision==='Denied'
    find('.terminal').setAttribute('aria-label',`The agent asks to ${event.action.toLowerCase()} ${event.file}. Gateway decision: ${event.decision}.`)
    for(const el of flow.querySelectorAll('.event-action')) el.textContent=event.action.toUpperCase()
    for(const el of flow.querySelectorAll('.event-decision')) {
      el.textContent=(denied?'× ':'✓ ')+event.decision.toUpperCase()
      el.classList.toggle('denied',denied)
    }
    find('.original').textContent=event.decision.toUpperCase()
    find('.changed').textContent=entry.decision.toUpperCase()
  }
  function setReceipt() {
    if(printedReceipt===receipt) return
    printedReceipt=receipt
    const {entry,valid,altered}=receipt
    const stamp = valid===null ? 'UNCHECKED' : valid ? 'SIG VALID' : 'SIG INVALID'
    const outcome = altered ? 'ALTERED' : entry.decision.toUpperCase()
    const denied=outcome==='DENIED'
    find('.print-action').textContent=altered?'RECORD':entry.action.toUpperCase()
    const decisionLine=find('.print-decision')
    decisionLine.textContent=(denied?'× ':'')+outcome
    decisionLine.classList.toggle('denied',denied)
    find('.print-signature').textContent=stamp
    const mark=valid===false ? 'M-7 -7 7 7M-7 7 7 -7' : valid===null ? 'M-8 0H8' : 'M-9 0 -3 6 10 -8'
    find('.seal path').setAttribute('d',mark)
    flow.dataset.signature = valid===null?'unavailable':valid?'valid':'invalid'
    const status = valid===null?'Signature check unavailable':valid?'Signature valid':'Signature invalid'
    const summary=altered ? 'The recorded decision changed from '+receipt.event.decision+' to '+entry.decision : entry.action+' '+entry.decision.toLowerCase()
    find('.printer').setAttribute('aria-label',summary+'. '+status+'.')
  }

  function paint(time) {
    const held=Math.min(editTime(),Math.max(0,time-editStart))
    const t=time-held
    // Circuit bottom z=116 seats on the z=55 spacers. The top component
    // ends at z=72, immediately below the closed cover at z=73.
    const closeTime=Math.min(t,duration-t+520)
    const drop=61*cos*ease(closeTime,feedEnd,1610)
    const close=ease(closeTime,1340,1870)
    feed(t,drop)
    circuit.setAttribute('transform',`translate(0 ${drop})`)
    cover.setAttribute('transform',`translate(0 ${109*cos*close})`)
    for(const guide of guides) guide.style.opacity=1-ease(closeTime,700,1190)
    transmit(t,held/speed)
    // Retract the previous receipt before printing the new one.
    const retract=320*clearingLift
    if(t<retract){
      paper(clearingHeight,clearingLift*(1-ease(t,0,retract)))
    } else if(t<retract+300){
      paper(clearingHeight*(1-ease(t,retract,retract+300)))
    } else {
      const advance=ease(t,printStart,printEnd)
      if(advance>0) setReceipt()
      paper(advance-.003*Math.sin(advance*16*Math.PI),ease(t,printEnd,4010))
    }
    const phase=t<feedEnd ? 'feed' : t<1960 ? 'record' : t<printStart ? 'send' : t<printEnd ? 'print' : 'result'
    if(flow.dataset.phase!==phase) flow.dataset.phase=phase
  }


  function updateButton() {
    let label='Pause animation', icon='M5 4h5v16H5zM14 4h5v16h-5z'
    if(motion.matches) {
      label='How it works'
      icon='M11 3h2v14l5-5 1.5 1.5-7.5 7.5-7.5-7.5L6 12l5 5z'
    } else if(paused || (!playing && !looping)) {
      label='Play animation'
      icon='M6 3v18l15-9z'
    }
    playback.setAttribute('aria-label',label)
    playback.querySelector('path').setAttribute('d',icon)
  }

  // Pause both the moving parts and the time left to read a finished slip.
  // During a hold the page needs no animation frames.
  function stopClock() {
    cancelAnimationFrame(frame)
    frame=previous=0
    if(timer) {
      clearTimeout(timer)
      remaining=Math.max(0,remaining-(performance.now()-startedAt))
      timer=0
    }
  }
  function schedule() {
    stopClock()
    if(paused || !visible || document.hidden || motion.matches) return
    if(playing) frame=requestAnimationFrame(tick)
    else if(looping) {
      startedAt=performance.now()
      timer=setTimeout(()=>{
        timer=0
        run(sequence[index])
      },remaining)
    }
  }
  function settle() {
    stopClock()
    playing=paused=false
    setReceipt()
    traveler.setAttribute('opacity',0)
    edit.style.opacity=0
    inputArrow.style.opacity=1
    signal.style.opacity=0
    circuit.removeAttribute('transform')
    cover.removeAttribute('transform')
    for(const guide of guides) guide.style.opacity=1
    paper(1,1)
    flow.dataset.phase='idle'
    updateButton()
    if(looping) {
      index=(index+1)%sequence.length
      remaining=rest
      schedule()
    }
  }
  function tick(now) {
    if(previous) elapsed+=Math.min(now-previous,65)*speed
    previous=now
    if(elapsed>=duration+editTime()) return settle()
    paint(elapsed)
    frame=requestAnimationFrame(tick)
  }
  function run(result) {
    receipt=result
    describeEvent()
    if(motion.matches || paused || !visible || document.hidden) return settle()
    elapsed=0
    clearingHeight=lastHeight/152
    clearingLift=matchMedia('(max-width: 960px)').matches ? lift : 0
    playing=true
    updateButton()
    paint(elapsed)
    schedule()
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting
    schedule()
  })
  observer.observe(find('.steps'))
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',()=>{
    looping=false
    if(receipt) settle()
  })
  playback.addEventListener('click',()=>{
    if(motion.matches) { location.hash='protocol'; return }
    if(!playing && !looping) {
      looping=true
      index=0
      return run(sequence[index])
    }
    paused=!paused
    updateButton()
    schedule()
  })
  describeEvent()
  playback.hidden=false
  if(motion.matches) return settle()
  looping=true
  remaining=1000
  paper(0)
  updateButton()
  schedule()
}
