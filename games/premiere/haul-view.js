import {
  paint,
  loadArt,
  paper,
  amber,
  dim,
  vermilion,
  jade,
  night,
  max,
  floor,
  sin,
  PI,
  clamp,
  noise,
} from './paint.js?v=7'
import { floorY } from './haul.js?v=7'
const cargoFrames = [
  'crate',
  'fridge',
  'sofa',
  'tuna',
  'melon',
  'box',
  'piano',
  'tire',
  'tv',
]

export function createView(c, reduced = false, assets) {
  const { ready, images } = assets
    ? { images: assets, ready: Promise.resolve() }
    : loadArt('haul', 'truck', 'items')
  const { text, number, rect, circle, path, line, gradient, darken, glow, place, image } =
    paint(c)
  const road = 399
  function coastalTown(s, g) {
    const scroll = reduced ? 0 : s.travel
    rect(0, 0, 360, 540, night)
    image(images.haul, -193 - (reduced ? 0 : s.route * 101), -36, 692, 465)
    // Wooden sea walls, a fishing village and overhead cables travel in
    // different world planes to keep the camera attached to the load.
    const far = scroll * 0.09
    for (let k = floor(far / 63) - 1; k < floor(far / 63) + 8; k++) {
      const x = k * 63 - far
      const h = noise(k + 117) * 50 + 26
      const shade = k % 3 === 0 ? '#886462' : '#665562'
      const y = 355 - h
      rect(x, y, 65, h + 38, shade)
      rect(x + 44, y, 21, h, '#c58569')
      path('#4f4e5e', [
        x - 4,
        y,
        x + 10,
        y - 13,
        x + 56,
        y - 13,
        x + 70,
        y,
        x + 70,
        y + 3,
        x - 4,
        y + 3,
      ])
      path('#9c716b', [x + 42, y, x + 55, y - 13, x + 70, y])
      rect(x + 16, y - 22, 9, 10, '#685462')
      for (let j = 0; j < 3; j++) {
        rect(x + 5 + j * 12, y + 9, 9, 10, j == 1 ? '#925c51' : '#524652')
        rect(x + 6 + j * 12, y + 10, 7, 7, j === 1 ? '#e7a66b' : '#424556')
      }
      rect(x + 47, y + 10, 12, 8, '#7f5552')
      rect(x + 48, y + 11, 10, 6, '#fad78c')
    }
    darken(262, 370, '#e3864c00', '#231c36a3')
    if (!reduced) {
      for (let i = 0; i < 5; i++) {
        const x = ((i * 44 + 80 + g.t * 5 - scroll * 0.06 + 400) % 470) - 40
        const y = 195 + 20 * noise(i) + sin(i + g.t * 1.3) * 5
        const dy = 2 * sin(i * 34 + g.t * 6)
        path('#6f4c47', [x - 4, y - dy, x, y, x + 4, y - dy], 1)
      }
    }
    const near = scroll * 0.43
    for (let i = floor(near / 295) - 1; i <= floor(near / 295) + 1; i++) {
      const x = 32 + i * 295 - near
      for (let n = 0; n < 3; n++) {
        const y = 147 + n * 11
        c.strokeStyle = '#3f3443c9'
        c.lineWidth = n === 2 ? 1.5 : 0.78
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 145, y + 58, x + 295, y)
        c.stroke()
      }
      rect(x - 3, 132, 6, 257, '#4e414a')
      rect(x + 1, 132, 1.5, 247, '#ae7052')
      rect(x - 18, 152, 38, 3, '#443b43')
      for (const a of [-12, -5, 4, 14]) rect(x + a, 146, 3, 7, '#423541')
      rect(x - 6, 185, 13, 22, '#8d6453', 2)
      line(x, 211, x + 19, 246, '#312b39', 1)
    }
    const base = scroll * 0.82
    for (let j = -1; j < 7; j++) {
      const x = 75 * j - (base % 75)
      rect(x, 336, 5, 56, '#584953')
      rect(x, 336, 2, 56, '#e1a475')
    }
    rect(0, 341, 360, 8, '#88615a')
    rect(0, 342, 360, 3, '#e1ae84')
    rect(0, 346, 360, 2, '#423644')
    rect(0, 377, 360, 8, '#8d644c')
    rect(
      0,
      384,
      360,
      72,
      gradient(0, 384, 0, 445, '#51424b', '#6e5555', '#463e4b', '#352f3f'),
    )
    rect(0, 384, 360, 2, '#efbd85')
    for (let i = 0; i < 76; i++) {
      const y = 386 + noise(i + 336) * 64
      const x = ((noise(i + 123) * 400 - scroll + 4400) % 400) - 29
      rect(x, y, noise(i) * 13 + 2, 1, '#4334428b')
    }
    for (let i = -1; i < 6; i++) {
      const x = i * 119 - (scroll % 119)
      path('#ffdeb590', [x, 425, x + 74, 425, x + 81, 431, x - 8, 431])
    }
    circle(180, road + 1 + s.camera, 144 * s.zoom, '#1c1223af', 9)
  }
  function item(def, x, y, a, scale = 1) {
    const id = cargoFrames.indexOf(def.art)
    const w = def.w * scale,
      h = def.h * scale
    place(x, y, a, () => {
      if (images.items.naturalWidth)
        c.drawImage(
          images.items,
          (id % 3) * 300 + 1,
          floor(id / 3) * 240 + 1,
          298,
          238,
          -w / 2,
          -h / 2,
          w,
          h,
        )
      else rect(-w / 2, -h / 2, w, h, '#bf7d44', def.ball ? w / 2 : 2)
    })
  }
  function truck(s) {
    place(180, floorY, 0, () => {
      image(images.truck, -135, -60, 273, 102)
      if (reduced || !s.travel) return
      for (const x of [-73, 88]) {
        place(x, 24, s.travel / 17, () => {
          c.beginPath()
          c.arc(0, 0, 16.7, 0, PI * 2)
          c.clip()
          // Spin only the hubs inside the fixed wheel arches.
          image(images.truck, -135 - x, -84, 273, 102)
        })
      }
    })
  }
  function particles(g, s) {
    if (reduced) return
    for (const p of s.effects) {
      const t = g.t - p.t
      if (t > 0.56) continue
      const strength = p.f
      for (let j = 0; j < 12; j++) {
        const dx = (j % 2 ? 1 : -1) * (27 + noise(j) * 150)
        const x = p.x + dx * t,
          y = p.y - (42 + noise(j + 21) * 109) * t + 251 * t * t
        place(x, y, j + t * 8, () =>
          rect(-2, 0, 5 * strength, max(0.2, 2 - t * 3), j % 2 ? '#ffffc6' : '#ffba46'),
        )
      }
    }
  }
  function crane(s) {
    const { x, y, next: d, aligned } = s
    const bottom = y + d.h / 2,
      hook = y - d.h / 2 - 11,
      top = 399 + (-399 - s.camera) / s.zoom
    const tone = aligned ? '#65f6be' : '#fff7d5'
    rect(
      x - d.w / 2,
      bottom,
      d.w,
      max(0, s.drop - bottom),
      aligned ? '#4af5ae38' : '#fff6d51f',
    )
    if (aligned) glow(x, s.drop, 75, '#43ffd79a')
    c.save()
    c.setLineDash([6, 5])
    line(x, bottom, x, s.drop, tone, 2.4)
    c.restore()
    rect(x - d.w / 2, s.drop - 2, d.w, 4, tone, 2)
    rect(s.anchor - 15, s.top - 3, 30, 4, '#56f8b6', 2)
    path('#04382c', [
      s.anchor - 7,
      s.top - 14,
      s.anchor,
      s.top - 4,
      s.anchor + 7,
      s.top - 14,
    ])
    path('#69ffc9', [
      s.anchor - 5,
      s.top - 13,
      s.anchor,
      s.top - 6,
      s.anchor + 5,
      s.top - 13,
    ])
    for (const a of [-1, 1]) {
      rect(x + a * 7 - 2, top, 4, hook - top, '#182637')
      rect(x + a * 7, top, 1.2, hook - top, '#776352')
      line(x + a * 6, hook, x + a * d.w * 0.42, y - d.h / 2 + 5, '#2f2a31', 3)
    }
    rect(x - 16, hook - 9, 32, 13, '#231d26', 3)
    rect(x - 14, hook - 7, 28, 9, '#ffbd38', 2)
    for (const j of [-11, -2, 7])
      path('#3a2a25', [
        x + j,
        hook + 2,
        x + j + 4,
        hook - 7,
        x + j + 8,
        hook - 7,
        x + j + 4,
        hook + 2,
      ])
    item(d, x, y, 0)
  }
  function strap(p) {
    place(p.x, p.y, p.angle, () => {
      const { w, h } = p.def
      const y = h / 2
      rect(-w * 0.26, -y, 8, h, '#543920')
      rect(-w * 0.26 + 1, -y, 6, h, '#f7ae36')
      rect(-w * 0.26 + 1, -y, 1.5, h, '#ffe78f')
      rect(-w * 0.26 - 2, -6, 12, 12, '#392d2c', 2)
      rect(-w * 0.26, -4, 8, 8, '#ffd25f', 1)
      circle(-w * 0.26 + 4, -0.5, 2, '#392d2c')
    })
  }
  function panel(s, g) {
    const { phase, streak } = s
    const lost = phase === 'lost'
    const waiting = phase === 'ready'
    const flying = phase === 'fall'
    const locked = streak > 0 && streak % 3 === 0
    rect(0, 0, 360, 53, '#121521f4')
    number(g.score, 17, 27, 28, paper, 'left')
    text('個', g.score > 9 ? 59 : 41, 29, 14, dim, 'left')
    text('3連続で固定', 224, 27, 13, paper, 'right')
    for (let a = 0; a < 3; a++) {
      const hit = locked || a < streak % 3
      rect(234 + a * 37, 21, 32, 12, hit ? (locked ? amber : jade) : '#424451', 4)
    }
    if (g.t > 165) text('あと' + Math.ceil(180 - g.t) + '秒', 315, 75, 13, night)
    rect(0, 441, 360, 99, night)
    const inZone = s.aligned && !lost && !flying
    const recent = phase === 'swing' && g.t - s.turn < 0.82
    if (lost) {
      rect(70, 169, 220, 56, '#240f15dd', 10)
      text(s.loss.def.name + 'が落ちた！', 180, 197, 22, '#ff986e', 'center', 800, 205)
    } else if (recent) {
      const t = g.t - s.turn
      c.save()
      c.globalAlpha = clamp(5 * (0.82 - t))
      const message = s.streak
        ? s.notice + (s.streak > 1 && !locked ? ' ×' + s.streak : '')
        : '+1'
      text(message, 79, 28, 15, locked ? amber : jade, 'left', 800, 54)
      c.restore()
    }
    text(
      lost
        ? '荷台から落ちると終了'
        : waiting
          ? '荷物を荷台に積もう'
          : flying
            ? s.next.name + '　落下中'
            : s.next.name +
              '　' +
              (streak % 3 === 2 ? 'あと1回で固定！' : '緑の目印をねらおう'),
      180,
      459,
      14,
      streak % 3 === 2 ? amber : paper,
    )
    const k = waiting ? vermilion : inZone ? jade : flying || lost ? '#222c36' : '#cb3e27'
    rect(16, 477, 328, 49, k, 7)
    text(
      lost
        ? '積載終了'
        : flying
          ? '着地まで待とう'
          : inZone && !waiting
            ? '今、タップ！'
            : 'タップで落とす',
      180,
      501,
      20,
      !waiting && inZone ? night : paper,
    )
    if (waiting) {
      const t = reduced ? 0.5 : ((g.uiTime ?? g.t) * 1.25) % 1
      circle(48, 501, 7, paper)
      c.beginPath()
      c.arc(48, 501, 9 + 8 * t, 0, 2 * PI)
      c.lineWidth = 2
      c.strokeStyle = 'rgba(255,255,255,' + (1 - t) + ')'
      c.stroke()
    }
  }
  return {
    ready,
    images,
    render(g, round) {
      const s = round.view
      coastalTown(s, g)
      c.save()
      c.beginPath()
      c.rect(0, 0, 360, 441)
      c.clip()
      const impact = g.t - (s.effects.at(-1)?.t ?? -1)
      const knock = reduced ? 0 : sin(impact * 46) * max(0, 1 - impact * 6) * 3
      c.translate(180, 399 + s.camera + knock)
      c.scale(s.zoom, s.zoom)
      c.translate(-180, -399)
      truck(s)
      for (const p of s.cargo) {
        item(p.def, p.x, p.y, p.angle)
        if (p.def.ball && p.aligned)
          place(p.x, p.y, p.angle, () => {
            const w = p.def.w
            for (const k of [-1, 1]) {
              rect(-w / 2 + 2, k * (w / 2 - 4) - 4, w - 4, 8, '#56351f', 2)
              rect(-w / 2 + 3, k * (w / 2 - 4) - 3, w - 6, 5, '#f4c676', 1)
            }
          })
        if (p.locked) strap(p)
      }
      if (s.phase === 'swing' || s.phase === 'ready') crane(s)
      if (s.phase === 'lost') glow(s.loss.x, s.loss.y, 72, '#ff412799')
      particles(g, s)
      c.restore()
      panel(s, g)
    },
  }
}
