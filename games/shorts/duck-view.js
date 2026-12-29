import { sceneFactory, paper, bound, burst } from './ink.js'
import { point, cached, ticket, fade, idle, label, aimArrows } from './arcade-art.js'
import {
  navy,
  duckling,
  hoop,
  foam,
  mural,
  bucket,
  pool,
  butter,
} from './duck-art.js'
import { trajectory, speedLimit, stopSpeed, snap, launch } from './duck.js'

function aimDots(p, s, g, t) {
  const target = s.hoops[0]
  const [x, y] = snap(...point(s, g), target)
  const points = trajectory(x, y)
  const onCourse = points.some(
    ([u, v]) => Math.abs(target.x - u) < 7 && Math.abs(target.y - v) <= 37,
  )
  const steady = onCourse ? '#fffb94' : paper
  for (const [i, [u, v]] of points.entries()) {
    const r = 2.5 + 0.7 * Math.sin(i * 0.75 - t * 6)
    p.oval(u, v, r, r, steady, navy, 1)
    if (onCourse && u > target.x - 4) break
  }
  if (onCourse) {
    p.spark(target.x, target.y, 9 + Math.sin(t * 6) * 1.4, butter, 0, navy)
    aimArrows(p, target.x + 27, target.y - 38, 0.6, butter, 26)
  }
  if (s.pressed || g.cursor) {
    p.oval(x, y, 9, 9, null, navy, 1.6)
    p.oval(x, y, 7, 7, null, paper, 1.6)
  }
}
function waves(p, s, t) {
  const offset = s.camera
  cached(p, 'mural', 0, 0, 360, 318, mural, 2)
  // Fixtures and loose pails move past the painted back wall at different speeds.
  for (let i = 0; i < 3; i++) {
    const x = i * 184 + 124 - ((offset * 0.4) % 184)
    p.box(x - 13, 257, 26, 20, '#eef8d5', 4, navy, 1.7)
    p.oval(x, 263, 5, 3, '#e36443', navy, 1.6)
    p.box(x - 4, 266, 8, 15, '#abc6ca', 2, navy, 1.5)
    p.line(x - 3, 268, x + 1, 268, paper, 2)
    p.oval(x, 281, 5, 1.8, navy)
  }
  pool(p, offset * 0.95 + 11 * t)
  for (let i = 0; i < 3; i++) {
    const x = i * 230 + 95 - ((offset * 0.8) % 230)
    if (x < 396 && x > -37)
      p.at(x, 307 + Math.sin(t * 3 + i) * 2, 0.73, Math.sin(t * 3 + i) * 7, () =>
        bucket(p),
      )
  }
  if (offset < 111)
    p.at(-offset, 0, 1, 0, () => {
      p.box(-8, 273, 96, 50, '#cc6633', 5, navy, 3)
      for (let i = 0; i < 4; i++)
        p.box(i * 23 - 7, 280, 18, 42, '#ec9044', 2, navy, 1.5)
      p.box(-8, 265, 106, 18, '#ffba58', 4, navy, 3)
      p.line(0, 269, 93, 269, '#ffe891', 3)
      p.oval(52, 265, 24, 3, navy)
    })
}
function render(p, s, g, reduced) {
  const t = idle(g, reduced),
    ready = s.phase === 'ready'
  const x = s.x - s.camera
  const bathe = s.phase === 'bathe'
  const y = bathe ? 313 + Math.sin((g.t - s.lost) * 13) * 5 : s.y
  const speed = bound((s.vx - stopSpeed) / (speedLimit - stopSpeed))
  const bonk = s.effects.findLast((e) => e.kind === 'bonk' && g.t - e.time < 0.4)
  const streak = s.effects.findLast((e) => e.kind === 'boost' && g.t - e.time < 0.48)
  waves(p, s, t)
  if (streak && !reduced) {
    fade(p, (1 - (g.t - streak.time) / 0.48) * 0.46, () => {
      for (let i = 0; i < 13; i++) {
        const u = (i * 47 + (g.t - streak.time) * 450) % 460
        const v = 48 + i * 19
        p.line(358 - u, v, 405 - u, v, whiteSpeed[i % 2], 1 + (i % 3))
      }
    })
  }
  if (g.target > 0) {
    const mark = launch.x + g.target * 6 - s.camera
    if (mark > -40 && mark < 400) {
      p.line(mark, 256, mark, 325, navy, 3)
      p.at(mark, 257, 1, 0, () => {
        p.path('M0 0H51L44 11L51 21H0Z', g.score > g.target ? butter : paper, navy, 2)
        p.text(g.target + 'm', 22, 10, 10, navy, 'dela', 41)
      })
      p.oval(mark, 325, 12, 2.5, paper, navy, 1)
    }
  }
  if (ready) aimDots(p, s, g, t)
  if (!reduced && !bathe) {
    for (let i = 0; i < s.trail.length; i += 3) {
      const d = s.trail[i]
      const r = (i + 1) * 0.39
      p.oval(d.x - s.camera, d.y, r, r, streak ? '#ffe23db8' : '#ffffff99')
    }
  }
  const hoops = (front) => {
    for (const h of s.hoops) {
      const u = h.x - s.camera,
        age = g.t - h.hit
      if (u < -42 || age > 0.33) continue
      if (u > 401) break
      if (h.hit) {
        if (front && !reduced)
          fade(p, 1 - age * 3, () =>
            p.oval(u, h.y, 19 + age * 155, 42 + age * 94, null, '#fffaac', 5),
          )
      } else p.at(u, h.y, 1, 6, () => hoop(p, front))
    }
  }
  hoops(false)
  if (!ready && !bathe) p.oval(x, 316, 20, 3.2, '#0a5e7d80')
  const flap = reduced
    ? 0
    : ready
      ? Math.sin(t * 3) * 6
      : bathe
        ? 0
        : Math.sin((g.t - s.jump) * 20) * 25
  const rot = reduced
    ? 0
    : ready
      ? Math.sin(t * 2) * 2
      : bathe
        ? 7
        : bonk
          ? 32
          : Math.max(-31, Math.min(31, s.vy * 0.094))
  p.at(
    x,
    y + (ready && !reduced ? Math.sin(t * 2.2) : 0),
    ready ? 0.51 : 0.42,
    rot,
    () =>
      duckling(p, bathe ? 'bath' : bonk ? 'bonk' : ready ? 'ready' : 'zoom', flap),
  )
  if (bathe) {
    p.oval(x, 327, 39, 5, '#65eeee')
    p.oval(x, 324, 24, 2.4, paper)
  }
  hoops(true)
  for (const e of s.effects) {
    const a = g.t - e.time,
      u = e.x - s.camera
    if (a > 0.61) continue
    if (e.kind === 'splash' && !reduced) {
      fade(p, 1 - a * 2.4, () => foam(p, u, e.y, 0.5 + a * 0.86))
    } else if (e.kind === 'bonk') {
      fade(p, 1 - a * 2.45, () => {
        if (!reduced) burst(p, u, e.y, 33, '#ffe034', 10, 0.47)
        label(p, 'ゴンッ', Math.max(43, u), e.y + 9, 15, paper, navy, 75, 3)
      })
    } else if (e.kind === 'boost') {
      if (!reduced)
        for (let j = 0; j < 7; j++) {
          const angle = j * 2.4
          p.spark(
            u + Math.cos(angle) * (20 + a * 99),
            e.y + Math.sin(angle) * (23 + a * 123),
            Math.max(0.1, (0.55 - a) * 13),
            butter,
            angle * 33,
            navy,
          )
        }
      fade(p, (0.61 - a) * 5, () =>
        label(
          p,
          e.value > 1 ? e.value + '連続！' : '加速！',
          Math.max(51, u),
          e.y - 26 - a * 52,
          18,
          '#fff455',
          navy,
          99,
          4,
        ),
      )
    } else if (!reduced && e.kind === 'flap') {
      fade(p, 1 - a * 4, () =>
        p.oval(u, e.y + 14 + a * 42, 11 + a * 74, 4 + a * 20, null, paper, 3.1),
      )
    }
  }
  p.box(0, 0, 360, 40, navy)
  p.line(0, 39, 360, 39, '#5296ac', 2)
  p.text('飛距離', 12, 19, 11, '#a5ede3', 'jp', 48, 'left')
  p.text(g.score + ' m', 55, 18, 20, butter, 'dela', 98, 'left')
  p.at(259, 19, 0.26, 72, () => {
    hoop(p)
    hoop(p, true)
  })
  p.text('× ' + s.rings, 282, 17, 17, paper, 'dela', 65, 'left')
  p.box(12, 345, 336, 29, navy, 16)
  p.text('スピード', 50, 359, 12, paper, 'jp', 58)
  for (let i = 0; i < 19; i++) {
    const active = i < Math.round(19 * (ready ? 0.65 : bathe ? 0 : speed))
    p.box(
      88 + i * 13.1,
      352,
      10,
      15,
      active ? (i > 13 ? '#ff7353' : i > 7 ? '#ffd834' : '#71e9bf') : '#365673',
      2,
    )
  }
}
const whiteSpeed = ['#faffd9', '#fff568']
function print(p, report) {
  ticket(p, report, 'ぶっとびアヒル', 'm', '#ffe45d', navy, () => {
    mural(p)
    pool(p, 0)
    const mood = report.bonks >= 3 ? 'bonk' : report.score < 150 ? 'bath' : 'zoom'
    const count = report.rings
    burst(p, 127, 174, 240, '#ffffba4b', 28, 0.37)
    p.at(65, 196, 2.25, 8, () => hoop(p, false))
    foam(p, 135, 319, 1.78)
    p.at(136, 167, 1.9, mood === 'bonk' ? 118 : mood === 'bath' ? 3 : -16, () =>
      duckling(p, mood, 16),
    )
    p.at(65, 196, 2.25, 8, () => hoop(p, true))
    for (let i = 0; i < Math.min(5, count); i++)
      p.spark(30 + i * 51, 314 + (i % 2) * 25, 13, butter, 12, navy)
    aimArrows(p, 209, 60, 1.2, butter, 26)
  })
}
export const createView = sceneFactory(render, print)
