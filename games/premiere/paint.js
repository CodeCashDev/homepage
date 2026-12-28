export const paper = '#f8f6f0',
  amber = '#ffc474',
  pearl = '#e1e7e8',
  dim = '#a4b2bb',
  vermilion = '#ff583d',
  jade = '#67ebc3',
  night = '#0d141b'
export const { min, max, floor, round, abs, sin, cos, PI, sqrt } = Math
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v))
export const yen = (value) => value.toLocaleString('ja-JP') + '円'
export const noise = (id) => {
  const f = sin(id * 47.2127 + 352.313) * 2936.265
  return f - floor(f)
}
// All drawing and transient particles have a separate, stateless noise source.
export function paint(c) {
  const text = (
    str,
    x,
    y,
    size = 14,
    color = paper,
    align = 'center',
    weight = 700,
    maxWidth = 340,
    font = 'jp',
  ) => {
    c.fillStyle = color
    c.textAlign = align
    c.textBaseline = 'middle'
    c.font = weight + ' ' + size + 'px ' + font + ',sans-serif'
    c.fillText(str, x, y, maxWidth)
  }
  const number = (str, x, y, size, color = paper, align = 'center', maxWidth = 300) => {
    text(str, x, y - 0.03 * size, size, color, align, 500, maxWidth, 'number')
  }
  const tag = (str, x, y, size = 10, color = dim, align = 'left') => {
    text(str, x, y, size, color, align, 600, 318, 'outfit')
  }
  const rect = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col
    if (!r) {
      c.fillRect(x, y, w, h)
      return
    }
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const circle = (x, y, r, col, ry = r) => {
    c.beginPath()
    c.ellipse(x, y, r, ry, 0, 0, PI * 2)
    c.fillStyle = col
    c.fill()
  }
  const path = (col, pairs, width = 0) => {
    c.beginPath()
    for (let i = 0; i < pairs.length; i += 2) c.lineTo(pairs[i], pairs[i + 1])
    if (width) {
      c.lineWidth = width
      c.strokeStyle = col
      c.stroke()
    } else {
      c.closePath()
      c.fillStyle = col
      c.fill()
    }
  }
  const line = (x, y, u, v, col, width = 1) => path(col, [x, y, u, v], width)
  const gradient = (x, y, u, v, ...cols) => {
    const grd = c.createLinearGradient(x, y, u, v)
    cols.forEach((stop, i) =>
      Array.isArray(stop)
        ? grd.addColorStop(...stop)
        : grd.addColorStop(i / (cols.length - 1), stop),
    )
    return grd
  }
  const darken = (top, bottom, from, to) =>
    rect(0, top, 360, bottom - top, gradient(0, top, 0, bottom, from, to))
  const glow = (x, y, r, color) => {
    const grd = c.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, color)
    grd.addColorStop(1, '#00000000')
    rect(x - r, y - r, r * 2, r * 2, grd)
  }
  const place = (x, y, angle, draw) => {
    c.save()
    c.translate(x, y)
    if (angle) c.rotate(angle)
    draw()
    c.restore()
  }
  const key = (x, w, title, disabled = false, hot = false, y = 475) => {
    rect(x, y, w, 48, disabled ? '#1e2730' : hot ? vermilion : '#32404a', 6)
    text(
      title,
      x + w / 2,
      y + 24,
      15,
      disabled ? '#82909a' : paper,
      'center',
      750,
      w - 14,
    )
  }
  const image = (art, x, y, w, h) => {
    if (art?.naturalWidth) c.drawImage(art, x, y, w, h)
  }
  return {
    c,
    text,
    number,
    tag,
    rect,
    circle,
    path,
    line,
    gradient,
    darken,
    glow,
    place,
    key,
    image,
  }
}
export function loadArt(...names) {
  const images = {}
  const ready = Promise.all(
    names.map(async (name) => {
      const img = new Image()
      img.src = new URL('./' + name + '.webp?v=7', import.meta.url).href
      images[name] = img
      await img.decode()
    }),
  )
  return { images, ready }
}
