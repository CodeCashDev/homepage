import { ink, paper, pen, bound } from './ink.js'

const tiles = new Map()
// One high-density texture per pose. No per-frame bitmap allocation or
// raster scaling of text. Covers use the original paths at print resolution.
export function cached(p, key, x, y, w, h, draw, ratio = 3) {
  if (!globalThis.document?.createElement) {
    draw(p)
    return
  }
  if (!tiles.has(key)) {
    const layer = document.createElement('canvas')
    layer.width = w * ratio
    layer.height = h * ratio
    const ctx = layer.getContext('2d')
    ctx.scale(ratio, ratio)
    ctx.translate(-x, -y)
    draw(pen(ctx))
    tiles.set(key, layer)
  }
  p.c.drawImage(tiles.get(key), x, y, w, h)
}
export function gradient(p, y, height, ...colors) {
  const brush = p.c.createLinearGradient(0, y, 0, y + height)
  for (const [i, color] of colors.entries())
    brush.addColorStop(i / (colors.length - 1), color)
  return brush
}
export function label(
  p,
  str,
  x,
  y,
  size,
  fill,
  stroke = ink,
  max = 300,
  width = 3.8,
) {
  const c = p.c
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.lineWidth = width
  c.strokeStyle = stroke
  c.font = '400 ' + size + 'px dela,jp,sans-serif'
  c.strokeText(str, x, y, max)
  c.fillStyle = fill
  c.fillText(str, x, y, max)
}
export const point = (s, g) => s.pressed ?? g.cursor ?? s.home
export const idle = (g, reduced) => (reduced ? 0 : (g.uiTime ?? g.t))
export function fade(p, alpha, draw) {
  p.c.save()
  p.c.globalAlpha *= bound(alpha)
  draw()
  p.c.restore()
}
// A friend gets a compact, deterministic scorecard, including the same
// facial expression, even on a browser with no local play history.
export function ticket(p, report, title, unit, accent, tone, paint) {
  p.box(0, 0, 600, 395, paper)
  p.cut('M0 0H302L269 395H0Z', () => paint(p))
  p.line(302, 0, 269, 395, ink, 5)
  p.box(317, 24, 259, 50, tone, 9, ink, 3)
  p.text(title, 447, 48, 28, paper, 'dela', 242)
  p.text(report.score.toLocaleString('ja-JP') + unit, 443, 116, 52, ink, 'dela', 267)
  p.line(315, 156, 576, 156, ink, 3)
  report.rows.forEach(([key, val], i) => {
    const y = 185 + i * 48
    p.text(key, 317, y, 21, ink, 'jp', 128, 'left')
    p.text(val, 570, y, 25, tone, 'dela', 122, 'right')
    if (i !== 2) p.line(314, y + 24, 576, y + 24, '#d6caba', 1.7)
  })
  p.at(422, 345, 1, -3, () => {
    p.box(-158, -27, 320, 60, ink, 5)
    p.box(-160, -32, 320, 60, accent, 5, ink, 3)
    p.text(report.message, 0, -3, 26, ink, 'dela', 297)
  })
}
export function aimArrows(p, x, y, size, color, angle = 0) {
  p.at(x, y, size, angle, () => {
    p.path(
      'M-4 -4L-16 -30L-5 -32L2 -7ZM5 -5L10 -35L22 -31L11 -3ZM16 -1L30 -21L38 -13L20 4Z',
      color,
      ink,
      2.7,
    )
  })
}
