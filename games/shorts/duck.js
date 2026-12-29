import { aim, constrain, pulse } from './pointer.js'

export const launch = { x: 55, y: 241 }
export const surface = 298
export const ceiling = 55
const gravity = 518
const drag = 21
export const speedLimit = 356
export const stopSpeed = 76
// Aim through a point, not a gesture. An easy click right on the first
// hoop works. A shallow approach trades height for more forward speed.
// A pointer event may arrive on either side of a display pixel at non-integer
// zoom levels. Aiming anywhere inside the first ring selects its centre.
export function snap(x, y, hoop) {
  if (hoop && ((x - hoop.x) / 24) ** 2 + ((y - hoop.y) / 47) ** 2 <= 1)
    return [hoop.x, hoop.y]
  return [x, y]
}
export function shot(x, y) {
  const dx = constrain(x - launch.x, 48, 305)
  const vx = 209 + dx * 0.22
  const time = (vx - Math.sqrt(vx * vx - 2 * drag * dx)) / drag
  const vy = constrain((y - launch.y) / time - (gravity * time) / 2, -428, -91)
  return { vx, vy }
}
export function trajectory(x, y) {
  const { vx, vy } = shot(x, y)
  const points = []
  for (let t = 0.046; t < 2.25; t += 0.046) {
    const u = launch.x + t * (vx - (drag * t) / 2)
    const v = launch.y + t * (vy + (gravity * t) / 2)
    if (u > 360 || v > surface || v < ceiling) break
    points.push([u, v])
  }
  return points
}
function receipt(score, rings, skips, bonks, streak) {
  const message =
    bonks >= 3
      ? '天井のほうが好きらしい'
      : streak >= 8
        ? 'もはや湯船に戻る気がない'
        : score >= 600
          ? '銭湯から海まで飛んだ！'
          : skips >= 6
            ? 'お湯の上を全力疾走'
            : rings >= 5
              ? '浮き輪コレクター'
              : score < 125
                ? 'いい湯だった。'
                : rings === 0
                  ? '浮き輪、全スルー。'
                  : 'ちょっと隣の銭湯まで'
  return {
    score,
    rings,
    skips,
    bonks,
    streak,
    message,
    caption: message,
    intro: '浮き輪をくぐると加速！',
    detail: '浮き輪 ' + rings + '個　水切り ' + skips + '回　天井 ' + bonks + '回',
    rows: [
      ['浮き輪', rings + '個'],
      ['水切り', skips + '回'],
      ['最高連続', streak + '個'],
    ],
    print: [score >> 8, score & 255, rings, skips, bonks, streak],
  }
}
export function duck(g) {
  const s = {
    ...launch,
    vx: 0,
    vy: 0,
    camera: 0,
    phase: 'ready',
    effects: [],
    trail: [],
    rings: 0,
    skips: 0,
    bonks: 0,
    streak: 0,
    combo: 0,
    hoops: [],
    jump: -1,
    lost: -1,
    indicator: '浮き輪を狙って発射',
  }
  const target = { x: 219, y: 134 + g.int(80) }
  s.home = [target.x, target.y]
  s.hoops.push(target)
  for (let i = 1; i < 82; i++) {
    const prev = s.hoops.at(-1)
    // A reachable staggered course. Alternate low water skims and high arcs.
    const y = constrain(prev.y + (prev.y < 180 ? 62 : -62) + g.int(91) - 45, 102, 264)
    s.hoops.push({ x: prev.x + 186 + g.int(98), y })
  }
  function jump(x, y) {
    if (s.phase === 'bathe' || s.phase === 'landing') return
    if (s.phase === 'ready') {
      Object.assign(s, shot(...snap(x, y, s.hoops[0])))
      s.phase = 'flying'
      s.start = g.t
      s.indicator = '空中でもう一度跳べる'
      g.effect?.('launch')
    } else {
      // A wingbeat resets the vertical velocity, so frantic clicks cannot
      // build an enormous jump. Well-timed single taps go much farther.
      s.vy = -315
      pulse(s, g.t, 'flap', s.x, s.y)
      g.effect?.('flap')
    }
    s.jump = g.t
  }
  const splash = () => {
    s.phase = 'bathe'
    s.y = surface
    s.lost = g.t
    s.indicator = '着水！'
    g.effect?.('splash')
    pulse(s, g.t, 'splash', s.x, s.y + 16)
    s.report = {
      ...receipt(g.score, s.rings, s.skips, s.bonks, s.streak),
      focus: g.t,
    }
  }
  return {
    view: s,
    ...aim(s, jump, () => {
      if (s.phase === 'ready') return false
      jump()
      return true
    }),
    waiting: () => s.phase === 'ready',
    tick(dt) {
      if (s.phase === 'ready') return
      if (s.phase === 'bathe') {
        if (g.t - s.lost > 0.83) g.finish(s.report.message)
        return
      }
      if (s.phase === 'landing') {
        s.y += s.vy * dt
        s.vy += 1550 * dt
        s.x += s.vx * dt
        s.camera = Math.max(0, s.x - 99)
        g.score = Math.floor((s.x - launch.x) / 6)
        if (s.y >= surface) splash()
        return
      }
      const elapsed = g.t - s.start
      const decel = drag + Math.max(0, elapsed - 8) * 4.2
      const oldX = s.x
      // Integrate the same parabola as the preview. Air drag increases
      // after a long flight so each attempt stays short even with a full combo.
      s.x += (s.vx - (decel * dt) / 2) * dt
      s.y += (s.vy + (gravity * dt) / 2) * dt
      s.vy += gravity * dt
      s.vx -= decel * dt
      if (s.y <= ceiling && s.vy < 0) {
        s.y = ceiling
        s.vy = 125
        s.vx *= 0.89
        s.bonks++
        s.combo = 0
        pulse(s, g.t, 'bonk', s.x, ceiling)
        g.effect?.('bump', 0.7)
      }
      if (s.y >= surface && s.vy > 0) {
        s.y = surface
        s.vy = -Math.max(81, Math.min(289, s.vy * 0.68))
        s.vx *= 0.835
        s.skips++
        if (s.vx < stopSpeed) {
          g.score = Math.floor((s.x - launch.x) / 6)
          splash()
          return
        }
        s.combo = 0
        pulse(s, g.t, 'splash', s.x, s.y + 16)
        g.effect?.('splash', 0.68)
      }
      for (const hoop of s.hoops) {
        if (hoop.x <= oldX) continue
        if (hoop.x > s.x) break
        if (Math.abs(hoop.y - s.y) <= 37) {
          hoop.hit = g.t
          s.rings++
          s.streak = Math.max(s.streak, ++s.combo)
          s.vx = Math.min(speedLimit, s.vx + 51)
          pulse(s, g.t, 'boost', hoop.x, hoop.y, s.combo)
          g.effect?.('ring', Math.min(1, 0.64 + s.combo * 0.08))
        } else {
          s.combo = 0
        }
      }
      g.score = Math.floor((s.x - launch.x) / 6)
      s.camera = Math.max(0, s.x - 99)
      s.trail.push({ x: s.x, y: s.y })
      if (s.trail.length > 30) s.trail.shift()
      s.indicator = s.vx < 112 ? '残りわずか！ 浮き輪で加速' : '押すとジャンプ'
      if (s.vx < stopSpeed || elapsed >= 30) {
        s.phase = 'landing'
        s.vy = Math.max(100, s.vy)
        s.indicator = 'お湯に直行！'
      }
    },
    highlight: () => s.report?.detail ?? s.rings + '個通過',
    fromPrint(bytes) {
      if (bytes.length !== 6) return
      const [upper, lower, rings, skips, bonks, streak] = bytes
      const distance = upper * 256 + lower
      if (
        distance > 1850 ||
        rings > 55 ||
        skips > 95 ||
        bonks > 161 ||
        streak > rings ||
        rings > Math.floor(distance / 31) + 1
      )
        return
      return receipt(distance, rings, skips, bonks, streak)
    },
  }
}
