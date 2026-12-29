import { paper } from './ink.js'
import { gradient } from './arcade-art.js'

export const grape = '#381746'
export const ice = '#fff4fb'
export const syrup = ['#ff335f', '#1bbdff', '#ffca17', '#37e493']
const flavour = [
  ['#ffafac', '#fb154d', '#c9004f', '#ff7a86', '#8e104c'],
  ['#7ffaff', '#00b5ff', '#3050e9', '#63ffff', '#242797'],
  ['#fffca4', '#ffd212', '#ff8322', '#fff791', '#a64922'],
  ['#c5ff85', '#2be88d', '#018b90', '#96ff5a', '#065956'],
]
const jellies = [
  'M-19 -34 C-48 -56 -57 -17 -41 -11 C-56 24 -31 44 0 44 C30 44 56 24 41 -11 C55 -31 41 -54 17 -34 Q0 -40 -19 -34Z',
  'M-6 -43 Q1 -49 9 -42 C28 -21 45 -10 45 10 Q43 46 0 46 Q-43 44 -44 11 C-45 -14 -20 -24 -6 -43Z',
  'M-11 -39Q1 -54 12 -39L22 -24L38 -21Q57 -16 43 2L31 16L32 32Q32 49 13 41L-1 35L-18 42Q-37 49 -33 26L-31 15L-45 -2Q-57 -20 -34 -22L-20 -24Z',
  'M-41 -23 Q-40 -53 -18 -33 Q6 -39 17 -33 Q39 -55 42 -25 L42 -10 Q59 41 6 44 Q-48 48 -46 2Z',
]
export function jelly(p, kind, mood = 'happy', glow = false) {
  const [top, base, shade, light, dark] = flavour[kind]
  const shape = jellies[kind]
  if (glow) p.path(shape, null, 'white', 16)
  p.path(shape, gradient(p, -39, 85, top, base, shade), dark, 4.6)
  p.cut(shape, () => {
    p.path(
      'M-56 -24 Q-22 -48 41 -43 L51 -9 Q32 -29 1 -22 Q-33 -21 -51 -7Z',
      '#ffffff38',
      null,
    )
    p.path('M-54 33Q-7 7 48 28L37 55H-52Z', base, null)
    p.path('M-38 17Q-6 42 36 18Q27 47 -6 42Q-36 39 -38 17Z', light, null)
    p.path(shape, null, '#ffffff44', 9)
    p.path(shape, null, dark, 4.8)
    if (kind === 0) {
      for (const x of [32, -32]) p.oval(x, -26, 6.8, 8.2, shade)
    } else if (kind === 3) {
      p.path('M-33 -14L-34 -32L-22 -21M32 -14L33 -32L22 -21', shade, null)
    }
    const spot = [
      [-18, -23],
      [-13, -17],
      [-5, -24],
      [-17, -23],
    ][kind]
    p.oval(...spot, 12, 5.6, '#fffdf3ed', null, 0, -27)
    p.oval(spot[0] - 10, spot[1] + 9, 3.5, 3, paper)
    p.oval(26, 21, 5, 2.5, '#ffffffba', null, 0, -36)
    p.oval(25, -13, 2.4, 2.4, '#ffffff95')
  })
  p.at(0, kind === 1 ? 8 : 4, 1, 0, () => {
    for (const sign of [-1, 1]) {
      p.oval(
        24 * sign,
        7,
        6,
        3.7,
        kind === 0 ? '#ff97bd' : '#fa5691',
        null,
        0,
        -13 * sign,
      )
      if (mood === 'ouch') {
        p.at(
          16 * sign,
          0,
          sign,
          0,
          () => p.path('M5 -7L-5 -1L5 4', null, grape, 4.8),
          1,
        )
      } else if (mood === 'wink' && sign === 1) {
        p.path('M10 0Q13 -9 21 -2', null, grape, 4.6)
      } else {
        p.oval(16 * sign, -2, 4.8, 7.1, grape)
        p.oval(16 * sign + 1, -5, 1.7, 2.4, 'white')
      }
    }
    if (mood === 'ouch') p.oval(0, 12, 5, 5, grape)
    else if (mood === 'wow' || kind === 2) {
      p.path('M-9 4Q0 6 9 4Q8 19 0 18Q-8 17 -9 4Z', grape, grape, 2.6)
      p.oval(0, 13, 4.5, 3.2, '#ff8090')
    } else if (kind === 0 || kind === 3) {
      p.path('M-8 7Q-6 15 0 8Q5 15 8 7', null, grape, 3.1)
      p.oval(0, 5, 3.4, 2.9, grape)
    } else p.path('M-7 7Q0 17 7 7', null, grape, 3.5)
  })
}
export function bubble(p, x, y, r, tone, alpha = 1) {
  p.c.save()
  p.c.globalAlpha *= alpha
  p.oval(x, y, r, r, tone, grape, Math.max(0.8, r * 0.115))
  p.oval(x - r * 0.32, y - r * 0.44, r * 0.42, r * 0.23, ice, null, 0, -43)
  p.c.restore()
}
export function candyStripes(p, w, h, bg = '#ff95b6', stripe = '#fff2cb') {
  p.box(0, 0, w, h, bg)
  p.frame(0, 0, w, h, () => {
    for (let i = -Math.floor(h / 34) - 1; i < w / 34; i++)
      p.line(i * 34, -16, i * 34 + h + 16, h, stripe, 11)
  })
}
export function tray(p) {
  candyStripes(p, 360, 384)
  p.box(7, -16, 346, 395, '#b84182', 17, grape, 3.5)
  p.box(7, -19, 346, 392, '#ffcada', 16, grape, 3)
  p.box(17, 47, 326, 320, grape, 14, grape, 3)
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 7; col++) {
      p.box(23 + col * 45, 51 + row * 45, 44, 44, '#5b2b67', 11)
      p.oval(45 + col * 45, 78 + row * 45, 19, 17, '#472253')
    }
  }
  p.box(0, 0, 360, 44, grape)
}
