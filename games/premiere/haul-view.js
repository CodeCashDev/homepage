import {
  paint,
  loadArt,
  paper,
  amber,
  dim,
  vermilion,
  jade,
  night,
  yen,
  min,
  max,
  floor,
  round,
  abs,
  sin,
  PI,
  clamp,
  noise,
} from './paint.js?v=6'
import { floorY, destination } from './haul.js?v=6'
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
  const {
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
  } = paint(c)
  const road = 399
  function coastalTown(s, g) {
    const scroll = s.travel
    rect(0, 0, 360, 540, night)
    image(images.haul, -193 - s.route * 101, -36, 692, 465)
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
    // The road crown is drawn relative to the same simulated crest as the deck.
    for (const b of s.bumps) {
      const x = 180 + (b.x - s.distance) * 2.85
      if (x > 445 || x < -85) continue
      const h = b.h * 13
      path('#2b2531', [
        x - 82,
        402,
        x - 28,
        399 - h,
        x + 28,
        399 - h,
        x + 82,
        402,
        x + 82,
        410,
        x - 82,
        410,
      ])
      for (let j = 0; j < 7; j++) {
        const u = x - 75 + j * 23
        path('#e7ad55', [
          u,
          407,
          u + 8,
          407,
          u + 20,
          399 - h * max(0, 1 - abs(j - 3) * 0.36),
          u + 12,
          399 - h * max(0, 1 - abs(j - 3) * 0.36),
        ])
      }
    }
    const finish = 180 + (destination - s.distance) * 2.85
    if (finish < 415) {
      rect(finish - 2, 130, 4, 234, '#24222d')
      rect(finish - 62, 136, 62, 39, paper)
      for (let j = 0; j < 24; j++)
        if ((j + floor(j / 6)) % 2)
          rect(
            finish - 62 + (j % 6) * 10.3,
            136 + floor(j / 6) * 9.7,
            10.5,
            9.8,
            '#191c21',
          )
    }
    circle(180, road + 1, 144, '#1c1223af', 9)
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
    place(180, floorY + s.lift, s.tilt, () => {
      image(images.truck, -135, -60, 273, 102)
      if (!s.travel) return
      for (const x of [-73, 88]) {
        place(x, 24, s.travel / 17, () => {
          c.beginPath()
          c.arc(0, 0, 16.7, 0, PI * 2)
          c.clip()
          // Spin only the hubs inside the fixed wheel arches.
          image(images.truck, -135 - x, -84, 273, 102)
        })
      }
      if (s.damping) {
        circle(-133, 10, 2.9, '#ff4525')
        glow(-133, 10, 15, '#ff381dd8')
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
        if (p.type === 'bump' || p.type === 'soft') {
          circle((j % 2 ? 107 : 268) - t * 108 - j, 393 - t * 26, 5 + t * 13, '#ffd5a525')
        } else {
          place(x, y, j + t * 8, () =>
            rect(-2, 0, 5 * strength, max(0.2, 2 - t * 3), j % 2 ? '#ffffc6' : '#ffba46'),
          )
        }
      }
    }
  }
  function loading(g, s) {
    const d = s.next
    const canDrop = s.valid
    const top = s.y + s.h / 2
    if (g.t >= s.blockUntil) {
      if (canDrop) {
        const bottom = s.drop
        rect(s.x - s.w / 2, top, s.w, bottom - top, '#fffbce1f')
        c.setLineDash([5, 5])
        for (const x of [s.x - s.w / 2, s.x + s.w / 2])
          line(x, top, x, bottom, '#fff9dfe0', 1.5)
        c.setLineDash([])
        rect(s.x - s.w / 2, bottom - 3, s.w, 3, '#fff7cd')
      }
      c.save()
      c.globalAlpha = canDrop ? clamp((g.t - s.blockUntil) * 6 + 0.32, 0.32, 1) : 0.47
      item(d, s.x, s.y, s.rotated ? -PI / 2 : 0)
      c.restore()
      if (!canDrop) {
        line(s.x - 10, s.y - 10, s.x + 10, s.y + 10, '#cc2919', 4)
        line(s.x + 10, s.y - 10, s.x - 10, s.y + 10, '#cc2919', 4)
      }
    }
    rect(0, 0, 360, 55, '#131c27f2')
    tag('LOAD', 15, 15, 10, amber)
    number(s.index + 1 + ' / 9', 15, 35, 18, paper, 'left')
    rect(68, 11, 1, 32, '#43515e')
    text(d.name, 82, 27, 16, paper, 'left', 800, 105)
    text(yen(d.value), 261, 28, 15, amber, 'right', 700, 75)
    rect(275, 11, 1, 32, '#43515e')
    number(Math.ceil(s.left), 320, 26, 21, s.left < 10 ? '#ff9570' : paper, 'right')
    text('秒', 326, 31, 12, dim, 'left')
    rect(0, 54, (360 * s.left) / s.loadTime, 2, s.left < 10 ? vermilion : amber)
    rect(0, 419, 360, 121, '#10171ff8')
    const help =
      s.notice ||
      (!canDrop
        ? '空いている場所に動かそう'
        : s.index === 0
          ? '左右に動かして、離すと落下'
          : '左右に動かす　離して落とす')
    const future = s.queue[s.index + 1]
    text(help, 16, 445, 13, s.notice || !canDrop ? amber : paper, 'left', 700, 238)
    if (future) {
      tag('NEXT', 295, 445, 11, dim, 'right')
      item(future, 322, 445, 0, min(42 / future.w, 32 / future.h))
    }
    key(12, 98, '回転', !!d.ball)
    key(119, 96, s.passed ? '使用済み' : 'パス 1', s.passed)
    key(224, 124, '出発　→', !s.cargo.length, true)
  }
  function route(g, s) {
    const marker = 19 + 322 * s.route
    const nearest = s.bumps.find((b) => b.x > s.distance - 13)
    const ahead = nearest ? nearest.x - s.distance : Infinity
    const approaching = ahead < 96
    rect(0, 0, 360, 76, '#111b26ed')
    text('積荷 ' + s.cargo.length + '個', 16, 21, 14, paper, 'left')
    text('到着まで', 280, 21, 12, dim, 'right')
    number(max(0, round(destination - s.distance)), 322, 21, 19, paper, 'right')
    tag('m', 326, 24, 12)
    rect(19, 51, 322, 4, '#3f4c5a', 2)
    rect(19, 51, marker - 19, 4, jade, 2)
    for (const b of s.bumps) {
      const x = 19 + (b.x / destination) * 322
      const color = b.hit ? (b.soft ? jade : '#ff7953') : amber
      path(color, [x - 8, 60, x, 43, x + 8, 60])
      tag('!', x, 54, 12, night, 'center')
    }
    circle(marker, 53, 6, paper)
    rect(0, 416, 360, 124, '#10171ff8')
    if (s.phase === 'drive') {
      const warning = s.damping
        ? '減速中'
        : !s.damper
          ? 'ブレーキを使い切った'
          : approaching
            ? ahead > 48
              ? '段差まで ' + round(ahead) + ' m'
              : '今、長押し！'
            : '段差の手前で長押し'
      if (s.notice || approaching) {
        const col = s.notice ? '#1a1a25ec' : s.damping ? '#0c433bea' : '#9e341bea'
        const t =
          s.notice ||
          (s.damping ? '減速中' : ahead > 50 ? 'この先　段差あり' : '段差注意！')
        rect(72, 86, 216, 38, col, 4)
        text(t, 180, 104, 16, paper, 'center', 800, 200)
      }
      text(
        warning,
        14,
        443,
        14,
        approaching && !s.damping ? amber : paper,
        'left',
        700,
        203,
      )
      const levels = ['#ff7b61', amber, jade]
      const f = s.damper / 3.5
      rect(238, 437, 107, 9, '#3f4d59', 3)
      rect(238, 437, 107 * f, 9, levels[f > 0.5 ? 2 : f > 0.18 ? 1 : 0], 3)
      key(
        12,
        336,
        '長押しで減速　残り ' + s.damper.toFixed(1) + ' 秒',
        !s.damper,
        !s.damping,
      )
    } else {
      const start = s.phase === 'start'
      text(start ? 'まもなく出発' : '到着！', 180, 452, 20, amber)
      text(
        start
          ? '段差の手前で長押しして減速しよう'
          : '残った荷物　' + s.cargo.length + '個',
        180,
        496,
        15,
        paper,
      )
    }
  }
  return {
    images,
    ready,
    render(g, round) {
      const s = round.view
      coastalTown(s, g)
      truck(s)
      for (const piece of s.cargo) item(piece.def, piece.x, piece.y, piece.angle)
      particles(g, s)
      if (s.phase === 'load') loading(g, s)
      else route(g, s)
    },
  }
}
