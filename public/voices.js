// Without JavaScript the same six figures form a scrollable row.
function setupVoices(section) {
  const viewport = section.querySelector('.voice-window')
  const slides = [...viewport.children]
  const previous = section.querySelector('.voice-prev')
  const next = section.querySelector('.voice-next')
  const toggle = section.querySelector('.voice-toggle')
  const index = section.querySelector('.voice-index span')
  const announcement = section.querySelector('.voice-status')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Allow two seconds for the speaker, then 150 words per minute.
  // Standalone punctuation (e.g. a dash or ellipsis) isn't a word.
  const readingTimes = slides.map(slide => {
    const text = slide.querySelector('blockquote').textContent
    const words = text.split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token))
    return Math.max(9000, 2000 + words.length * 400)
  })
  let current = 0
  let playing = !reduced.matches
  let visible = false
  let hovering = false
  let timer
  let gesture

  function schedule() {
    clearTimeout(timer)
    if (!playing || !visible || document.hidden || hovering || gesture) return
    timer = setTimeout(() => move(1, true), readingTimes[current])
  }

  function setPlaying(value) {
    playing = value
    toggle.classList.toggle('paused', !playing)
    toggle.setAttribute('aria-label', playing ? 'Pause testimonials' : 'Play testimonials')
    schedule()
  }

  // Keep the previous and next speakers one step away, including at the
  // ends. Only a distant, offscreen slide ever needs to change sides.
  function position() {
    slides.forEach((slide, i) => {
      let slot = (i - current + slides.length) % slides.length
      if (slot > slides.length / 2) slot -= slides.length
      const prior = Number(slide.style.getPropertyValue('--slot'))
      slide.classList.toggle('wrap-around', Math.abs(prior - slot) > 1)
      slide.style.setProperty('--slot', slot)
      slide.inert = i !== current
    })
    index.textContent = String(current + 1).padStart(2, '0')
  }

  function move(direction, automatic = false) {
    const followFocus = viewport.contains(document.activeElement)
    viewport.classList.toggle('automatic', automatic)
    viewport.classList.add('moving')
    viewport.style.removeProperty('--pull')
    if (direction) {
      current = (current + direction + slides.length) % slides.length
      position()
      const slide = slides[current]
      const profile = slide.querySelector('a')
      if (followFocus) profile.focus({preventScroll:true})
      else if (!automatic) {
        announcement.textContent = [slide.getAttribute('aria-label'), profile.textContent,
          slide.querySelector('blockquote').textContent].join('. ')
      }
    }
    schedule()
  }

  previous.addEventListener('click', () => move(-1))
  next.addEventListener('click', () => move(1))
  toggle.addEventListener('click', () => setPlaying(!playing))
  section.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    setPlaying(false)
    move(event.key === 'ArrowLeft' ? -1 : 1)
  })
  section.addEventListener('focusin', event => {
    if (viewport.contains(event.target) || (event.target !== toggle && event.target.matches(':focus-visible'))) {
      setPlaying(false)
    }
  })
  viewport.addEventListener('transitionend', event => {
    // Give each statement the full reading time once it comes to rest.
    if (event.target === slides[current] && event.propertyName === 'transform') schedule()
  })
  viewport.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') { hovering = true; schedule() }
  })
  viewport.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') { hovering = false; schedule() }
  })

  // Follow the finger horizontally. Leave vertical scrolling and zoom to the browser.
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse') return
    gesture = {id:event.pointerId, x:event.clientX, y:event.clientY, offset:0}
    schedule()
  })
  viewport.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return
    const dx = event.clientX - gesture.x
    if (!gesture.dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(event.clientY - gesture.y)) return
      gesture.dragging = true
      viewport.setPointerCapture(event.pointerId)
      // Pick up a slide in flight at its current position.
      gesture.start = slides[current].getBoundingClientRect().left - viewport.getBoundingClientRect().left
      viewport.classList.remove('moving')
    }
    gesture.offset = dx
    if (!reduced.matches) viewport.style.setProperty('--pull', gesture.start + dx + 'px')
  })
  function release(event) {
    if (gesture?.id !== event.pointerId) return
    const {offset, dragging} = gesture
    gesture = null
    if (!dragging) return schedule()
    const advance = event.type === 'pointerup' && Math.abs(offset) >= Math.min(48, viewport.clientWidth * .12)
    move(advance ? -Math.sign(offset) : 0)
  }
  viewport.addEventListener('pointerup', release)
  viewport.addEventListener('pointercancel', release)

  document.addEventListener('visibilitychange', schedule)
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .5
    schedule()
  }, {threshold:.5}).observe(viewport)
  reduced.addEventListener('change', () => {
    if (reduced.matches) setPlaying(false)
  })
  section.setAttribute('aria-roledescription','carousel')
  viewport.classList.add('enhanced')
  position()
  setPlaying(playing)
  section.querySelector('.voice-controls').hidden = false
}

setupVoices(document.querySelector('#voices'))
