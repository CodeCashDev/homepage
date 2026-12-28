import {
  paint,
  loadArt,
  paper,
  amber,
  dim,
  jade,
  vermilion,
  night,
  min,
  max,
  round,
  abs,
  PI,
  clamp,
  noise,
} from './paint.js?v=7'
import { brakeX, offset } from './brake.js?v=7'

export function createView(c, reduced = false, assets) {
  const { images, ready } = assets
    ? { images: assets, ready: Promise.resolve() }
    : loadArt('brake')
  const { text, number, rect, circle, path, line, gradient, darken, glow, place, image } =
    paint(c)
  function journey(g, s) {
    const Y = 152,
      station = s.station
    const progress = station.distance - s.left
    const distance = (z) => 286 / max(3, z + 4.25)
    image(images.brake, -29 - (16 * progress) / station.distance, 0, 428, 253)
    rect(
      0,
      0,
      360,
      155,
      gradient(
        0,
        0,
        0,
        164,
        '#0b162899',
        '#10142411',
        s.n === 2 ? '#ff987242' : '#62dae116',
      ),
    )
    const glowSky = s.n === 2 ? '#fff6b298' : '#93cdff9e'
    glow(180, 147, 54, glowSky)
    rect(
      0,
      Y,
      360,
      160,
      gradient(0, Y, 0, 303, '#536f83', '#273849', '#101a24', '#10151f'),
    )
    // All rails, platforms, sleepers, overhead wires and stop boards share
    // the same horizon and longitudinal origin.
    function quad(x1, h1, x2, h2, z1, z2, color) {
      const a = distance(z1),
        b = distance(z2)
      path(color, [
        180 + a * x1,
        Y + a * h1,
        180 + b * x1,
        Y + b * h1,
        180 + b * x2,
        Y + b * h2,
        180 + a * x2,
        Y + a * h2,
      ])
    }
    quad(-1.7, 2.16, 1.7, 2.16, 0, 250, '#151d26')
    for (let k = 46; k >= 0; k--) {
      const z = k * 0.74 - (progress % 0.74)
      quad(-1.32, 2.15, 1.32, 2.15, z, z + 0.28, k % 2 ? '#33424b' : '#263944')
      if (k < 21) quad(-1.29, 2.145, 1.29, 2.145, z, z + 0.055, '#657584')
    }
    for (const d of [-1, 1]) {
      quad(d * 1.66, 1.9, d * 1.7, 2.15, 0, 240, '#526272')
      for (const [x, w, color] of [
        [0.624, 0.15, '#0a111b'],
        [0.657, 0.079, '#a1becb'],
        [0.661, 0.026, '#edfcff'],
        [0.73, 0.03, '#53697b'],
      ]) {
        quad(d * x, 2.09, d * (x + w), 2.09, 0, 260, color)
      }
      quad(d * 1.93, 1.28, d * 1.93, 2.4, -1, 100, '#142537')
      quad(d * 1.93, 1.3, d * 9, 1.3, -1, 100, '#4d6276')
      quad(d * 1.95, 1.3, d * 2, 1.3, -1, 120, '#b4e5f3')
      const z0 = min(s.left + 5, 88),
        z1 = s.left - 67
      if (d === 1 && z1 < 130) {
        quad(1.77, 1.06, 1.77, 2.34, z1, z0, '#0b1721')
        quad(
          1.77,
          1.06,
          8,
          1.06,
          z1,
          z0,
          gradient(180, Y, 180, 247, '#77848a', '#465965', '#283945'),
        )
        quad(1.77, 1.06, 1.91, 1.06, z1, z0, '#b5bfb8')
        quad(2.04, 1.06, 2.27, 1.06, z1, z0, '#edaf52')
        quad(1.61, -2.16, 7, -2.16, z1, z0, '#162333')
        quad(1.59, -2.14, 1.6, -2.36, z1, z0, '#364f61')
        quad(1.61, -2.37, 1.64, -2.39, z1, z0, '#b4b8b0')
        quad(1.79, -2.13, 1.97, -2.13, z1, z0, '#ffedbe')
        quad(1.94, -2.14, 2.27, -2.14, z1, z0, '#bd985999')
        for (let j = 0; j < 12; j++) {
          const z = z0 - j * 6
          if (z < -1) break
          const f = distance(z)
          const x = 180 + f * 2.65
          rect(x, Y - f * 2.15, 0.28 * f, 3.21 * f, '#0b1c28')
          rect(x, Y - f * 2.15, 0.07 * f, 3.21 * f, '#8a9390')
          path('#182331', [
            x,
            Y - f * 1.15,
            180 + f * 1.69,
            Y - f * 2.16,
            x,
            Y - f * 1.85,
          ])
          rect(x - 0.07 * f, Y + 0.68 * f, 0.4 * f, 0.35 * f, '#243646')
          if (j % 2 === 1) {
            rect(x - 0.86 * f, Y - 0.87 * f, 1.89 * f, 0.71 * f, '#f5efde')
            rect(x - 0.86 * f, Y - 0.46 * f, 1.89 * f, 0.12 * f, '#ce4d3a')
            if (f > 13)
              text(
                station.name,
                x + 0.08 * f,
                Y - 0.661 * f,
                0.266 * f,
                night,
                'center',
                800,
                1.69 * f,
              )
          }
          glow(180 + f * 1.92, Y - 2.04 * f, f * 0.83, '#ffd79557')
          quad(2.5, 1.06, 3.55, 1.06, z, z + 1.08, '#fde7b23b')
          quad(1.76, 1.12, 1.79, 1.12, z, z + 1, '#eff6f9')
        }
      }
      // Sound wall and windows in the neighbouring line.
      if (d === -1) {
        quad(-2.35, 0.32, -2.35, 1.36, -1, 116, '#101f30')
        quad(-2.36, 0.32, -2.4, 0.27, -1, 116, '#809caf')
        quad(-2.36, 1.02, -2.36, 1.06, -1, 116, '#597893')
        for (let j = 27; j >= 0; j--) {
          const z = j * 3 - (progress % 3)
          if (z < -1) continue
          const f = distance(z),
            x = 180 - f * 2.35
          rect(x, Y + 0.31 * f, 0.14 * f, 1.03 * f, '#324658')
          rect(x, Y + 0.36 * f, 0.06 * f, 0.51 * f, '#92abb85e')
          if (j % 3 === 1) {
            glow(x, Y + 0.4 * f, 0.5 * f, '#ffaa4f77')
            rect(x, Y + 0.4 * f, max(1, f * 0.3), max(1, 0.065 * f), '#ffd9af')
          }
        }
      }
    }
    // Catenary masts, cross ties and signal lanterns.
    for (let j = 13; j >= 0; j--) {
      const z = j * 12 - (progress % 12)
      if (z < -1.4) continue
      const f = distance(z),
        x = 180 - f * 2.35,
        y = Y - f * 3.8
      rect(x, y, 0.15 * f, 4.95 * f, '#0a1823')
      rect(x, y, 0.034 * f, 4.95 * f, '#55748a')
      rect(x, y, 5.7 * f, 0.16 * f, '#0a1522')
      line(x, y + 0.82 * f, x + 0.96 * f, y, '#0d1b28', max(0.7, 0.13 * f))
      rect(180 - 0.053 * f, y, 0.106 * f, 0.68 * f, '#0d1b28')
      if (j % 3 === 2) {
        const q = Y - f * 1.41
        rect(x - 0.27 * f, q, 0.5 * f, 0.97 * f, '#0d1820', 0.1 * f)
        const lit = s.left < 0 ? '#ff403c' : '#a6ffc2'
        circle(x, q + 0.32 * f, 0.14 * f, lit)
        circle(x, q + 0.72 * f, 0.14 * f, '#25313a')
        glow(x, q + 0.32 * f, 0.64 * f, lit + '94')
      }
    }
    for (const v of [-0.32, 0.32, 0]) line(180 + v * 48, 0, 180 + v, 148, '#071729', 0.78)
    // Illuminated white target and distance markers every ten metres.
    for (let k = 0; k < 15; k++) {
      const z = s.left - k * 10
      if (z < -1.45 || z > 90) continue
      const f = distance(z)
      if (!k) {
        const a = f * 1.07,
          y = Y + 2.07 * f
        quad(-1.32, 2.07, 1.32, 2.07, z, z + 0.32, '#fff5d2')
        quad(-1.32, 2.07, 1.32, 2.07, z + 0.35, z + 0.68, '#e24932')
        rect(180 + a, Y - 0.1 * f, 0.056 * f, 1.94 * f, '#edebd8')
        glow(180 + a, Y - 0.137 * f, 0.8 * f, '#ffbf6655')
        place(180 + a, Y - 0.13 * f, PI * 0.25, () => {
          rect(-f * 0.264, -f * 0.264, f * 0.528, f * 0.528, '#f7f7e6')
          rect(-f * 0.18, -f * 0.18, f * 0.36, f * 0.36, '#df3721')
        })
        if (f > 15) text('止', 180 + a, Y - 0.12 * f, f * 0.244, paper)
        if (y < 300) glow(180, y, 0.79 * f, '#ffe6ab38')
      } else {
        const x = 180 - f * 1.47
        rect(x - 0.03 * f, Y + f * 0.6, 0.065 * f, 1.26 * f, '#344451')
        rect(x - 0.245 * f, Y + f * 0.45, 0.49 * f, 0.4 * f, '#e2e6d9')
        if (f >= 19) number(k * 10, x, Y + f * 0.646, 0.24 * f, night)
      }
    }
    if (station.rain && !reduced) {
      const t = g.t
      for (let i = 0; i < station.rain * 96; i++) {
        const y = (noise(i) * 310 + t * (220 + noise(i + 500) * 198)) % 310
        const x = ((i * 141.41 + t * (i % 2 ? 31 : 26)) % 366) - 6
        line(x, y, x + (x - 180) * 0.013, y + 5 + (i % 9), '#cce6f144', 0.76)
      }
      for (let i = 0; i < 34; i++) {
        const t2 = (noise(i + 80) * 270 + t * 19) % 258
        circle(noise(i + 43) * 360, t2, 0.82, '#91c3dc91', 1.6)
      }
    }
    darken(0, 100, '#000d19d9', '#00000000')
    darken(246, 290, '#00000000', '#040913be')
  }
  function cup(g, s) {
    const h = s.coffee * 0.38
    const f = clamp(s.tilt, -1.5, 1.5)
    const x = 306,
      y = 353
    place(x, y, 0, () => {
      circle(1, 0, 35, '#020609ce', 6)
      // Translucent travel cup and elliptical moving coffee surface.
      const glass = [-26, -47, -21, -1, 21, -1, 26, -47]
      path(
        gradient(-26, 0, 28, 0, '#708a9f', '#d9eced', '#90adb9', '#ecf6ed', '#56778a'),
        glass,
      )
      c.save()
      c.clip()
      const y = -2 - h
      if (h > 0) {
        path(gradient(0, -46, 0, 1, '#d37732', '#76350f', '#35140b'), [
          -26,
          y + 11 * f,
          -22,
          0,
          22,
          0,
          26,
          y - 11 * f,
        ])
        place(0, y, -f * 0.43, () => {
          circle(0, 0, 25, '#ecb579', 4.7)
          circle(1, 0.5, 22, '#6a2e15', 3.9)
          circle(11, 0.5, 6, '#b0592e', 1.4)
        })
      }
      path('#f2fbff55', [-21, -45, -17, -4, -13, -4, -16, -45])
      rect(9, -45, 2, 43, '#f3efe466')
      c.restore()
      circle(0, -47, 26.42, '#f8ede2a8', 4.5)
      circle(0, -47, 25, '#322319a3', 3.4)
      if (h > 33) circle(0, -46, 22, '#9d5327', 2.65)
      for (const p of s.splashes) {
        const t = g.t - p.time
        if (t > 0.71) continue
        for (let k = 0; k < 6; k++) {
          const l = (k - 3) * 7
          const dx = p.direction * (20 + t * (44 + l))
          const dy = -47 - (134 + k * 19) * t * p.power + 352 * t * t
          circle(
            dx,
            dy,
            max(0.2, (1.85 + (k % 3)) * (1 - t)),
            k % 2 ? '#eb9247' : '#844321',
          )
        }
      }
    })
  }
  function instruments(g, s) {
    const { phase, station, current } = s
    const ready = phase === 'ready' || phase === 'resume'
    const stopped = phase === 'stop'
    const released = stopped || phase === 'braking'
    const near = abs(s.ticks - station.target) <= station.radius
    const tint = near ? jade : released ? '#ff805b' : paper
    const x = brakeX(s.position)
    const target = brakeX(station.aim)
    const w = ((target - 28) * station.radius) / station.target
    const perfect = released && current.cm === 0
    const elapsed = g.t - s.stopTime
    rect(0, 0, 360, 52, '#08121ce6')
    for (let i = 0; i < 3; i++) {
      const r = s.stops[i]
      rect(
        i * 120,
        52,
        119,
        3,
        r ? (r.good ? jade : vermilion) : i === s.n ? amber : '#a5b8cd50',
      )
    }
    rect(14, 12, 52, 27, '#213549', 4)
    number(s.n + 1 + ' / 3', 40, 26, 15)
    text(station.name, 78, 26, 16, paper, 'left')
    number(g.score, 326, 26, 22, paper, 'right')
    text('点', 330, 27, 13, dim, 'left')
    // The scenery and meter stay visible together during the release.
    rect(0, 281, 360, 259, gradient(0, 281, 0, 532, '#263341', '#101a24', '#081019'))
    rect(0, 281, 360, 3, '#687e8c')
    rect(0, 287, 360, 3, '#101822')
    rect(12, 299, 244, 57, '#0a141e', 5)
    if (released) {
      const label = offset(current.cm)
      text(label, 26, 328, 20, perfect ? amber : tint, 'left', 800, 142)
      number('+' + current.value, 244, 328, 21, paper, 'right', 72)
    } else {
      number(round(s.speed * 3.6), 28, 330, 31, paper, 'left')
      text('km/h', 93, 333, 12, dim, 'left')
      line(137, 310, 137, 345, '#425466')
      text('あと', 151, 331, 12, dim, 'left')
      number(max(0, s.left).toFixed(1), 222, 329, 21, paper, 'right')
      text('m', 228, 331, 13, dim, 'left')
    }
    cup(g, s)
    rect(16, 384, 328, 55, '#03090f', 7)
    rect(28, 398, 304, 27, '#404e5c', 2)
    rect(28, 398, x - 28, 27, '#92b3d7', 2)
    for (let k = 0; k <= 30; k++) {
      const u = 28 + (304 * k) / 30
      line(u, 425, u, 425 - (k % 5 === 0 ? 11 : 5), '#06142375', 1.2)
    }
    if (near) glow(target, 410, 75, '#31ffa960')
    rect(target - w, 394, w * 2, 35, near ? '#45f09a' : '#18bc79', 3)
    rect(target - 2, 391, 4, 41, '#f8fff4', 2)
    path('#ecfff5', [target - 5, 383, target, 389, target + 5, 383])
    const prev = s.previous[s.n]
    if (prev != null && !released) {
      const p = brakeX(prev)
      line(p, 402, p, 430, amber, 2)
      path(amber, [p, 429, p - 4, 436, p + 4, 436])
      text('前回', p, 449, 11, amber)
    }
    rect(x - 4, 388, 8, 46, '#04080b', 3)
    rect(x - 2.5, 388, 5, 45, paper, 2)
    path(paper, [x - 8, 385, x + 8, 385, x, 396])
    if (released) {
      const t = stopped ? elapsed : 0
      const color = perfect ? amber : tint
      rect(70, 80, 220, 54, '#061322de', 7)
      text(current.caption, 180, 107, 25 + (reduced ? 0 : 4 * max(0, 1 - t * 5)), color)
      if (stopped && current.good && !reduced && t < 0.75) {
        for (let i = 0; i < (perfect ? 58 : 22); i++) {
          const a = noise(i + 71) * PI * 2,
            d = 44 + noise(i + 27) * 140 * t
          circle(
            180 + Math.cos(a) * d * 1.6,
            109 + Math.sin(a) * d + 95 * t * t,
            3 * (1 - t),
            i % 2 ? color : paper,
          )
        }
      }
    }
    const instruction = ready
      ? s.misfire
        ? '長押しして、緑で離す'
        : phase === 'resume'
          ? '長押しで運転を再開'
          : '長押しで発車'
      : stopped
        ? s.n === 2
          ? '終点に到着'
          : s.holding
            ? '一度指を離そう'
            : '長押しで次の駅へ'
        : released
          ? 'ブレーキ！'
          : near
            ? '今、離す！'
            : x > target + w
              ? '離して停車'
              : '緑の真ん中で離す'
    const hot = !released && near
    rect(16, 466, 328, 58, hot ? jade : ready || stopped ? '#dd432a' : '#233647', 8)
    text(instruction, 180, 495, hot ? 24 : 20, hot ? night : paper, 'center', 800, 284)
    if (ready || (stopped && s.n < 2)) {
      const a = reduced ? 0.52 : ((g.uiTime ?? g.t) * 1.2) % 1
      circle(42, 495, 6, paper)
      c.beginPath()
      c.arc(42, 495, 8 + 8 * a, 0, Math.PI * 2)
      c.strokeStyle = 'rgba(255,255,255,' + (1 - a) + ')'
      c.lineWidth = 2
      c.stroke()
    }
  }
  return {
    images,
    ready,
    render(g, round) {
      const s = round.view
      rect(0, 0, 360, 540, night)
      journey(g, s)
      instruments(g, s)
    },
  }
}
