import {
  ink,
  cream,
  coral,
  white,
  gold,
  navy,
  pen,
  label,
  baseball,
  rad,
  sparkle,
} from './art.js'
import {
  clamp,
  unit,
  rivals,
  mix,
  WIDTH,
  HEIGHT,
  aimAt,
  plate,
  ballAt,
  names,
  pitchFor,
} from './league.js'
import { advice } from './batting.js'
import { ballTime, feedback, swingTime, impactStop } from './match.js'
import { drawHitter, swingProgress } from './hitter.js'
import { drawPitcher } from './pitchers.js'
import { makePark, atmosphere } from './park.js'
import { drawFlight, flightView, meter } from './flight.js'

function strikeZone(p) {
  const { x, y, w, h } = plate
  p.box(x - w / 2, y - h / 2, w, h, '#17365944', 15, '#fffde3e5', 3.4)
  p.c.save()
  p.c.setLineDash([5, 9])
  for (const n of [-1, 1]) {
    p.line(x + (n * w) / 6, y - h / 2, x + (n * w) / 6, y + h / 2, '#fffcd889', 2)
    p.line(x - w / 2, y + (n * h) / 6, x + w / 2, y + (n * h) / 6, '#fffcd889', 2)
  }
  p.c.restore()
}

function reticle(p, center, ability, valid) {
  const { x, y } = center
  const r = ability.radius
  const h = r / 1.12
  const neon = valid ? '#ffec68' : '#66fff8'
  p.at(x, y, 1, 0, () => {
    p.oval(0, 0, r, h, '#09204325', '#162540ce', 6)
    p.oval(0, 0, r, h, null, neon, 3.7)
    for (const d of [-1, 1]) {
      p.line(r * d - 11 * d, 0, r * d + 6 * d, 0, ink, 6)
      p.line(r * d - 11 * d, 0, r * d + 6 * d, 0, neon, 3)
      p.line(0, h * d + 5 * d, 0, h * d - 10 * d, ink, 6)
      p.line(0, h * d + 5 * d, 0, h * d - 10 * d, neon, 3)
    }
    p.line(-12, 0, 12, 0, ink, 6)
    p.line(0, -12, 0, 12, ink, 6)
    p.line(-12, 0, 12, 0, neon, 3)
    p.line(0, -12, 0, 12, neon, 3)
  })
}
function target(p, s, delta, mobile) {
  const { pitch } = s
  if (delta < -pitch.preview) return
  const u = unit(-delta / Math.min(830, pitch.preview))
  const r = 24 + u * 72
  const now = Math.abs(delta) <= pitch.ability.time
  const yellow = now ? '#fff736' : gold
  p.at(pitch.x, pitch.y, 1, 0, () => {
    p.oval(0, 0, 23, 23, now ? '#f7d6485c' : '#f7d64841', '#5e3918', 4)
    p.oval(0, 0, 23, 23, null, cream, 2.5)
    if (!now) {
      p.c.save()
      p.c.setLineDash([9, 8])
      p.oval(0, 0, r, r, null, '#684125ae', 5)
      p.oval(0, 0, r, r, null, yellow, 3)
      p.c.restore()
    }
    for (let j = 0; j < 4; j++)
      p.at(0, 0, 1, j * 90 + 45, () => {
        p.at(r, 0, 1, 0, () => {
          p.path('M0 0L12 -8L12 8Z', yellow, ink, 2)
        })
      })
    if (now) {
      const side = pitch.x > plate.x + 75 ? -1 : 1
      label(p, '今！', side * 84, -48, mobile ? 35 : 29, '#ffef48', ink, 5, 110)
    }
  })
}
function pitchBall(p, record, t, tick, reduced) {
  const b = ballAt(record, t)
  const shadowY = mix(318, 573, Math.max(0, t) ** 2)
  p.oval(b.x + 3, shadowY, b.r * 0.89, b.r * 0.35, '#101b314f')
  if (!b.visible) {
    label(p, '?', b.x, b.y, 25, cream, ink, 3)
    return
  }
  if (!reduced && t > 0.07) {
    const hot = record.kind === 'jet' || record.kind === 'bolt'
    for (let j = 8; j > 0; j--) {
      const tail = ballAt(record, t - j * 0.012)
      if (!tail.visible) continue
      p.oval(
        tail.x,
        tail.y,
        (b.r * (9 - j)) / 10,
        (b.r * (9 - j)) / 10,
        hot ? '#86eafa79' : '#fffaeb66',
      )
    }
  }
  if (record.kind === 'bolt') p.oval(b.x, b.y, b.r + 3, b.r + 3, '#85eeff99', '#1abbf6', 3)
  baseball(p, b.x, b.y, b.r, reduced ? 11 : tick * 0.5 * record.side)
}
function badge(p, id, phase, pitch, mobile) {
  if (phase !== 'pitch' && phase !== 'windup') return
  const rival = rivals[id]
  const x = plate.x + (mobile ? 178 : 237)
  const visible = phase === 'pitch' || id <= 1 || pitch.ability.reveal >= 189
  const title = visible ? names[pitch.kind] : '第' + (id + 1) + '投手'
  p.at(x, 285, mobile ? 1.13 : 1, 0, () => {
    p.path('M-76 -21H85L74 21H-87Z', '#122541e5', cream, 2.4)
    p.path('M-75 -21H-62L-73 21H-86Z', rival.accent, null)
    p.text(title, 4, -1, 22, white, 'jp', 135)
  })
}

function collision(p, x, y, age) {
  const fade = unit(age / 100)
  p.at(x, y, 1 + fade * 0.65, 0, () => {
    p.c.globalAlpha = 1 - 0.46 * fade
    p.path(
      'M-133 -66L-41 -39L-60 -106L-7 -54L56 -124L38 -40L147 -83L68 -7L128 21L61 30L74 98L9 44L-38 94L-31 34L-165 15L-55 -10Z',
      coral,
      ink,
      4,
    )
    p.path(
      'M-114 -57L-23 -21L-14 -59L6 -35L41 -96L30 -27L110 -59L41 1L86 17L34 22L56 68L4 28L-21 55L-17 15L-110 9L-39 -6Z',
      gold,
      null,
    )
    p.oval(0, 0, 41, 36, white)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399
      const d = 112 + (i % 3) * 29
      sparkle(p, Math.cos(a) * d, Math.sin(a) * d, 8 + (i % 4), cream, 17)
    }
  })
}
function reaction(p, s, reduced, mobile) {
  const { last, elapsed } = s
  const hit = last.result
  const homer = hit === 'hr'
  const contact = hit === 'fair' || hit === 'foul'
  const title = {
    hr: 'ホームラン！',
    fair: last.distance >= last.fence - 7 ? '惜しい！' : '届かず！',
    foul: 'ファウル！',
    take: '見送り',
    miss: '空振り！',
  }[hit]
  const sub = advice(last)
  const extra = feedback(s)
  const near = hit === 'miss' || hit === 'take'
  const kick = reduced ? 1 : 1 + Math.cos(elapsed / 30) * 0.26 * unit(1 - elapsed / 210)
  const y = mobile ? (homer ? 196 : 178) : homer ? 138 : contact ? 145 : 116
  p.at(WIDTH / 2, y, kick * (mobile ? 0.92 : 1), homer ? -6 : -3, () => {
    const size = homer ? 76 : 58
    const w = mobile ? 510 : 670
    const color = homer ? gold : hit === 'foul' ? '#ffb953' : cream
    label(p, title, 3, 6, size, ink, ink, 16, w)
    label(p, title, 0, 0, size, color, homer ? '#b8341f' : navy, 8, w)
    label(p, title, 0, -3, size, color, homer ? '#fff9dc' : '#ffffff', 1.6, w)
    if (homer)
      for (const d of [-1, 1]) sparkle(p, (mobile ? 263 : 277) * d, -10, 20, gold, 4)
    const detail = sub + (extra && extra !== title ? '　' + extra : '')
    const half = Math.min(261, Math.max(120, detail.length * 13 + 22))
    const yLine = size * 0.64 + 20
    p.box(-half, yLine - 21, half * 2, 43, ink, 6, cream, 2)
    p.text(detail, 0, yLine, 24, white, 'jp', half * 2 - 32)
  })
  if (near && last.center) {
    p.oval(
      last.center.x,
      last.center.y,
      s.pitch.ability.radius,
      s.pitch.ability.radius / 1.12,
      null,
      '#53f6f9',
      3.5,
    )
    const { x, y } = s.pitch
    p.oval(x, y, 21, 21, '#fff9de91', cream, 2)
    p.line(x - 8, y - 8, x + 8, y + 8, coral, 4)
    p.line(x - 8, y + 8, x + 8, y - 8, coral, 4)
  }
  const x = WIDTH / 2 + (mobile ? 256 : 435)
  label(
    p,
    '+' + s.gain + ' pt',
    x,
    535 - unit(elapsed / 235) * 12,
    mobile ? 28 : 31,
    gold,
    ink,
    6,
    169,
  )
  if (s.profile.round.bonus)
    label(p, '初勝利ボーナス込', x, 562, 17, white, ink, 4, 177, 'jp')
}
function drawScene(p, s, world, reduce, mobile, clean) {
  const { phase, pitch: live, profile, clock } = s
  const { round: r } = profile
  const pitch = live ?? pitchFor(r, profile.levels)
  const id = pitch.id
  const flight = phase === 'travel' || (phase === 'reaction' && !s.missed)
  const view = flight ? flightView(s, reduce) : null
  const camera = view || { cx: WIDTH / 2, cy: HEIGHT / 2, zoom: 1 }
  const capacity = world.scale
  const t = reduce ? 0 : clock * 0.001
  const aim = phase === 'ready' ? s.aim : aimAt(pitch, s.aim)
  const result = phase === 'reaction'
  const shooting = phase === 'swing' || phase === 'impact' || flight || result
  const mood = result ? (s.last.result === 'hr' ? 'shock' : 'laugh') : 'normal'
  const thrown = phase === 'pitch' ? s.elapsed / 1000 : shooting ? 1 : 0
  const wind =
    phase === 'windup' ? unit(s.elapsed / pitch.windup) : phase === 'pitch' ? 1 : 0
  const pose = shooting
    ? Math.min(
        clock - s.atSwing - (flight ? impactStop : 0),
        phase === 'impact' ? swingTime : 870,
      )
    : -1
  const batterSwing = shooting && s.last.result !== 'take' ? swingProgress(pose) : 0
  const windBack =
    phase === 'windup'
      ? Math.sin(wind * Math.PI * 0.5)
      : phase === 'pitch'
        ? 1 - unit(s.elapsed / pitch.duration)
        : 0
  p.c.save()
  p.c.translate(WIDTH / 2, HEIGHT / 2)
  p.c.scale(camera.zoom, camera.zoom)
  p.c.translate(-camera.cx, -camera.cy)
  p.c.drawImage(
    world.layer,
    -460,
    -530,
    world.layer.width / capacity,
    world.layer.height / capacity,
  )
  atmosphere(p, rivals[id].sky, t)
  drawPitcher(p, id, t, wind, thrown, mood, !reduce)
  if (!clean && !flight && phase !== 'ready' && phase !== 'result') strikeZone(p)
  drawHitter(p, aim, {
    swing: batterSwing,
    load: windBack,
    blink: t % 3.3 > 3.2,
    mood: result ? 'oops' : flight ? 'smile' : 'normal',
    t,
    level: profile.levels.power,
  })
  if (flight) drawFlight(p, s, view, reduce)
  p.c.restore()
  if (clean) return
  if (phase === 'result') return
  if (phase === 'windup' || phase === 'pitch') {
    const delta = s.elapsed - pitch.duration
    reticle(
      p,
      aim,
      pitch.ability,
      phase === 'pitch' && Math.abs(delta) < pitch.ability.time,
    )
    if (phase === 'pitch') target(p, s, delta, mobile)
    badge(p, id, phase, pitch, mobile)
  }
  if (phase === 'pitch' || phase === 'swing' || (result && s.missed)) {
    const u = ballTime(s)
    if (u < 1.37) pitchBall(p, pitch, u, clock, reduce)
  }
  if (phase === 'impact') collision(p, pitch.x, pitch.y, reduce ? 0 : s.elapsed)
  if (flight) meter(p, s, view, mobile)
  if (result) reaction(p, s, reduce, mobile)
}
export function renderer(canvas, reduce = false) {
  const c = canvas.getContext('2d', { alpha: false })
  const p = pen(c)
  let cache
  return (s, logicalWidth = WIDTH, clean = false) => {
    const pitch = s.pitch ?? pitchFor(s.profile.round, s.profile.levels)
    const scale = canvas.width / logicalWidth
    const worldScale = clamp(Math.ceil(scale * 4) / 4, 1, 1.75)
    const index = rivals[pitch.id].sky
    const key = [index, pitch.fence, worldScale].join('-')
    if (cache?.key !== key) {
      cache = { key, scale: worldScale, layer: makePark(index, pitch.fence, worldScale) }
    }
    c.setTransform(
      scale,
      0,
      0,
      canvas.height / HEIGHT,
      ((logicalWidth - WIDTH) / 2) * scale,
      0,
    )
    c.lineJoin = c.lineCap = 'round'
    drawScene(p, s, cache, reduce, logicalWidth < WIDTH, clean)
  }
}
