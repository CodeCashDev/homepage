// Keyboard input uses the same quantised down/move/up stream as a pointer.
// The cursor is a visual aid and never changes collision or recorded scores.
export function controls(id, play, pause) {
  let x = 105,
    y = 253,
    marker = false,
    held = false
  function clear(run) {
    if (held) run?.input(3)
    held = marker = false
    x = 105
    y = 253
  }
  function lift(run) {
    if (held) run.input(5, x, y)
    held = false
  }
  const has = (event) =>
    event.isTrusted && !event.metaKey && !event.ctrlKey && !event.altKey
  window.addEventListener('keydown', (e) => {
    if (!has(e)) return
    const code = e.code
    if (
      ![
        'Space',
        'Enter',
        'ArrowLeft',
        'ArrowRight',
        'ArrowUp',
        'ArrowDown',
        'KeyZ',
        'KeyX',
        'Backspace',
        'Escape',
      ].includes(code)
    )
      return
    const run = play()
    if (!run) return
    if (code === 'Escape') {
      pause()
      return
    }
    if (e.target.closest('button,a') && (code === 'Space' || code === 'Enter')) return
    e.preventDefault()
    const state = run.round.view
    const dx = Number(code === 'ArrowRight') - Number(code === 'ArrowLeft')
    const dy = Number(code === 'ArrowDown') - Number(code === 'ArrowUp')
    const tap = (a, b) => {
      if (run.input(0, a, b)) run.input(2)
    }
    if (id === 'brake') {
      if (state.phase === 'stop' && !e.repeat && (code === 'Space' || code === 'Enter'))
        tap(180, 485)
      if (dx && state.phase !== 'stop') {
        const p = Math.max(
          28,
          Math.min(332, Math.round(28 + state.target * 304) + dx * (e.shiftKey ? 1 : 8)),
        )
        if (!held) held = run.input(0, p, 485)
        else run.input(1, p, 485)
        x = p
        y = 485
      }
    } else if (id === 'haul') {
      if (state.phase === 'load') {
        if (dx) {
          x = Math.max(15, Math.min(345, state.x + (e.shiftKey ? 2 : 8) * dx))
          y = 240
          if (!held) held = run.input(0, x, y)
          else run.input(1, x, y)
        } else if (!e.repeat) {
          if (code === 'Space') {
            if (held) lift(run)
            else tap(state.x, 240)
          }
          if (['KeyZ', 'KeyX', 'Enter'].includes(code)) {
            clear(run)
            tap(code === 'KeyZ' ? 65 : code === 'KeyX' ? 174 : 286, 490)
          }
        }
      } else if (code === 'Space' && !held) {
        x = 180
        y = 490
        held = run.input(0, x, y)
      }
    } else if (id === 'guard') {
      if (state.phase !== 'plan') {
        if (code === 'Enter' && !e.repeat) tap(180, 480)
        return
      }
      if (dx || dy) {
        marker = true
        x = Math.max(5, Math.min(355, x + dx * (e.shiftKey ? 3 : 10)))
        y = Math.max(72, Math.min(430, y + dy * (e.shiftKey ? 3 : 10)))
        if (held) run.input(1, x, y)
      }
      if (!e.repeat) {
        if (code === 'Space') {
          marker = true
          if (held) lift(run)
          else held = run.input(0, x, y)
        }
        if (code === 'Enter' || code === 'Backspace') {
          lift(run)
          tap(code === 'Backspace' ? 72 : 244, 490)
          marker = false
        }
      }
    }
  })
  window.addEventListener('keyup', (e) => {
    if (!has(e) || !held) return
    if (
      (id === 'haul' && e.code === 'Space') ||
      (id === 'brake' && e.code.startsWith('Arrow'))
    ) {
      const r = play()
      if (r) lift(r)
    }
  })
  function draw(c, run) {
    if (!marker || id !== 'guard' || run.round.view.phase !== 'plan') return
    c.strokeStyle = '#ffffff'
    c.lineWidth = 1.5
    c.beginPath()
    c.arc(x, y, 8, 0, Math.PI * 2)
    c.moveTo(x, y - 13)
    c.lineTo(x, y + 13)
    c.moveTo(x - 13, y)
    c.lineTo(x + 13, y)
    c.stroke()
  }
  return { draw, clear }
}
