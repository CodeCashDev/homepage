import { paper, burst, bound, sceneFactory } from './ink.js'
import { cached, ticket, fade, idle, label, point } from './arcade-art.js'
import { bubble, candyStripes, grape, ice, jelly, syrup, tray } from './gummy-art.js'
import { center, moves, preview, spacing, tileAt } from './gummy.js'
import { constrain } from './pointer.js'

function piece(p, colour, mood, active) {
  cached(
    p,
    'gummy-' + [colour, mood, active].join('-'),
    -60,
    -60,
    120,
    120,
    (v) => jelly(v, colour, mood, active),
    1.5,
  )
}
function candy(p, s, i, active, animation, progress, reduced) {
  const colour = s.board[i]
  const [x, y] = center(i)
  const fall = s.distance[i] || 0
  const eased = reduced ? 1 : bound((progress - 0.16) / 0.64)
  const floor = y - (1 - eased * eased) * fall * spacing
  const bounce =
    !reduced && fall && progress >= 0.8 ? Math.sin((progress - 0.8) * Math.PI * 5) : 0
  const scale = active ? (s.pressed ? 0.39 : 0.45 + 0.013 * animation) : 0.409
  const shrink = 1 - 0.14 * bounce
  const w = scale / shrink,
    h = scale * shrink
  const mood = active
    ? s.pressed
      ? 'ouch'
      : 'wow'
    : !reduced && fall && progress < 0.86
      ? 'ouch'
      : 'happy'
  p.at(
    x,
    floor + bounce * 3,
    w,
    active ? animation * 4 : 0,
    () => piece(p, colour, mood, active),
    h,
  )
}
function spray(p, s, g, reduced) {
  const message = s.effects.findLast((e) => e.kind === 'chain')
  for (const e of s.effects) {
    const a = bound((g.t - e.time) / 0.5)
    if (e.kind === 'miss') {
      fade(p, 1 - a, () =>
        label(p, 'グミを狙ってね', 180, 207, 18, ice, grape, 214, 4.6),
      )
    }
    if (e.kind !== 'juice' || reduced || a >= 0.8) continue
    fade(p, 1 - a / 0.8, () => {
      const colour = syrup[e.tone]
      if (a < 0.27) p.oval(e.x, e.y, 12 + a * 76, 12 + a * 76, null, ice, 4 - 11 * a)
      for (let j = 0; j < 6; j++) {
        const angle = (j * Math.PI) / 3 + e.x
        const distance = 5 + (j % 2 ? 51 : 66) * a
        const x = e.x + Math.cos(angle) * distance,
          y = e.y + Math.sin(angle) * distance - 39 * a + 64 * a * a
        if (j % 3) bubble(p, x, y, (1 - a) * 5, colour)
        else p.spark(x, y, (1 - a) * 8, ice, 11 + j * 17, grape)
      }
    })
  }
  if (message) {
    const dt = g.t - message.time
    const a = bound(dt / 0.48)
    const x = constrain(message.x, 69, 291)
    const y = constrain(message.y - 15 - (reduced ? 0 : a * 39), 102, 336)
    const palette = message.tone >= 5 ? '#ffea45' : ice
    fade(p, Math.min(1, (1 - a) * 2.7, s.phase === 'ready' ? 0.56 : 1), () => {
      p.at(
        x,
        y,
        reduced ? 1 : 1 + 0.22 * Math.sin(bound(a * 3) * Math.PI),
        -6,
        () => {
          if (message.tone > 1) {
            label(p, message.tone + '連鎖！', 0, -13, 25, palette, grape, 119, 6)
            label(p, '+' + message.value, 0, 14, 16, '#fffdf5', grape, 89, 5)
          } else label(p, '+' + message.value, 0, 0, 21, ice, grape, 81, 4.5)
        },
      )
    })
  }
}
function render(p, s, g, reduced) {
  const [x, y] = point(s, g)
  const ready = s.phase === 'ready'
  const time = idle(g, reduced),
    animation = Math.sin(time * 6)
  const match = ready ? preview(s.board, x, y) : { batch: [], second: [] }
  const current = tileAt(x, y)
  const progress = s.phase === 'drop' ? bound(s.timer / s.duration) : 1
  const chain = match.second.length > 0
  cached(p, 'tray', 0, 0, 360, 384, tray, 2)
  p.frame(
    15,
    46,
    330,
    322,
    () => {
      for (let i = 0; i < s.board.length; i++) {
        if (!match.batch.includes(i))
          candy(p, s, i, false, animation, progress, reduced)
      }
      if (ready && match.batch.length) {
        if (s.pressed || g.cursor) p.box(16, 46, 328, 324, '#2d05393b', 14)
        for (const i of match.batch) {
          const [u, v] = center(i)
          p.box(u - 22, v - 22, 44, 44, chain ? '#ffdd3e' : '#ff98cb', 11)
          candy(p, s, i, true, animation, progress, reduced)
          if (i === current && chain) {
            p.spark(u + 12, v - 12, 9 + animation * 1.6, '#fff85b', -9, grape)
            p.spark(u - 15, v + 10, 5, paper, 7, grape)
          }
        }
      }
      spray(p, s, g, reduced)
    },
    16,
  )
  p.text('残り', 12, 21, 12, '#ffb4d8', 'jp', 48, 'left')
  for (let i = 0; i < moves; i++) {
    p.oval(55 + i * 18, 21, 7, 7, '#5b3563')
    if (i < s.left) bubble(p, 55 + i * 18, 21, 7, '#ff6797')
  }
  if (chain) {
    p.box(174, 6, 175, 31, '#ffe75b', 12)
    p.spark(191, 21, 8, ice, -6, grape)
    p.text('連鎖チャンス！', 272, 20, 14, grape, 'dela', 141)
  } else {
    p.text('最高 ' + s.best + '連鎖', 346, 20, 16, '#ffe477', 'dela', 165, 'right')
  }
}
function print(p, report) {
  ticket(p, report, 'グミ大連鎖', '点', '#ffe94a', '#892770', () => {
    candyStripes(p, 306, 396, '#ff8bb2', '#ffbed0')
    burst(p, 151, 185, 342, '#fff9bd', 23, 0.36)
    for (let i = 0; i < 18; i++)
      bubble(
        p,
        13 + ((i * 41) % 254),
        15 + ((i * 89) % 355),
        5 + (i % 9),
        syrup[i % 4],
      )
    for (const [x, y, k, r, d] of [
      [219, 76, 1, 1, -12],
      [61, 105, 2, 1.09, 13],
      [144, 198, 0, 1.94, -6],
      [47, 275, 3, 0.83, -13],
    ]) {
      const mood = k ? 'wink' : report.best > 3 ? 'wow' : 'ouch'
      p.at(x, y, r, d, () => jelly(p, (report.colour + k) % 4, mood, true))
    }
    p.at(139, 324, 1, -9, () => {
      label(p, report.best + '連鎖', 0, 0, 51, paper, grape, 218, 9)
    })
  })
}
export const createView = sceneFactory(render, print)
