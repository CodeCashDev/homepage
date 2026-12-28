import {
  paint,
  loadArt,
  paper,
  amber,
  dim,
  night,
  min,
  max,
  sin,
  cos,
  PI,
  noise,
} from './paint.js?v=7'
import { pedestalY } from './guard.js?v=8'
const gold = '#ffcd70',
  red = '#ff8864'

export function createView(c, reduced = false, assets) {
  const { images, ready } = assets
    ? { images: assets, ready: Promise.resolve() }
    : loadArt('guard', 'vase')
  const { text, number, rect, circle, path, line, gradient, darken, glow, place, image } =
    paint(c)
  function plinth(s, g) {
    const x = s.x,
      y = pedestalY
    const t = g.t - s.flash
    const shock = s.hits && t < 0.42 && !reduced ? (1 - t / 0.42) * sin(t * 46) * 3 : 0
    rect(
      x - 58,
      y,
      116,
      55,
      gradient(
        x - 58,
        0,
        x + 58,
        0,
        '#201f1a',
        '#54422e',
        '#241e19',
        '#17161a',
        '#34271b',
        '#786345',
      ),
    )
    path('#352b23', [x - 64, y + 4, x + 64, y + 4, x + 57, y + 18, x - 57, y + 18])
    rect(
      x - 64,
      y - 1,
      128,
      7,
      gradient(x - 64, 0, x + 64, 0, '#867249', '#e7ab56', '#f2daa8', '#795434'),
    )
    rect(x - 57, y + 16, 114, 2, '#95744c')
    circle(x, y - 1, 45, '#110d0bee', 3)
    glow(x, y - 40, 95, '#ffc3793d')
    const vase = () => image(images.vase, -44, -46, 88, 92)
    if (!s.shattered) {
      place(x + shock * 0.3, y - 46, shock * 0.025, () => {
        vase()
        function crack(points) {
          path('#38261b', points, 2.6)
          path('#efb952', points, 0.89)
        }
        if (s.hits) {
          crack([-16, -36, -9, -22, -13, -16, -2, -5, -6, 6, 2, 13, -3, 30])
          crack([-2, -5, 10, -9, 25, -1])
          crack([-6, 6, -25, 3, -31, 9])
        }
        if (s.hits > 1) {
          crack([22, -26, 20, -18, 26, -14, 18, -3, 22, 12, 11, 26, 14, 39])
          crack([22, 12, 31, 10, 40, 14])
          crack([11, 26, 6, 18, -3, 25, -13, 20, -23, 26])
        }
      })
    } else {
      // Each porcelain shard keeps its portion of the painted crane.
      for (let i = 0; i < 20; i++) {
        const a = (i * PI) / 10,
          b = ((i + 1) * PI) / 10,
          f = 1 + noise(i)
        const u = reduced ? 0.49 : min(t, 0.48 + 0.21 * noise(i + 8))
        const dx = cos(a) * u * (70 + noise(i + 12) * 95)
        const dy = min(38, (sin(a) * 79 - 180 * f) * u + 678 * u * u)
        place(x + dx, y - 46 + dy, u * (noise(i + 24) - 0.5) * 13, () => {
          path('#e6c587', [0, 0, cos(a) * 41, sin(a) * 41, cos(b) * 41, sin(b) * 41])
          c.clip()
          vase()
        })
      }
    }
  }
  function stone(b, g, plan) {
    const { x, y, r } = b
    place(x, y, b.angle, () => {
      const sides = 9
      const points = []
      for (let j = 0; j < sides; j++) {
        const a = (j * 2 * PI) / sides,
          l = r * (0.89 + noise(j + b.px) * 0.22)
        points.push(cos(a) * l, sin(a) * l)
      }
      glow(0, 0, 2.1 * r, plan ? '#ff794d44' : '#ffba5355')
      path('#d9ad7d', points)
      c.scale(0.95, 0.95)
      path(gradient(-r, -r, r, r, '#9c9487', '#5b5855', '#272732', '#16181f'), points)
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides
        path(j % 2 ? '#190f0d35' : '#efd4a414', [
          points[j * 2],
          points[j * 2 + 1],
          points[k * 2],
          points[k * 2 + 1],
          2,
          -4,
        ])
      }
      path(
        '#fff1cc66',
        [points[8], points[9], points[10], points[11], points[12], points[13]],
        1.4,
      )
      path('#2f2a26', [-r * 0.5, -2, 3, -5, 5, r * 0.45], 1.05)
    })
  }
  function stroke(l, g) {
    const points = l.points.flatMap((p) => [p.x, p.y])
    if (!points.length) return
    const cx = points.at(-2),
      cy = points.at(-1)
    c.save()
    c.globalAlpha = min(1, max(0, (l.until - g.t) * 4.4))
    c.lineJoin = c.lineCap = 'round'
    if (l.points.length > 1) {
      path('#c36c1252', points, 15)
      path('#eaa2347e', points, 10)
      path(
        gradient(
          30,
          200,
          290,
          310,
          '#e19f36',
          '#fff4c2',
          '#f4aa28',
          '#ffda6a',
          '#efdba0',
        ),
        points,
        6,
      )
      path('#fff7d8', points, 1.83)
      for (let j = 1; j < l.points.length; j++) {
        const { x, y } = l.points[j]
        const from = l.points[j - 1]
        const n = Math.ceil(Math.hypot(x - from.x, y - from.y) * 0.34)
        for (let i = 0; i < n; i++) {
          const px = from.x + ((x - from.x) * i) / n + noise(i + 23) * 14 - 7
          const py = from.y + ((y - from.y) * i) / n + noise(i + 93) * 16 - 8
          circle(px, py, noise(j * 15 + i) * 1.1, '#fbd46abe')
        }
      }
    }
    if (l.until > g.t) {
      glow(cx, cy, 21, '#ffdc9fb3')
      circle(cx, cy, 4, '#fff9cc')
    }
    c.restore()
  }
  function sparks(s, g) {
    if (reduced) return
    for (const e of s.events) {
      const t = g.t - e.t
      if (t > 0.8 || e.kind === 'ink') continue
      const cracked = e.kind === 'crack' || e.kind === 'break'
      const strength = e.kind === 'break' ? 1.75 : e.scale
      if (t < 0.21)
        glow(e.x, e.y, 100 * (1 - t * 3) * strength, cracked ? '#ff6b32bd' : '#ffce71ed')
      for (let k = 0; k < 28; k++) {
        const a = k * 1.71,
          d = (90 + noise(k + 17) * 113) * strength
        const f = 1 - t / 0.8,
          x = e.x + cos(a) * d * t,
          y = e.y + sin(a) * d * t + 193 * t * t
        line(
          x,
          y,
          x + cos(a) * f * 4,
          y + sin(a) * f * 4,
          k % 3 ? gold : paper,
          0.15 + f * noise(k + 31) * 2,
        )
      }
    }
  }
  function shield(s, g) {
    if (g.t >= s.shield) return
    const t = s.shield - g.t
    const a = reduced ? 0 : sin(t * 10)
    glow(s.x, 372, 125, '#ffb73159')
    c.save()
    c.globalAlpha = min(1, t * 4)
    c.beginPath()
    c.arc(s.x, 372, 89 + a * 1.6, 0, 2 * PI)
    c.strokeStyle = gold
    c.lineWidth = 4 + a
    c.stroke()
    c.setLineDash([2, 6])
    c.beginPath()
    c.arc(s.x, 372, 81, -t * 0.8, 2 * PI - t * 0.8)
    c.strokeStyle = paper
    c.lineWidth = 1.4
    c.stroke()
    c.restore()
  }
  function trail(b, s) {
    if (b.away) return
    c.save()
    const { x, y, vx, vy, r } = b
    const angle = Math.atan2(vy, vx)
    const a = cos(angle),
      d = sin(angle)
    const pathColor = '#ff997d'
    c.setLineDash([4, 7])
    line(x, y, s.x - a * 55, 372 - d * 55, '#ffd69b80', 1.35)
    c.setLineDash([])
    place(x, y, angle, () => {
      path(gradient(-65, 0, 0, 0, '#ff6d1900', '#ff620048', '#ff6039'), [
        -76,
        -2,
        -3,
        -r,
        -2,
        r,
      ])
      path(pathColor, [r + 5, -6, r + 12, 0, r + 5, 6], 2)
    })
    c.restore()
  }
  function hint(g, s) {
    const a = reduced ? 0.84 : min(1, ((g.uiTime ?? g.t) % 1.55) / 1.14)
    const x = 82 + 196 * a
    rect(71, 170, 218, 42, '#100d0ddd', 6)
    text(s.short ? '指を横にすべらせよう' : '石の下に線を引こう', 180, 191, 17, paper)
    c.save()
    c.lineCap = 'round'
    c.setLineDash([6, 9])
    line(82, 247, 278, 247, '#ffefd0ce', 3)
    c.setLineDash([])
    line(82, 247, x, 247, '#ffbd57', 7)
    line(82, 247, x, 247, paper, 2)
    path(paper, [268, 237, 278, 247, 268, 257], 3)
    glow(x, 247, 38, '#ffd788a8')
    circle(x, 247, 14, '#ffffff63')
    circle(x, 247, 8, paper)
    c.restore()
  }
  function sideHint(b, g) {
    const x = b.px < 180 ? 90 : 270
    // The vertical dotted guide and arrow match either shield key.
    const remaining = (b.launch - g.t) / 0.34
    const y = reduced ? 360 : 305 + 109 * min(1, 1 - remaining)
    c.save()
    c.setLineDash([5, 6])
    line(x, 305, x, 414, '#fff6d9de', 3)
    c.setLineDash([])
    path(paper, [x - 7, 406, x, 414, x + 7, 406], 2.4)
    if (remaining > 0) {
      glow(x, y, 25, '#ffbc4490')
      circle(x, y, 7, amber)
      circle(x, y, 4, paper)
    }
    c.restore()
  }
  function label(g, s) {
    rect(0, 0, 360, 54, '#100e14ed')
    number(g.score, 16, 28, 28, paper, 'left')
    text('個', g.score >= 100 ? 75 : g.score >= 10 ? 57 : 39, 30, 14, dim, 'left')
    text('国宝', 225, 27, 14, paper, 'right')
    for (let j = 0; j < 3; j++) {
      const x = 250 + 33 * j,
        col = j < 3 - s.hits ? gold : '#5d534b'
      path(col, [x - 11, 27, x, 15, x + 11, 27, x, 39])
      path('#261b1b', [x - 7, 27, x, 19, x + 7, 27, x, 35, x - 7, 27], 1.5)
    }
    if (s.shattered) {
      rect(97, 176, 166, 54, '#200c0bed', 7)
      text('国宝粉砕', 180, 203, 25, red)
    } else if (s.hits && g.t - s.flash < 0.58) {
      rect(92, 63, 176, 36, '#761c12f2', 7)
      text('ヒビが入った！', 180, 81, 16, paper)
    }
    if (g.t > 165 && !s.shattered)
      text('あと' + Math.ceil(180 - g.t) + '秒', 180, 26, 12, paper, 'right')
    for (const e of s.events) {
      if (e.kind !== 'stone') continue
      const u = g.t - e.t
      c.save()
      c.globalAlpha = min(1, (0.85 - u) * 3)
      const y = max(80, e.y - 28 - (reduced ? 0 : 46 * u))
      const x = max(32, min(328, e.x + (e.x > 180 ? -48 : 48)))
      rect(x - 22, y - 15, 44, 30, '#291e15ce', 5)
      number('+1', x, y, 20, gold)
      c.restore()
    }
    rect(0, 450, 360, 90, '#120f15f7')
    const active = s.shield > g.t
    const side = s.stones.find((b) => b.side && !b.away)
    const msg =
      s.phase === 'ready'
        ? 'なぞって石を弾く'
        : s.shattered
          ? '国宝を守れなかった'
          : active
            ? '金の盾で自動防御！'
            : side
              ? (side.px < 180 ? '左' : '右') + 'から！ 縦に引く'
              : s.streak > 1
                ? s.streak + '連続！'
                : '石の前に線を引く'
    text(msg, 180, 477, 20, active ? gold : paper)
    text(active ? '金の盾' : '5連続で金の盾', 19, 513, 13, amber, 'left')
    if (active) {
      rect(136, 508, 206, 10, '#503a22', 3)
      rect(136, 508, (206 * (s.shield - g.t)) / 1.75, 10, gold, 3)
    } else
      for (let i = 0; i < 5; i++)
        rect(136 + i * 42, 508, 38, 10, i < s.charge ? gold : '#54473e', 3)
  }
  return {
    images,
    ready,
    render(g, round) {
      const s = round.view,
        plan = s.phase === 'ready'
      rect(0, 0, 360, 540, night)
      image(images.guard, 0, -10, 360, 540)
      if (!reduced)
        for (let k = 0; k < 62; k++) {
          const y = 410 - ((noise(k) * 379 + g.t * 7) % 384)
          circle(
            noise(k + 276) * 360 + sin(g.t * 0.65 + k) * 7,
            y,
            0.42 + noise(k + 38) * 0.79,
            k % 3 ? '#ffd77d6e' : '#f4d18ddb',
          )
        }
      darken(0, 136, '#120f1080', '#130d0a00')
      plinth(s, g)
      if (!s.shattered) {
        shield(s, g)
        for (const b of s.stones) {
          trail(b, s)
          if (b.side && !b.away && s.shield <= g.t && (b.px < 180 ? b.x < 90 : b.x > 270))
            sideHint(b, g)
        }
        for (const l of s.lines) stroke(l, g)
        for (const b of s.stones) stone(b, g, plan)
        if (plan) hint(g, s)
      }
      sparks(s, g)
      label(g, s)
    },
  }
}
