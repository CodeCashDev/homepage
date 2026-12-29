import { pen, rad } from '../shorts/ink.js'
export { pen, rad }
export const ink = '#17233f'
export const navy = '#113464'
export const cream = '#fff6d1'
export const gold = '#ffcc39'
export const coral = '#f3452c'
export const teal = '#08b9bd'
export const white = '#fffefd'

export function shade(c, x1, y1, x2, y2, ...stops) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color))
  return g
}
export function label(
  p,
  text,
  x,
  y,
  size,
  color = white,
  edge = ink,
  stroke = 5,
  width = 600,
  font = 'dela',
  align = 'center',
) {
  const { c } = p
  c.save()
  c.font = (font === 'jp' ? 850 : 400) + ' ' + size + 'px ' + font + ', sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  if (stroke) {
    c.strokeStyle = edge
    c.lineWidth = stroke
    c.strokeText(text, x, y, width)
  }
  c.fillStyle = color
  c.fillText(text, x, y, width)
  c.restore()
}

export function baseball(p, x, y, r, turn = 0) {
  const { at, oval, path } = p
  at(x, y, r / 20, turn, () => {
    oval(0, 0, 20, 20, '#d2e0ee', ink, r < 9 ? 3.6 : 2.2)
    oval(-2, -2, 17.9, 17.3, white)
    for (const dir of [-1, 1])
      at(
        0,
        0,
        dir,
        0,
        () => {
          path('M10 -16Q2 1 13 15', null, '#e54130', 2.2)
          path('M5 -9L10 -7M3 -2L9 -1M4 5L10 4M8 11L14 9', null, '#e54130', 1.6)
        },
        1,
      )
    oval(-4, -10, 4, 1.8, '#fff', null, 0, -40)
  })
}
export function sparkle(p, x, y, r, color = gold, a = 0) {
  p.at(x, y, r / 13, a, () =>
    p.path('M0 -22Q3 -3 13 0Q3 2 0 22Q-2 3 -13 0Q-2 -2 0 -22Z', color, null),
  )
}

export function limb(p, x, y, u, v, width, color, edge = 3.4) {
  p.line(x, y, u, v, ink, width + edge * 2)
  p.line(x, y, u, v, color, width)
}
