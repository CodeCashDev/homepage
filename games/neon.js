import { c, box, label, poly, ink } from './paint.js?v=2'
const lanes = [163, 317],
  cyan = '#49fff4',
  lime = '#bfff4b',
  danger = '#ff3761'
export function neon(g) {
  let gems = 0,
    crash = 0,
    record = 0,
    lane = 1,
    y = lanes[1],
    distance = 0,
    energy = 0,
    boost = 0,
    bonus = 0,
    combo = 0,
    blink = 0,
    notice = '',
    next = 410,
    count = 0
  const items = [],
    trail = []
  const announce = (text) => {
    notice = text
    blink = g.t + 0.65
  }
  function tap() {
    lane = 1 - lane
    g.beep(lane ? 390 : 580, 0.07)
  }
  function tick(dt) {
    const speed = (182 + Math.min(155, g.t * 4)) * (boost > g.t ? 1.18 : 1)
    const step = speed * dt
    distance += step
    y +=
      Math.sign(lanes[lane] - y) *
      Math.min(1000 * dt, Math.abs(lanes[lane] - y))
    if (next - distance < 425) {
      const wall = count % 3 !== 1
      const rail = count === 0 ? 1 : g.int(2)
      items.push({ pos: next, rail, wall })
      if (wall && count % 3 === 2)
        items.push({ pos: next, rail: 1 - rail, wall: false })
      next += 141 + g.int(55)
      count++
    }
    for (const item of items) {
      const dx = item.pos - distance - 74,
        dy = Math.abs(y - lanes[item.rail])
      if (item.done) continue
      if (Math.abs(dx) < 24 && dy < (item.wall ? 43 : 27)) {
        item.done = true
        if (item.wall) {
          if (g.t >= boost) {
            g.finish('ゲートに衝突')
            return
          }
          crash++
          bonus += 100
          announce('BREAK  +100')
          g.beep(230)
        } else {
          combo = Math.min(5, combo + 1)
          gems++
          record = Math.max(record, combo)
          bonus += 20 * combo
          g.beep(550 + combo * 80)
          announce('COMBO ×' + combo + '   +' + 20 * combo)
          if (g.t >= boost && ++energy === 3) {
            energy = 0
            boost = g.t + 4
            announce('BOOST！')
          }
        }
      } else if (dx < -25) {
        item.done = true
        if (!item.wall) combo = 0
      }
    }
    while (items.length && items[0].pos < distance - 30) items.shift()
    g.score = Math.floor(distance / 9) + bonus
  }
  function draw() {
    const hot = g.t < boost
    c.imageSmoothingEnabled = false
    const city = document.getElementById?.('city'),
      jet = document.getElementById?.('jet')
    const sx = -(Math.floor(distance * 0.14) % 1152)
    if (city?.naturalWidth)
      for (const x of [sx, sx + 1152]) c.drawImage(city, x, 0, 1152, 384)
    box(0, 0, 360, 420, '#0e10365c', 0, 0)
    for (const line of lanes) {
      box(0, line - 38, 360, 76, '#0d1036ab', 0, 0)
      for (const off of [-38, 38]) box(0, line + off, 360, 1, '#8d9dff', 0, 0)
      for (let x = -(distance % 56); x < 361; x += 56)
        box(x, line + 30, 20, 2, '#999bfa', 0, 0)
    }
    for (const item of items) {
      const x = item.pos - distance,
        j = lanes[item.rail]
      if (item.done) continue
      if (item.wall) {
        box(x - 11, j - 38, 22, 76, danger, 1, 2)
        for (let k = 0; k < 5; k++)
          poly(
            [
              [x - 9, j - 24 + k * 14],
              [x + 9, j - 36 + k * 14],
              [x + 9, j - 29 + k * 14],
              [x - 9, j - 17 + k * 14],
            ],
            '#771542',
            0,
          )
        box(x - 11, j - 37, 3, 74, '#ffb4bf', 1, 0)
      } else {
        const pulse = 13 + Math.sin(g.t * 7)
        for (const r of [pulse, 7])
          poly(
            [
              [x, j - r],
              [x + r, j],
              [x, j + r],
              [x - r, j],
            ],
            r === 7 ? '#fff' : cyan,
            1,
          )
      }
    }
    trail.unshift(y)
    trail.length = Math.min(trail.length, 13)
    trail.forEach((v, i) =>
      box(47 - i * 4, v - 2, 5, 5, hot ? lime : cyan, 0, 0),
    )
    const warning = items.some(
      (i) =>
        !i.done &&
        i.wall &&
        i.rail === lane &&
        i.pos - distance > 74 &&
        i.pos - distance < 175,
    )
    if (warning && !hot) label('!', 74, y - 29, 25, '#ffcc35')
    if (jet?.naturalWidth) c.drawImage(jet, -22, y - 16, 122, 29)
    else box(53, y - 8, 39, 16, cyan)
    if (hot) {
      c.strokeStyle = lime
      c.lineWidth = 2
      c.beginPath()
      c.arc(73, y, 29, 0, Math.PI * 2)
      c.stroke()
    }
    box(0, 0, 360, 55, ink, 0, 0)
    label(hot ? 'BOOST' : 'ENERGY', 55, 28, 15, hot ? lime : '#fff')
    for (let i = 0; i < 3; i++)
      box(
        102 + i * 43,
        21,
        38,
        13,
        hot ? lime : i < energy ? cyan : '#404674',
        2,
        0,
      )
    label(
      hot
        ? (boost - g.t).toFixed(1) + ' s'
        : 'LV. ' + (1 + Math.min(4, Math.floor(g.t / 10))),
      302,
      28,
      17,
      '#fff',
    )
    if (hot) box(0, 54, (360 * (boost - g.t)) / 4, 5, lime, 0, 0)
    if (blink > g.t) label(notice, 180, 84, 19, lime)
    box(0, 383, 360, 38, ink, 0, 0)
    label(
      g.t < 5
        ? 'タップで上下移動　赤を回避'
        : hot
          ? '無敵！ 赤いゲートを壊そう'
          : 'ダイヤを3つ集めてブースト',
      180,
      401,
      15,
      hot ? lime : '#fff',
    )
  }
  return {
    bg: ink,
    tap,
    tick,
    draw,
    limit: 60,
    highlight: () =>
      'ダイヤ ' + gems + '個　突破 ' + crash + '回　最大 ×' + record,
  }
}
