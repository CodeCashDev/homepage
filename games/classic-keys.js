// Each key becomes a normal tap or drag. The selector is cosmetic. Pointer
// input, pause, and a new round all release any key that was held down.
const boards = {
  donuts: [3, 4, 82, 94, 98, 89],
  rice: [3, 3, 70, 109, 110, 113],
  ice: [2, 2, 104, 161, 152, 149],
  dango: [3, 1, 70, 365, 110, 0],
  pancake: [1, 6, 180, 94, 0, 47],
  bento: [3, 3, 73, 153, 107, 94],
  candy: [4, 4, 69, 116, 74, 74],
}
const clamp = (x, l, r) => Math.max(l, Math.min(r, x))
export function controls(id, play, pause) {
  const board = boards[id]
  const slide = id === 'popcorn' || id === 'taiyaki'
  let index = 0,
    x = 180,
    visible = false,
    held = null,
    dir = 0,
    last = 0
  function clear(run) {
    if (held) run?.input(2)
    if (run && visible) run.g.cursor = null
    visible = false
    index = id === 'pancake' ? 1 : 0
    x = 180
    dir = 0
    held = null
  }
  function point() {
    if (!board) return [Math.round(x), 210]
    const [cols, , u, v, dx, dy] = board
    return [u + (index % cols) * dx, v + Math.floor(index / cols) * dy]
  }
  const tap = (run, p) => {
    if (run.input(0, ...p)) run.input(2)
  }
  const allowed = (e) => e.isTrusted && !e.altKey && !e.ctrlKey && !e.metaKey
  window.addEventListener('keydown', (e) => {
    if (!allowed(e) || e.target.closest('a,button,summary,input')) return
    const code = e.code
    const dx = Number(code === 'ArrowRight') - Number(code === 'ArrowLeft')
    const dy = Number(code === 'ArrowDown') - Number(code === 'ArrowUp')
    const number = Number(e.key)
    const digit = Number.isInteger(number) && number > 0 && number < 10
    const select = code === 'Space' || code === 'Enter'
    const undo = code === 'Backspace' && (id === 'coffee' || id === 'candy')
    const move = board || slide || id === 'coffee' || id === 'cake'
    if (
      !select &&
      code !== 'Escape' &&
      !((dx || dy) && move) &&
      !undo &&
      !(digit && board)
    )
      return
    const run = play()
    if (!run) return
    e.preventDefault()
    if (code === 'Escape') {
      pause()
      return
    }
    if (held || (e.repeat && !dx && !dy)) return
    if (undo) {
      tap(run, id === 'coffee' ? [180, 383] : [291, 392])
    } else if (id === 'coffee') {
      const p = run.round.neighbour(dx, dy)
      if (p) tap(run, p)
    } else if (board) {
      const [cols, rows] = board
      if (digit) {
        if (number > cols * rows) return
        index = number - 1
      } else if (dx || dy) {
        const row = clamp(Math.floor(index / cols) + dy, 0, rows - 1)
        index = row * cols + clamp((index % cols) + dx, 0, cols - 1)
      }
      visible = true
      run.g.cursor = point()
      if (digit || select) tap(run, point())
    } else if (slide && dx) {
      x = clamp(x + dx * 12, 30, 330)
      if (run.input(0, Math.round(x), 340)) {
        last = run.g.t
        dir = dx
        held = code
      }
    } else if (id === 'cake' && dx) {
      x = clamp(x + dx * (e.shiftKey ? 1 : 6), 0, 360)
      visible = true
      run.g.cursor = point()
    } else if (select) {
      if (id === 'soda') {
        if (run.input(0, 180, 374)) held = code
      } else tap(run, point())
    }
  })
  window.addEventListener('keyup', (e) => {
    if (!e.isTrusted || !held || e.code !== held) return
    play()?.input(2)
    held = null
    dir = 0
  })
  function draw(c, run) {
    if (dir) {
      const t = run.g.t
      x = clamp(x + dir * 500 * (t - last), 30, 330)
      last = t
      run.input(1, Math.round(x), 340)
    }
    if (!visible || !board || !run.g.cursor) return
    const [a, b] = point()
    const w = id === 'pancake' ? 160 : id === 'dango' ? 47 : 34
    const h = id === 'pancake' ? 22 : id === 'dango' ? 29 : 34
    c.beginPath()
    c.roundRect(a - w, b - h, w * 2, h * 2, 8)
    c.strokeStyle = '#162639'
    c.lineWidth = 5
    c.stroke()
    c.strokeStyle = '#73ffd4'
    c.lineWidth = 2.8
    c.stroke()
  }
  return { clear, draw }
}
