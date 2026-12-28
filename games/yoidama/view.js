import {
  launchPoints,
  LEFT,
  RIGHT,
  LINE,
  FLOOR,
  FUSE,
  HANDS,
} from './model.js?v=7'
import { sound } from './sound.js'
const TAU = Math.PI * 2,
  { sin, cos, min, max, PI } = Math
const colors = [
  '#ffba28',
  '#20c9ff',
  '#ff4268',
  '#23e59b',
  '#bd73ff',
  '#ff6c25',
  '#467bff',
  '#ffefa3',
]
const shadows = [
  '#8e3800',
  '#003ca4',
  '#a10632',
  '#006747',
  '#5305aa',
  '#ac1700',
  '#111076',
  '#bc6922',
]
const shine = [
  '#fffcb0',
  '#c4ffff',
  '#ffdfa6',
  '#c5ffc4',
  '#ffd6ff',
  '#ffe797',
  '#aaf8ff',
  '#ffffff',
]
const gold = '#ffda93',
  paper = '#fffaeb'
const cache = []
function ballSprite(k) {
  if (cache[k]) return cache[k]
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 256
  const ctx = sprite.getContext('2d')
  ctx.translate(128, 128)
  const disc = (x, y, r, col) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fillStyle = col
    ctx.fill()
  }
  const grad = ctx.createRadialGradient(17, 74, 1, 0, 0, 121)
  for (const [at, col] of [
    [0, shine[k]],
    [0.3, colors[k]],
    [0.66, shadows[k]],
    [0.88, shadows[k]],
    [0.96, colors[k]],
    [1, shine[k]],
  ])
    grad.addColorStop(at, col)
  disc(0, 0, 124, '#050a22')
  disc(0, 0, 121, grad)
  ctx.save()
  ctx.beginPath()
  ctx.arc(0, 0, 119, 0, TAU)
  ctx.clip()
  const light = ctx.createLinearGradient(0, -121, 0, 40)
  light.addColorStop(0, '#ffffffad')
  light.addColorStop(0.27, colors[k] + 'ac')
  light.addColorStop(0.8, '#ffffff00')
  disc(0, 0, 120, light)
  ctx.lineCap = 'round'
  const petals = [4, 6, 5, 8, 10, 12, 16, 24][k]
  for (let i = 0; i < petals; i++) {
    ctx.save()
    ctx.rotate((i * TAU) / petals)
    const size = k === 0 ? 11 : k < 3 ? 8 : k < 6 ? 5 : 3
    ctx.beginPath()
    ctx.moveTo(0, -4)
    ctx.quadraticCurveTo(-size * 1.8, -75, 0, -78)
    ctx.quadraticCurveTo(size * 1.8, -75, 0, -4)
    ctx.fillStyle = shine[k]
    ctx.fill()
    disc(0, -87, size * 0.66, paper)
    if (k > 2) {
      ctx.rotate(PI / petals)
      for (let j = 0; j < 4; j++)
        disc(0, -26 - j * 14, 3.4 - j * 0.5, colors[k])
    }
    ctx.restore()
  }
  disc(0, 0, 12, paper)
  for (let j = 0; j < 30; j++) {
    const a = j * 2.4,
      rad = 48 + ((j * 89) % 61)
    disc(rad * sin(a), rad * cos(a), 1 + (j % 3), '#ffffff82')
  }
  ctx.restore()
  cache[k] = sprite
  return sprite
}
export function paintOrb(c, x, y, k, r, angle = 0) {
  c.save()
  c.translate(x, y)
  c.save()
  c.rotate(angle)
  c.drawImage(ballSprite(k), -r * 1.04, -r * 1.04, 2.08 * r, 2.08 * r)
  c.restore()
  c.scale(r / 100, r / 100)
  c.fillStyle = '#ffffffd9'
  c.beginPath()
  c.ellipse(-43, -64, 27, 11, -0.57, 0, TAU)
  c.fill()
  c.beginPath()
  c.arc(-72, -36, 6, 0, TAU)
  c.fill()
  c.strokeStyle = '#fffcebb5'
  c.lineWidth = 4
  c.beginPath()
  c.arc(0, 0, 90, 0.16, 1.27)
  c.stroke()
  c.restore()
}
export function createView(c, collect = () => {}) {
  const bg = document.querySelector('#river')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const effects = [],
    launches = [],
    petals = []
  let notice = null,
    lastVoice = -1,
    bump = 0,
    last = -1
  function text(t, x, y, size, color = paper, weight = 700) {
    c.font = weight + ' ' + size + 'px jp, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(t, x, y)
  }
  function rect(x, y, w, h, r, fill, stroke, width = 1) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (stroke) {
      c.lineWidth = width
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function line(x, y, u, v, width, color) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  function circle(x, y, r, color) {
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.fillStyle = color
    c.fill()
  }
  function say(t, time, duration = 1.15) {
    notice = { t, start: time, end: time + duration }
  }
  function bloom(x, y, k, t, big) {
    const count = reduced ? 15 : big ? (k === 7 ? 168 : 96) : 25
    for (let i = 0; i < count; i++) {
      const ring = i % 3,
        a = (i * TAU) / count + (ring === 1 ? 0.06 : 0)
      const shape = [
        1,
        0.87 + 0.12 * cos(6 * a),
        0.76 + 0.23 * sin(5 * a),
        0.91 + 0.09 * sin(8 * a),
        0.77 + 0.22 * cos(10 * a),
        0.78 + 0.2 * sin(12 * a),
        0.92 + 0.08 * cos(16 * a),
        1,
      ][k]
      const speed =
        (big ? (k === 7 ? 145 : 99) * shape : 49) *
        [1, 0.68, 0.42][ring] *
        (0.96 + 0.08 * Math.random())
      petals.push({
        x,
        y,
        t,
        dx: sin(a) * speed,
        dy: cos(a) * speed,
        color: ring === 2 ? gold : colors[k],
        life: (big ? 1.16 : 0.59) * (0.8 + Math.random() * 0.35),
        big,
      })
    }
    if (petals.length > 550) petals.splice(0, petals.length - 550)
  }
  function rocket(e, t, i = 0) {
    launches.push({
      x: e.x,
      y: e.y,
      tx: 70 + ((e.x * 2 + 95 * i + e.level * 23) % 210),
      ty: 49 + ((i * 23 + e.level * 19) % 66),
      t,
      k: e.level,
    })
    if (t - lastVoice > 0.18) {
      sound('rocket')
      lastVoice = t
    }
  }
  function process(r, t) {
    for (const e of r.events.splice(0)) {
      const { x, y, level: k, kind, count, points } = e
      if (kind !== 'rocket') sound(kind, count)
      if (kind === 'merge') {
        bloom(x, y, k, t, false)
        effects.push({ x, y, t, points })
        if (k >= 4 && k < 7) rocket(e, t)
        if (count > 1) say(count + ' 連鎖　×' + Math.min(count, 5), t)
        if (k === 7) say('大輪完成　＋5,000', t, 1.9)
      }
      if (kind === 'tip')
        say(
          k === 0
            ? 'あと ' + count + ' 回の合体で点火'
            : k === 1
              ? '玉を選ぶか、点火を解除'
              : k === 3
                ? '次も同じ色です'
                : '入れ替えは毎回1度',
          t,
        )
      if (kind === 'arm' && r.view.fire) say('花火にする玉をタップ', t)
      if (kind === 'rocket') {
        collect(k)
        rocket(e, t, launches.length)
        if (k === 7) {
          rocket({ ...e, level: 2 }, t + 0.19, 1)
          rocket({ ...e, level: 1 }, t + 0.34, 2)
        }
      }
      if (kind === 'launch' || kind === 'order')
        say(
          (kind === 'order' ? 'お題達成！ 3倍' : '打ち上げ') +
            '　＋' +
            points.toLocaleString('ja-JP'),
          t,
          1.7,
        )
      if (kind === 'finale')
        for (let i = 0; i < 6; i++)
          rocket({ x: 60 + i * 45, y: 390, level: i + 1 }, t + i * 0.23, i)
      if (kind === 'over') say('ここまで！', t)
    }
  }
  function fireworks(t) {
    for (let i = launches.length - 1; i >= 0; i--) {
      const q = launches[i],
        f = (t - q.t) / 0.52
      if (f < 0) continue
      if (f >= 1) {
        bloom(q.tx, q.ty, q.k, t, true)
        if (t - lastVoice > 0.1) {
          sound('burst')
          lastVoice = t
        }
        bump = t + 0.18
        launches.splice(i, 1)
        continue
      }
      const x = q.x + (q.tx - q.x) * f,
        y = q.ty + (q.y - q.ty) * (1 - f) ** 2
      line(x, y, x - (6 * (q.tx - q.x)) / 100, y + 23, 2, '#ffd077bb')
      circle(x, y, 3, paper)
    }
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (let i = petals.length - 1; i >= 0; i--) {
      const q = petals[i],
        a = (t - q.t) / q.life
      if (a >= 1) {
        petals.splice(i, 1)
        continue
      }
      const stretch = 1 - (1 - a) ** 2,
        fall = (q.big ? 49 : 22) * a * a
      const x = q.x + q.dx * stretch,
        y = q.y + q.dy * stretch + fall
      c.globalAlpha = (1 - a ** 2) * 0.84
      line(
        x,
        y,
        x - q.dx * 0.1 * (1 - a),
        y - q.dy * 0.1 * (1 - a) - fall * 0.11,
        1.35,
        q.color,
      )
      circle(x, y, (q.big ? 2 : 1.4) * (1 - a * 0.56), q.color)
      circle(x, y, 0.75, paper)
    }
    c.restore()
    for (let i = effects.length - 1; i >= 0; i--) {
      const q = effects[i],
        a = t - q.t
      if (a > 0.78) {
        effects.splice(i, 1)
        continue
      }
      c.save()
      c.globalAlpha = min(1, (0.78 - a) * 4)
      c.shadowColor = '#070815'
      c.shadowBlur = 5
      text(
        '+' + q.points,
        min(319, max(41, q.x)),
        q.y - 24 - 42 * a,
        18,
        gold,
        900,
      )
      c.restore()
    }
  }
  function draw(g, r, hover) {
    const t = g.t,
      v = r.view,
      shot = r.shot()
    if (t < last) {
      notice = null
      launches.length = petals.length = effects.length = 0
      lastVoice = -1
      bump = 0
    }
    last = t
    process(r, t)
    c.fillStyle = '#0a1733'
    c.fillRect(0, 0, 360, 540)
    if (bg.naturalWidth) c.drawImage(bg, -36, 0, 432, 540)
    const danger = v.overflow / 300
    const border = c.createLinearGradient(0, 110, 0, 449)
    border.addColorStop(0, '#ffc979')
    border.addColorStop(0.35, '#8a4826')
    border.addColorStop(0.76, '#ffcf88')
    border.addColorStop(1, '#602d16')
    rect(12, 116, 336, 335, 26, '#070f23b5', border, 3)
    rect(18, 121, 324, 320, 20, '#0813285e', '#ffe2a48c', 1)
    rect(23, 126, 314, 308, 17, null, '#ffda9022', 2)
    if (!reduced && t < bump) {
      c.fillStyle = 'rgba(255,207,133,' + (bump - t) * 0.86 + ')'
      c.fillRect(0, 0, 360, 540)
    }
    c.save()
    c.setLineDash([4, 5])
    line(
      23,
      LINE,
      337,
      LINE,
      danger ? 2 : 1.2,
      danger ? '#ff4839' : '#ff8879b0',
    )
    c.restore()
    if (danger) line(23, LINE, 23 + 314 * danger, LINE, 4, '#ff4839')
    // Landing point under the finger. The prediction ends at the first contact.
    if (!v.drag && hover != null)
      shot.x = min(RIGHT - shot.r, max(LEFT + shot.r, hover))
    if (v.ready && !v.fire && v.turn < HANDS && !v.stop) {
      let h = FLOOR - shot.r
      for (const b of r.balls) {
        const d = shot.r + b.r,
          dx = shot.x - b.x
        if (Math.abs(dx) < d) h = min(h, b.y - Math.sqrt(d * d - dx * dx))
      }
      if (h > shot.y + shot.r) {
        c.save()
        c.setLineDash([2, 6])
        line(shot.x, shot.y + shot.r, shot.x, h, 1.3, '#ffe9c994')
        c.restore()
        circle(shot.x, h, shot.r, colors[shot.k] + '30')
        c.strokeStyle = shine[shot.k] + 'b0'
        c.lineWidth = 1
        c.stroke()
      }
    }
    for (const b of r.balls) {
      const f = t - b.created
      const radius =
        b.r *
        (1 +
          (f < 0.26 && !reduced
            ? sin((f * PI) / 0.13) * 0.14 * (1 - f / 0.26)
            : 0))
      if (v.fire) circle(b.x, b.y, radius + 1.6, shine[b.k])
      paintOrb(c, b.x, b.y, b.k, radius, b.angle)
    }
    if (!v.stop && !v.fire && v.ready && v.turn < HANDS) {
      c.save()
      c.shadowColor = colors[shot.k]
      c.shadowBlur = 14
      paintOrb(c, shot.x, shot.y, shot.k, shot.r)
      c.restore()
    }
    // Color progression along the brass base.
    rect(58, 435, 244, 22, 11, '#081528', '#e9be79', 1)
    for (let i = 0; i < 8; i++) {
      paintOrb(c, 81 + i * 28, 446, i, 6 + i * 0.5)
      if (i < 7) text('›', 95 + i * 28, 445, 10, gold)
    }
    rect(15, 470, 135, 54, 15, '#08172af5', v.swapped ? '#74798a' : gold, 1.2)
    paintOrb(c, 43, 497, r.queue[1], 17)
    text(
      v.swapped ? '次の玉' : '入れ替え',
      102,
      495,
      15,
      v.swapped ? '#bbc6d7' : paper,
    )
    const armed = v.charge >= FUSE
    rect(
      159,
      470,
      186,
      54,
      15,
      armed ? gold : '#0a162bec',
      armed ? '#fff9c8' : '#c29467',
      1.2,
    )
    text(
      v.fire
        ? '点火を取り消す'
        : armed
          ? '打ち上げる'
          : '打ち上げ　' + v.charge + ' / ' + FUSE,
      252,
      490,
      15,
      armed ? '#442414' : paper,
      800,
    )
    for (let i = 0; i < FUSE; i++)
      rect(
        184 + i * 15.5,
        506,
        12,
        5,
        2,
        i < v.charge ? (armed ? '#a2542a' : gold) : '#455069',
      )
    fireworks(t)
    if (v.fire && !g.legacy) {
      const groups = Array(7).fill(0)
      for (const b of r.balls) groups[b.k]++
      groups.forEach((count, k) => {
        const x = 36 + 48 * k,
          hit = v.goal === k
        rect(
          x - 23,
          65,
          46,
          60,
          10,
          '#07172df9',
          hit ? gold : '#5b6781',
          hit ? 2 : 1,
        )
        c.save()
        if (!count) c.globalAlpha = 0.25
        paintOrb(c, x, 85, k, 14)
        c.restore()
        text(
          count ? '+' + launchPoints(k, count, v.goal) : '—',
          x,
          111,
          11,
          hit ? gold : paper,
        )
      })
    }
    rect(9, 10, 84, 45, 14, '#07172ddd', '#ffd89566')
    text('お題', 33, 24, 11, paper)
    text('×3', 33, 40, 14, gold)
    paintOrb(c, 67, 32, v.goal, 16)
    rect(269, 10, 82, 45, 14, '#07172ddd', '#ffd89566')
    text('あと', 291, 32, 11)
    text(HANDS - v.turn, 324, 31, 19, gold)
    const headline = v.stop
      ? ''
      : danger
        ? 'あふれるまで ' + ((1 - danger) * 2.5).toFixed(1) + '秒'
        : v.fire
          ? g.legacy
            ? '玉をタップして点火'
            : '色を選んで打ち上げ'
          : notice && notice.end >= t
            ? notice.t
            : v.turn === 0
              ? '左右に動かして離す'
              : v.turn === 1
                ? '同じ玉が触れると合体'
                : armed
                  ? '打ち上げ可能'
                  : v.turn < 5
                    ? '合体で火薬をためよう'
                    : ''
    if (headline) {
      c.save()
      c.shadowColor = '#030712'
      c.shadowBlur = 8
      text(
        headline,
        180,
        33,
        headline.length > 11 ? 12 : 15,
        danger ? '#ff9484' : gold,
        800,
      )
      c.restore()
    }
    if (v.turn === 0 && shot.k === 0 && !v.drag && t < 7) {
      const pulse = g.reduced?0:sin((g.uiTime??t) * 4) * 2
      c.save()
      c.strokeStyle = gold
      c.lineWidth = 1.5
      c.beginPath()
      c.arc(102, 421, 20 + pulse, 0, TAU)
      c.stroke()
      text('▼', 102, 383 + pulse, 12, gold)
      c.restore()
    }
  }
  return draw
}
