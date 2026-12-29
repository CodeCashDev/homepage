// The game, cover and print use the same drawings. All dimensions below
// are in illustration units, independent of device and export resolution.
export const ink = '#211f26'
export const paper = '#fffbec'
export const red = '#eb4128'
export const rad = Math.PI / 180
export const bound = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const paths = new Map()
const screens = new Map()
function shape(d) {
  // Only cache the fixed ink contours. Expressions that depend on the
  // player's pose are drawn with primitives or supplied as Path2D objects.
  if (typeof d !== 'string') return d
  if (!paths.has(d)) paths.set(d, new Path2D(d))
  return paths.get(d)
}
export function pen(c) {
  c.lineJoin = c.lineCap = 'round'
  function paint(d, fill, stroke, width) {
    if (fill) {
      c.fillStyle = fill
      c.fill(d)
    }
    if (stroke && width) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke(d)
    }
  }
  function path(d, fill = null, stroke = ink, width = 3) {
    paint(shape(d), fill, stroke, width)
  }
  function oval(x, y, rx, ry, fill, stroke, width = 2, rotation = 0) {
    const d = new Path2D()
    d.ellipse(x, y, rx, ry, rotation * rad, 0, Math.PI * 2)
    paint(d, fill, stroke, width)
  }
  function box(x, y, w, h, fill, r = 0, stroke, width = 2) {
    const d = new Path2D()
    if (r) d.roundRect(x, y, w, h, r)
    else d.rect(x, y, w, h)
    paint(d, fill, stroke, width)
  }
  function line(x, y, u, v, stroke = ink, width = 2) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.lineWidth = width
    c.strokeStyle = stroke
    c.stroke()
  }
  function at(x, y, size, angle, draw, sy = size) {
    c.save()
    c.translate(x, y)
    if (angle) c.rotate(angle * rad)
    c.scale(size, sy)
    draw()
    c.restore()
  }
  function cut(d, draw) {
    c.save()
    c.clip(shape(d))
    draw()
    c.restore()
  }
  function frame(x, y, w, h, draw, r = 0) {
    const d = new Path2D()
    d.roundRect(x, y, w, h, r)
    cut(d, draw)
  }
  function text(
    str,
    x,
    y,
    size,
    color = ink,
    font = 'jp',
    max = 335,
    align = 'center',
    weight = 800,
  ) {
    c.fillStyle = color
    c.font =
      (['jp', 'outfit', 'number'].includes(font) ? weight : 400) +
      ' ' +
      size +
      'px ' +
      font +
      ',jp,sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = align
    c.fillText(str, x, y, max)
  }
  function dots(x, y, w, h, color, space = 5, radius = 1) {
    const key = [w, h, space, radius].join()
    if (!screens.has(key)) {
      const d = new Path2D()
      for (let i = 0; i < h / space; i++) {
        for (let j = 0; j < w / space; j++) {
          const px = (j + (i % 2) * 0.5) * space
          d.moveTo(px + radius, i * space)
          d.arc(px, i * space, radius, 0, Math.PI * 2)
        }
      }
      screens.set(key, d)
    }
    c.save()
    c.translate(x, y)
    c.fillStyle = color
    c.fill(screens.get(key))
    c.restore()
  }
  function spark(x, y, r, color = paper, angle = 0, stroke = ink) {
    at(x, y, r / 10, angle, () => {
      path('M0 -14Q1 -2 10 0Q1 1 0 14Q-1 2 -10 0Q-2 -1 0 -14Z', color, stroke, 1.5)
    })
  }
  return { c, path, box, oval, at, line, cut, frame, dots, text, spark }
}

export function burst(p, x, y, size, color, count = 28, inset = 0.24) {
  const d = new Path2D()
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count
    const inner = size * inset * (1 + ((i * 31) % 7) / 10)
    const angle = a + (0.4 + ((i * 7) % 9) / 9) / count
    d.moveTo(x + Math.cos(a) * size, y + Math.sin(a) * size)
    d.lineTo(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner)
    d.lineTo(x + Math.cos(a + 2 / count) * size, y + Math.sin(a + 2 / count) * size)
  }
  p.path(d, color, null)
}
export function flash(p, frame, reduced) {
  if (frame >= 17 || reduced) return
  p.c.save()
  p.c.globalAlpha = 0.75 * (1 - frame / 17) ** 2
  p.box(0, 0, 360, 540, 'white')
  p.c.restore()
}
export function sceneFactory(draw, print) {
  return (context, reduced) => {
    const p = pen(context)
    return {
      print,
      render(g, round) {
        p.c.save()
        draw(p, round.view, g, reduced)
        p.c.restore()
      },
    }
  }
}
