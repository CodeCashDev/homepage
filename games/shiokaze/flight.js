import { ink, white, cream, gold, coral, rad, baseball, sparkle, label } from './art.js'
import { clamp, mix, unit, plate, WIDTH, HEIGHT } from './league.js'
import { travelTime } from './match.js'

const smooth = (v) => v * v * (3 - 2 * v)
export function flightPoint(p, hit, t) {
  const meters = t * hit.distance
  const a = hit.direction * rad
  const depth = meters / hit.fence
  const factor = (depth * 1.49) / (depth + 0.49)
  const x =
    plate.x + ((p.x - plate.x) * (1 - t)) / (1 + meters * 0.06) + 674 * Math.sin(a) * factor
  const ground = 570 - 341 * factor + 26 * Math.sin(a) ** 2
  const height = hit.distance * Math.tan(hit.angle * rad) * t * (1 - t)
  const altitude = ((570 - p.y) * (1 - t) + 64 * height) / (1 + meters * 0.052)
  // Foreshorten very high fly balls as they approach the top of the dome.
  const z = altitude < 310 ? altitude : 310 + 230 * (1 - Math.exp(-(altitude - 310) / 230))
  // The marked range is measured at the top of the outfield fence.
  const wall =
    hit.result === 'hr' ? Math.min(1, depth ** 2) * 52 : unit((depth - 0.9) * 10) * 23
  return { x, y: ground - z - wall, ground, meters, r: 6 + 16 / (1 + meters * 0.073) }
}

export function flightView(s, reduce) {
  const { pitch, last } = s
  const t = s.phase === 'travel' ? unit(s.elapsed / travelTime(last)) : 1
  const progress = t * (1.38 - 0.38 * t)
  const now = flightPoint(pitch, last, progress)
  const pan = smooth(unit(t * 4.5))
  const zoom = 1 + smooth(t) * (reduce ? 0.3 : 1.19)
  const cx = mix(WIDTH / 2, now.x, pan * 0.94)
  const target = mix(HEIGHT / 2, now.y + 19, pan * 0.86)
  const half = HEIGHT / (2 * zoom)
  // Keep pop-ups below the score and grounders inside the painted park.
  const cy = clamp(Math.min(target, now.y + 186 / zoom), -528 + half, 668 - half)
  return { cx, cy, zoom, now, progress, t }
}

export function drawFlight(p, s, view, reduced) {
  const { progress, now, zoom, t } = view
  const { clock, pitch, last } = s
  const { x, y, r, ground } = now
  if (s.phase === 'reaction') {
    if (last.result === 'hr') {
      if (!reduced) celebrate(p, x, y, s.elapsed, zoom)
    } else {
      p.oval(x, ground + 1, 6, 2, '#1427365e')
      baseball(
        p,
        x,
        ground - 4 - Math.abs(Math.sin(s.elapsed / 110)) * 18 * unit(1 - s.elapsed / 740),
        5,
        0,
      )
    }
    return
  }
  if (ground > 227) p.oval(x, ground, 11 - t * 4, 3, '#17133148')
  if (!reduced) {
    for (let j = 15; j > 0; j--) {
      const a = flightPoint(pitch, last, Math.max(0, progress - j * 0.006))
      const b = flightPoint(pitch, last, Math.max(0, progress - (j - 1) * 0.006))
      const w = 1 - j / 16
      p.line(a.x, a.y, b.x, b.y, last.perfect ? '#f44324ae' : '#1b446499', r * 2 * w + 2)
      p.line(a.x, a.y, b.x, b.y, last.perfect ? gold : cream, r * 1.5 * w)
      if (last.perfect && j % 4 === 0)
        sparkle(p, a.x + Math.cos(j * 76 + clock * 0.01) * 17, a.y, r * 0.7, gold, 25)
    }
  }
  p.oval(x, y, r + 3, r + 3, last.perfect ? '#ffca33bd' : '#fffcf07f')
  baseball(p, x, y, r, clock * 0.93)
}

function celebrate(p, x, y, time, zoom) {
  const t = time / 1180
  const { at, oval } = p
  for (let i = 0; i < 42; i++) {
    const a = i * 2.4
    const u = unit(t * 1.6 - (i % 3) * 0.14)
    if (u === 1 || u === 0) continue
    const vx = (93 + ((i * 313) % 205)) * Math.cos(a)
    const vy = ((i * 71) % 265) * Math.sin(a) - 250
    const colors = [gold, cream, coral, '#36eee9', '#ff96bc']
    at(
      x + (vx * u) / zoom,
      y + (vy * u + 415 * u * u) / zoom,
      1 / zoom,
      400 * u + i * 30,
      () => {
        if (i % 4) p.box(-5, -9, 10, 18, colors[i % 5], 1)
        else sparkle(p, 0, 0, 12, cream)
      },
    )
  }
  if (t < 0.45) {
    const r = (t * 400) / zoom
    oval(x, y, r, r * 0.26, null, '#fffadf', 4 * (1 - t * 2.2))
  }
}

export function meter(p, s, view, mobile) {
  const w = mobile ? 400 : 335
  const x = WIDTH / 2
  const { last } = s
  const v = view.now.meters
  const ratio = unit(v / last.fence)
  p.at(x, 563, 1, 0, () => {
    p.box(-w / 2, -14, w, 49, '#102539e8', 22, '#fff9d3', 2.7)
    p.box(-w / 2 + 13, 0, w - 26, 18, '#051726', 8)
    if (ratio > 0)
      p.box(-w / 2 + 13, 0, (w - 26) * ratio, 18, ratio === 1 ? coral : gold, 7)
    p.line(w / 2 - 17, -3, w / 2 - 17, 25, cream, 4)
    label(p, Math.round(v) + ' m', 0, -47, 50, white, ink, 9, 270)
    label(p, 'フェンス ' + last.fence + 'm', 0, 56, 21, cream, ink, 5, 240, 'jp')
  })
}
