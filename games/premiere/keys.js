// Keyboard and touch use exactly the same replay input format.
export function controls(id, play, pause) {
  let held = null
  function clear(run) {
    if (held) run?.input(3)
    held = null
  }
  const strokes = {
    ArrowLeft: [87, 250, 94, 383],
    ArrowRight: [273, 250, 266, 383],
    ArrowUp: [71, 269, 289, 269],
    Space: [71, 269, 289, 269],
    Enter: [71, 269, 289, 269],
  }
  window.addEventListener('keydown', (e) => {
    if (!e.isTrusted || e.altKey || e.metaKey || e.ctrlKey) return
    const code = e.code
    const arrow = code.startsWith('Arrow')
    if (!(code in strokes) && !(id === 'nigaoe' && arrow) && code !== 'Escape') return
    if (code !== 'Escape' && e.target.closest('button,a')) return
    const run = play()
    if (!run) return
    if (code === 'Escape') {
      pause()
      return
    }
    const s = run.round.view
    if (id === 'nigaoe' && arrow && s.phase === 'place') {
      e.preventDefault()
      const [x, y] = s.cursor
      const step = e.shiftKey ? 2 : 10
      s.cursor = run.round.place(
        x + step * ((code === 'ArrowRight') - (code === 'ArrowLeft')),
        y + step * ((code === 'ArrowDown') - (code === 'ArrowUp')),
      )
      s.keyboard = true
      return
    }
    if (id === 'neko' && held && (code === 'ArrowLeft' || code === 'ArrowRight')) {
      e.preventDefault()
      const next = s.steer + (code === 'ArrowRight' ? 5 : -5)
      run.input(1, 180 + Math.round(next / 0.65), 485)
      return
    }
    if (id !== 'guard' && code !== 'Space' && code !== 'Enter') return
    e.preventDefault()
    if (e.repeat || held) return
    if (id === 'nigaoe') {
      s.keyboard = true
      if (run.input(0, ...s.cursor)) run.input(2)
    } else if (id === 'brake' || id === 'neko') {
      if (run.input(0, 180, 485)) held = code
    } else if (id === 'haul' || id === 'ojigi') {
      if (run.input(0, 180, 485)) run.input(2)
    } else {
      const [x, y, u, v] = strokes[code]
      if (run.input(0, x, y)) run.input(5, u, v)
    }
  })
  window.addEventListener('keyup', (e) => {
    if (!e.isTrusted || !held || held !== e.code) return
    const run = play()
    if (run) run.input(2)
    held = null
  })
  return { clear }
}
