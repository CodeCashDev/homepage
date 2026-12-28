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
} from './paint.js?v=6'
import { pedestalY, acceleration } from './guard.js?v=6'
const gold = '#ffcd70',
  red = '#ff8864'

export function createView(c, reduced = false, assets) {
  const { images, ready } = assets
    ? { images: assets, ready: Promise.resolve() }
    : loadArt('guard', 'vase')
  const {
    text,
    number,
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
  function bell(s, g) {
    const bell = s.bell
    const d = g.t - (s.events.find((p) => p.kind === 'bell')?.t ?? 0)
    place(
      bell.x,
      bell.y,
      bell.hit && !reduced ? sin(38 * d) * max(0, 1 - d) * 0.56 : 0,
      () => {
        glow(0, 0, 38, bell.hit ? '#ffdc81cb' : '#f7c05e6c')
        circle(0, 0, 18, '#f6dd97')
        circle(
          0,
          0,
          17,
          gradient(-14, -17, 17, 18, '#efbc54', '#343021', '#3c2c0f', '#dda947'),
        )
        circle(0, 0, 15, '#211c16')
        circle(0, -8, 2.6, gold)
        circle(0, -2, 7, gold)
        path(gold, [-7, -1, -9, 5, 9, 5, 7, -1])
        circle(0, 8, 2.5, gold)
        rect(-6, -3, 1, 5, '#ffedbc')
        if (bell.hit) text('+500', 0, 31, 15, gold)
        else if (s.phase === 'plan') {
          rect(-20, 21, 40, 18, '#16140fd6', 3)
          number('+500', 0, 30, 12, gold)
        }
      },
    )
  }
  function warnings(s, g) {
    c.save()
    for (const b of s.stones) {
      const points = []
      for (let k = 0; k < 14; k++) {
        const t = (k / 15) * b.seconds
        const x = b.px + b.initialX * t,
          y = b.py + b.initialY * t + acceleration * t * t * 0.5
        if (Math.hypot(x - s.x, y - pedestalY + 43) > 50) points.push(x, y)
      }
      c.setLineDash([5, 6])
      c.lineDashOffset = reduced ? 0 : -g.t * 16
      path('#ffae87cf', points, 1.45)
    }
    c.restore()
    c.save()
    c.setLineDash([3, 4])
    c.lineWidth = 1
    c.strokeStyle = '#fcdeb14f'
    c.beginPath()
    c.arc(s.x, pedestalY - 43, 54, 0, PI * 2)
    c.stroke()
    c.restore()
  }
  function stroke(s) {
    const points = s.stroke.flatMap((p) => [p.x, p.y])
    if (!points.length) return
    const cx = points.at(-2),
      cy = points.at(-1)
    const f = s.phase === 'plan'
    c.save()
    c.lineJoin = c.lineCap = 'round'
    if (s.stroke.length > 1) {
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
      for (let j = 1; j < s.stroke.length; j++) {
        const { x, y } = s.stroke[j]
        const from = s.stroke[j - 1]
        const n = Math.ceil(Math.hypot(x - from.x, y - from.y) * 0.34)
        for (let i = 0; i < n; i++) {
          const px = from.x + ((x - from.x) * i) / n + noise(i + 23) * 14 - 7
          const py = from.y + ((y - from.y) * i) / n + noise(i + 93) * 16 - 8
          circle(px, py, noise(j * 15 + i) * 1.1, '#fbd46abe')
        }
      }
    }
    if (f) {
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
  function label(s) {
    const p = s.phase === 'plan',
      done = s.phase === 'appraise'
    rect(0, 0, 360, 56, '#0a1013dc')
    rect(15, 14, 35, 29, '#a26b28', 3)
    number('0' + min(5, s.room + 1), 32, 28, 18)
    text(s.title, 60, 28, 16, paper, 'left', 750, 138)
    text('耐久', 232, 28, 12, dim, 'right')
    for (let k = 0; k < 3; k++) {
      const x = 255 + k * 23,
        col = k < 3 - s.hits ? gold : '#554e43'
      path(col, [x, 20, x + 7, 28, x, 36, x - 7, 28])
    }
    if (p) {
      number(Math.ceil(s.left), 335, 28, 18, s.left > 4 ? paper : red)
      rect(0, 55, (360 * s.left) / 14, 2, gold)
    }
    if (done) {
      const col = s.shattered ? red : s.waveHits ? amber : gold
      const message = s.shattered
        ? '国宝、粉砕'
        : s.waveHits
          ? 'ヒビが入った！'
          : s.bell.hit
            ? '金の鈴に命中！'
            : '無傷で防衛'
      rect(49, 134, 262, 115, '#111513ed', 4)
      rect(49, 134, 262, 2, col)
      text(message, 180, 170, 21, col)
      text(
        s.shattered
          ? '修復は難しそうだ…'
          : '+' + s.saved.toLocaleString('ja-JP') + '万円',
        180,
        214,
        19,
        paper,
      )
    }
    rect(0, 439, 360, 101, '#10171ff7')
    if (p) {
      const left = s.length - s.ink
      const instruction =
        s.notice ||
        (s.ink < 6
          ? '点線をさえぎるように一筆で描く'
          : left < 0.01
            ? '金の墨を使い切りました'
            : 'もう一度なぞると描き直せます')
      text(instruction, 15, 454, 12, s.notice ? red : paper, 'left', 650, 202)
      rect(231, 450, 112, 7, '#574536', 3)
      rect(231, 450, (112 * max(0, left)) / s.length, 7, gold, 3)
      key(12, 121, '消す', s.ink < 1)
      key(145, 203, '守る', s.ink < 6, true)
    } else {
      text(
        done
          ? s.shattered || s.room >= 4
            ? 'タップで結果へ'
            : 'タップで次の部屋へ'
          : '反射　' + s.strikes + ' / ' + s.stones.length,
        180,
        470,
        15,
        paper,
      )
      text(
        s.bonus
          ? '鈴のボーナス ＋500万円'
          : '防いだ石　' + s.defended + '個　　金の鈴　' + s.bells + '回',
        180,
        506,
        13,
        gold,
      )
    }
  }
  return {
    images,
    ready,
    render(g, round) {
      const s = round.view,
        plan = s.phase === 'plan'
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
      bell(s, g)
      if (plan) warnings(s, g)
      stroke(s)
      for (const b of s.stones) if (!b.gone && s.phase !== 'appraise') stone(b, g, plan)
      sparks(s, g)
      label(s)
    },
  }
}
