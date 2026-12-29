import { sceneFactory, paper, burst, rad, bound } from './ink.js'
import { cached, ticket, fade, idle, label, point } from './arcade-art.js'
import {
  black,
  gold,
  cream,
  pigments,
  doll,
  mallet,
  firework,
  festival,
} from './daruma-art.js'
import { targetAt, reach, swings, population } from './daruma.js'
import { constrain } from './pointer.js'

function face(p, d, mood) {
  const skin = d.skin ?? 0
  cached(
    p,
    'doll-' + [d.kind, skin, mood].join('-'),
    -54,
    -74,
    108,
    124,
    (v) => doll(v, d.kind, skin, mood),
    2,
  )
}
function hammer(p, x, y, strike, pressed, reduced) {
  const flip = x > 244 ? -1 : 1
  const angle = strike == null ? 0 : bound(strike / 0.13)
  const lift = pressed ? 1.18 : 1
  const dist = (1 - angle) * lift
  const hx = x + flip * (26 + dist * 23),
    hy = y - 13 - dist * 31
  p.at(
    hx,
    hy,
    -flip * 0.25,
    flip * (38 - 66 * angle),
    () => {
      cached(p, 'hammer', -69, -42, 138, 148, mallet, 2)
    },
    0.25,
  )
  if (!reduced && strike != null)
    p.at(
      hx,
      hy,
      flip,
      0,
      () => {
        p.path('M-13 -6 Q-5 -32 24 -41 Q-3 -26 -13 -6Z', cream, null)
      },
      1,
    )
}
function effects(p, s, g, reduced) {
  for (const e of s.effects) {
    const t = g.t - e.time,
      age = bound(t / 0.58)
    if (age >= 1) continue
    if (e.kind === 'miss') {
      fade(p, 1 - age, () =>
        label(p, 'だるまを狙って！', e.x, e.y - 19, 13, paper, black, 109),
      )
      continue
    }
    if (e.kind === 'pop') {
      if (reduced) continue
      const v = e.value * 231 + e.x
      const side = Math.sin(v) * 45 + (e.x - 180) * 0.47
      const x = e.x + side * age,
        y = e.y - 145 * age + 193 * age ** 2
      fade(p, (1 - age) * 1.5, () => {
        p.at(x, y, (1 - age ** 2) * 0.35, side * age * 3, () =>
          face(p, { kind: e.tone }, 'hit'),
        )
        for (let i = 0; i < 4; i++) {
          const u = v + (Math.PI * i) / 2
          const r = 19 + age * 42
          p.at(x + r * Math.cos(u), y + r * Math.sin(u), 1, u * 41 + t * 378, () => {
            p.box(-1.6, -3, 3.2, 6, [cream, gold, pigments[e.tone], paper][i])
          })
        }
      })
    }
    if (e.kind === 'burst' || e.kind === 'smash') {
      const big = e.kind === 'burst'
      if (!reduced)
        fade(p, 1 - age, () => {
          const r = (big ? 90 : 56) * (0.68 + age)
          if (age < 0.38)
            burst(p, e.x, e.y, r, age < 0.24 ? '#ffdc2d' : '#ffffdd', 14, 0.22)
          p.oval(e.x, e.y, r * 0.8, r * 0.8, null, big ? gold : paper, 4 * (1 - age))
          if (big) firework(p, e.x, e.y, 103, cream, 11, age + 0.49)
          if (!big && t < 0.19) hammer(p, e.x, e.y, t, false, reduced)
        })
      if (big)
        fade(p, (1 - age) * 1.6, () =>
          p.at(constrain(e.x, 51, 309), e.y - 62 * age, 1, -15, () => {
            label(p, 'ドン！', 0, 0, 20, cream, black, 97, 4.5)
          }),
        )
    }
  }
}
function render(p, s, g, reduced) {
  const time = idle(g, reduced)
  const [x, y] = point(s, g)
  const chosen = s.left && s.phase !== 'end' ? targetAt(s, x, y) : null
  const strength = chosen ? reach(chosen) : 0
  const trigger = s.effects.findLast((e) => e.kind === 'smash' || e.kind === 'burst')
  const vibration = reduced || !trigger ? 0 : bound(1 - (g.t - trigger.time) / 0.18)
  cached(p, 'festival', 0, 0, 360, 384, festival, 2)
  const shake = Math.sin(139 * g.t) * vibration * 3
  p.at(shake, Math.cos(111 * g.t) * vibration * 2, 1, 0, () => {
    if (chosen)
      p.oval(chosen.x, chosen.y, strength + 16, strength + 16, '#ffeb5359', cream, 2)
    for (const d of s.pieces) {
      if (!d.body) continue
      const active = chosen && Math.hypot(d.x - chosen.x, d.y - chosen.y) < strength
      const zoom = d.fuse && !reduced ? 1.16 : chosen === d ? 1.06 : 1
      p.at(d.x, d.y, 0.405 * zoom, d.angle / rad, () => {
        if (active || d.fuse)
          p.box(
            -52,
            -47,
            104,
            95,
            d.fuse ? gold : cream,
            33,
            chosen === d || d.fuse ? '#ffdb34' : paper,
            6,
          )
        face(p, d, d.fuse || chosen === d ? 'panic' : 'normal')
        if (d.kind === 'fire')
          p.spark(-18, -40, 7 + Math.sin(time * 5) * 3, cream, 16, black)
      })
    }
    if (chosen) {
      const color = s.pressed ? gold : paper
      p.at(chosen.x, chosen.y, 1, 0, () => {
        for (let i = 0; i < 4; i++)
          p.at(0, 0, 1, i * 90, () => {
            p.path('M-11 -30L0 -21L11 -30Z', color, black, 2)
          })
      })
      if (vibration < 0.3) hammer(p, chosen.x, chosen.y, null, !!s.pressed, reduced)
    }
    effects(p, s, g, reduced)
  })
  const age = g.t - s.lastDown
  const all = s.down === population
  if (all || (age < 0.78 && s.combo >= 2)) {
    const pop = reduced ? 1 : 1 + 0.11 * bound(1 - age * 4)
    p.at(180, all ? 147 : 73, pop, all ? -9 : -4, () => {
      if (all) {
        burst(p, 0, 0, 128, '#fff8bc', 20, 0.32)
        label(p, '全員退場！', 0, 0, 38, '#ffcf3a', black, 299, 8)
      } else label(p, s.combo + '連発！', 0, 0, 23, gold, black, 190, 5)
    })
  }
  p.box(0, 0, 360, 40, black)
  p.text('残り', 12, 19, 12, cream, 'jp', 47, 'left')
  for (let i = 0; i < swings; i++) {
    fade(p, i < s.left ? 1 : 0.24, () =>
      p.at(58 + i * 27, 14, 0.2, -32, () => {
        cached(p, 'hammer', -69, -42, 138, 148, mallet, 2)
      }),
    )
  }
  p.text('撃破', 216, 19, 12, cream, 'jp', 48, 'left')
  p.text(s.down + ' / ' + population, 346, 18, 18, gold, 'dela', 95, 'right')
  p.box(52, 351, 256, 29, black, 5)
  p.text('花火 ' + s.fire + '/5', 110, 365, 13, '#94ebfe', 'dela', 108)
  p.line(174, 357, 174, 374, '#886482', 1.5)
  p.text('最大 ' + s.best + '連発', 236, 365, 13, gold, 'dela', 107)
}
function print(p, report) {
  ticket(p, report, 'だるまドカン！', '点', gold, '#a51934', () => {
    festival(p)
    p.box(0, 0, 303, 41, black)
    burst(p, 126, 196, 337, '#ffb7278a', 25, 0.41)
    firework(p, 238, 45, 67, cream, 12)
    p.at(77, 98, 1.4, report.fire > 3 ? -22 : 7, () =>
      doll(p, 'fire', 0, report.fire > 2 ? 'hit' : 'panic'),
    )
    p.at(152, 199, 1.93, report.king ? 32 : -8, () =>
      doll(p, 'king', 1, report.king ? 'hit' : 'normal'),
    )
    p.at(45, 293, 1.13, -18, () =>
      doll(p, 'red', 0, report.down === population ? 'hit' : 'panic'),
    )
    p.at(244, 25, -1.05, 45, () => mallet(p), 1.05)
    p.at(156, 340, 1, -7, () =>
      label(p, report.down + '体撃破', 0, 0, 35, paper, black, 211, 7),
    )
  })
}
export const createView = sceneFactory(render, print)
