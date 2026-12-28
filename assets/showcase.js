// Manual rotation keeps play links still. Tapping the indicators, keyboard
// arrows and horizontal swipes all select the same scene.
for (const hero of document.querySelectorAll('[data-showcase]')) {
  const shots = [...hero.querySelectorAll('.scene')]
  const dots = [...hero.querySelectorAll('.slide-index button')]
  let selected = 0,
    touch
  function choose(index) {
    selected = (index + shots.length) % shots.length
    shots.forEach((shot, i) => {
      const on = i === selected
      shot.classList.toggle('current', on)
      shot.inert = !on
      shot.setAttribute('aria-hidden', String(!on))
      dots[i].setAttribute('aria-pressed', String(on))
    })
    hero.querySelector('.current-no').textContent = String(selected + 1).padStart(2, '0')
  }
  const move = (by) => choose(selected + by)
  hero.querySelector('.prev').onclick = () => move(-1)
  hero.querySelector('.next').onclick = () => move(1)
  dots.forEach((button, i) => {
    button.onclick = () => choose(i)
  })
  hero.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
    dots[selected].focus()
  })
  hero.addEventListener(
    'touchstart',
    (event) => {
      touch = event.touches.length === 1 ? event.touches[0] : null
    },
    { passive: true },
  )
  hero.addEventListener(
    'touchend',
    (event) => {
      if (!touch) return
      const dx = event.changedTouches[0].clientX - touch.clientX,
        dy = event.changedTouches[0].clientY - touch.clientY
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) move(-Math.sign(dx))
      touch = null
    },
    { passive: true },
  )
  hero.addEventListener('touchcancel', () => {
    touch = null
  })
  choose(0)
  hero.querySelector('.slider-controls').hidden = false
}
