export const c = document.querySelector('canvas').getContext('2d')
c.scale(2, 2)
c.lineJoin = 'round'
c.lineCap = 'round'
export const ink = '#44271d',
  red = '#ff594c',
  gold = '#ffca3b',
  mint = '#57dabe',
  cream = '#fffdf2',
  blue = '#72ccff',
  pink = '#ff93b4'
export const palette = [pink, mint, gold, blue, '#bf99f8', '#f28745']
function fill(color, line) {
  c.fillStyle = color
  c.fill()
  if (line) {
    c.lineWidth = line
    c.strokeStyle = ink
    c.stroke()
  }
}
export function box(x, y, w, h, color = cream, r = 12, line = 2.5) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  fill(color, line)
}
export function dot(x, y, r, color, line = 0, ry = r) {
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, 7)
  fill(color, line)
}
export function poly(points, color, line = 2.5) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
  fill(color, line)
}
export function label(str, x, y, size = 18, color = ink) {
  c.font = '800 ' + size + 'px maru,sans-serif'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillStyle = color
  c.fillText(str, x, y, 344)
}
export function face(x, y, s = 1) {
  for (const k of [-1, 1]) {
    dot(x + k * 10 * s, y, 2.2 * s, ink, 0, 3 * s)
    dot(x + k * 14 * s, y + 5 * s, 3 * s, '#ff8f80', 0, 2 * s)
  }
  c.beginPath()
  c.arc(x, y + 2 * s, 4 * s, 0.35, 2.8)
  c.strokeStyle = ink
  c.lineWidth = 2 * s
  c.stroke()
}
export function background(color = '#ffe9bd') {
  c.fillStyle = color
  c.fillRect(0, 0, 360, 420)
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 17; j++)
      dot(i * 28 + (j % 2) * 14, j * 28, 2, '#ffffff76')
}
export function button(str, x, y, w, h, color = cream, size = 18) {
  box(x - w / 2, y - h / 2 + 3, w, h, ink)
  box(x - w / 2, y - h / 2, w, h, color)
  label(str, x, y, size)
}
export function scene(x, y, scale, fn) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  fn()
  c.restore()
}
export function cat(x, y) {
  poly(
    [
      [x - 29, y],
      [x - 27, y - 33],
      [x - 5, y - 19],
      [x + 6, y - 19],
      [x + 28, y - 33],
      [x + 29, y],
    ],
    cream,
  )
  dot(x, y, 31, cream, 2.5, 22)
  dot(x - 14, y - 12, 9, '#ffba60')
  face(x, y, 1.25)
}
export function fish(x, y, bad) {
  const color = bad ? '#4b3435' : '#ffac39'
  poly(
    [
      [x + 9, y],
      [x + 25, y - 11],
      [x + 25, y + 11],
    ],
    color,
  )
  dot(x, y, 18, color, 2.5, 13)
  dot(x - 8, y - 2, 2.8, bad ? cream : ink)
  label(bad ? '×' : '〃', x + 6, y, 14, bad ? cream : '#af5322')
}
export function truck(y, t, v) {
  scene(92, y, 1, () => {
    c.rotate(v * 0.00015)
    box(-46, -22, 93, 16, red, 5)
    box(13, -55, 33, 48, red, 8)
    box(18, -50, 24, 23, blue, 5)
    scene(30, -38, 0.31, () => cat(0, 0))
    box(39, -33, 14, 24, red, 5)
    dot(48, -24, 4, gold)
    for (const x of [-29, 31]) {
      dot(x, -9, 11, ink)
      dot(x, -9, 6, cream)
      dot(x + 3 * Math.sin(t * 14), -9 + 3 * Math.cos(t * 14), 2, '#897b71')
    }
    scene(-18, -24, 1, () => {
      const wobble = Math.sin(t * 16) * 0.045 + v * 0.00019
      c.transform(1 + wobble, wobble, -wobble, 1 - wobble, 0, 0)
      poly(
        [
          [-28, 0],
          [-20, -40],
          [20, -40],
          [28, 0],
        ],
        gold,
      )
      dot(0, -40, 20, '#c45a21', 2.5, 6)
      dot(0, -49, 8, cream, 2)
      dot(3, -56, 5, red, 2)
      face(0, -21)
    })
  })
}
