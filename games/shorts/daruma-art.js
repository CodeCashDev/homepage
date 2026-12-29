import { paper, rad } from './ink.js'
import { gradient } from './arcade-art.js'
export const black = '#221432'
export const gold = '#ffcf39'
export const cream = '#ffedb5'
export const pigments = { red: '#f43a29', fire: '#148dff', king: '#ffca22' }
const skinTones = ['#ffedc5', '#ffdfa2', '#fff0cb']
const body =
  'M0 -44 C-30 -44 -42 -25 -47 2 Q-54 33 -30 42 Q0 48 30 42 C51 38 52 15 46 -5 Q38 -44 0 -44Z'
export function doll(p, kind = 'red', skin = 0, mood = 'normal') {
  const king = kind === 'king',
    fire = kind === 'fire'
  const shade = king ? '#ea8425' : fire ? '#2d3dba' : '#af1341'
  const edge = king ? '#fff6a8' : fire ? '#6be8ff' : '#ff8952'
  const trim = king ? '#ae2723' : gold
  p.path(body, pigments[kind], black, 4.8)
  p.cut(body, () => {
    p.path('M-51 -18Q-43 34 -6 33 Q41 34 41 -16 L55 0 L53 49H-55Z', shade, null)
    p.path('M-47 2 Q-32 -54 20 -38 Q-19 -55 -45 -26Z', edge, null)
    for (let i = -1; i <= 1; i += 2) {
      p.at(
        0,
        0,
        i,
        0,
        () => {
          p.path('M23 21L39 10L30 24L44 20L30 31L36 32L20 38Z', trim, black, 1.65)
          p.oval(32, -24, 4.6, 1.9, edge, null, 0, 54)
        },
        1,
      )
    }
  })
  p.path(
    'M-32 -5 Q-28 -29 -9 -27 Q0 -26 9 -27 Q30 -29 33 -2 Q37 15 18 17 Q-2 20 -21 16 Q-37 14 -32 -5Z',
    skinTones[skin],
    black,
    3.2,
  )
  for (const side of [-1, 1]) {
    p.at(
      0,
      0,
      side,
      0,
      () => {
        p.oval(24, 4, 5.5, 3.6, '#ff7f56')
        if (mood === 'hit') {
          p.path('M10 -11L20 -1M20 -11L10 -1', null, black, 4.4)
        } else if (mood === 'panic') {
          p.oval(14, -6, 9, 9, 'white', black, 2.4)
          p.oval(14, -6, 2, 3, black)
          p.path('M8 -20 Q19 -26 25 -13 Q16 -19 6 -15Z', black, black, 1.5)
        } else {
          p.oval(14, -5.8, 8.4, 8.7, 'white', black, 2.5)
          p.oval(12.8, -6, 4.2, 5, black)
          p.oval(11.8, -7.5, 1.35, 1.35, paper)
          p.path(
            'M1 -9 Q10 -25 27 -19 L22 -16 L28 -15 Q17 -15 4 -6Z',
            black,
            black,
            1.6,
          )
        }
        p.path('M0 5Q8 -1 12 7Q15 12 23 8 Q17 17 8 12L0 9Z', black, black, 1.6)
      },
      1,
    )
  }
  if (mood !== 'normal') {
    p.oval(0, 13, 7, mood === 'hit' ? 5 : 8, '#d62434', black, 2.7)
  } else p.path('M-6 13Q0 9 6 13', null, black, 2.6)
  if (fire) {
    p.path('M-6 18 H7 L2 26 H10 L-6 42 L-3 31 H-10Z', gold, black, 2.8)
    p.path('M-3 -31Q-5 -38 -13 -37Q-18 -39 -18 -43', null, black, 3)
    p.spark(-19, -41, 6, cream, 21, black)
  } else {
    p.oval(0, 31, 13, 11.5, king ? '#ca2639' : '#b6152d', trim, 2.7)
    p.path('M-6 30H6M0 24V37M-5 26L5 35M5 26L-5 35', null, king ? gold : cream, 2.6)
  }
  p.oval(-21, -31, 7, 2.2, '#fff8c5', null, 0, -27)
  if (king) {
    p.path(
      'M-22 -34L-28 -57 L-10 -49L0 -66 L10 -49 L28 -57L22 -34Z',
      gold,
      black,
      3.9,
    )
    p.path('M-15 -42L-19 -51L-9 -45L-6 -48L-8 -42Z', '#fffa9d', null)
    p.box(-25, -41, 50, 9, '#ffad21', 3, black, 3)
    p.oval(0, -46, 5.6, 7.1, '#f53651', black, 2)
    for (const x of [-27, 0, 27])
      p.oval(x, x ? -57 : -65, 3.6, 3.6, '#ffff9d', black, 2)
  }
}
export function mallet(p) {
  p.path('M-11 -3L-8 95 Q0 101 8 95 L11 -3Z', '#fdcc51', black, 4.3)
  p.box(-11, 52, 22, 42, '#be2534', 5, black, 3.4)
  for (let i = 0; i < 4; i++) p.line(-8, 57 + i * 9, 8, 62 + i * 9, '#fa6540', 3.5)
  p.path('M-54 -28 Q-24 -37 50 -34V34Q-25 37 -54 27Z', '#ee3d29', black, 4)
  p.path('M-52 10Q-13 23 50 7L45 32Q-21 34 -49 25Z', '#b81536', null)
  p.oval(-50, 0, 11, 28, '#be3831', black, 4)
  for (const [x, w] of [
    [-42, 11],
    [22, 12],
  ]) {
    p.path(
      new Path2D('M' + x + ' -30 q-11 30 0 60 h' + w + ' q-10 -30 0 -60Z'),
      gold,
      black,
      3,
    )
    p.line(x - 2, -21, x + w - 6, -21, paper, 4)
  }
  p.line(-22, -22, 11, -22, '#ff9360', 6)
  p.oval(46, -1, 16, 34, '#ffbb3c', black, 4.2)
  p.oval(49, -1, 10, 26, '#ffe984', black, 2.3)
  p.spark(-8, 1, 14, gold, -7, black)
}
export function firework(p, x, y, r, tone, rotation = 0, progress = 1) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * 2 * Math.PI + rotation * rad
    const dx = Math.cos(angle),
      dy = Math.sin(angle)
    const len = r * (i % 2 ? 1 : 0.76) * progress
    p.line(
      x + dx * len * 0.54,
      y + dy * len * 0.54,
      x + dx * len * 0.87,
      y + dy * len * 0.87,
      tone,
      r * 0.021,
    )
    p.oval(x + dx * len, y + dy * len, r * 0.021, r * 0.021, i % 4 ? tone : cream)
  }
}
export function festival(p) {
  p.box(
    0,
    0,
    360,
    384,
    gradient(p, 27, 286, '#251639', '#702653', '#ff7548', '#ffca52'),
  )
  firework(p, 57, 118, 68, '#ff9268', 5)
  firework(p, 316, 153, 65, '#ffa757', 14)
  firework(p, 255, 76, 27, '#f6ce66')
  p.oval(183, 231, 90, 90, '#ffe899')
  for (let i = 0; i < 39; i++) {
    const x = (i * 157) % 354,
      y = 49 + ((i * 97) % 184)
    p.oval(x, y, i % 2 ? 0.8 : 1, i % 2 ? 0.8 : 1, '#fff0b9')
  }
  for (let i = 0; i < 2; i++) {
    p.at(
      i ? 360 : 0,
      0,
      i ? -1 : 1,
      0,
      () => {
        p.path(
          'M-3 212 L12 210V198 H-2 L25 182 L27 172 L29 183 L60 198H45 V208 H62 V217H82V222L124 238L183 236V349H-3Z',
          '#a83d38',
          null,
        )
        p.path(
          'M-2 252L26 230L64 250H55V277L101 259L153 298L181 298 V345H-2Z',
          '#63243e',
          null,
        )
        for (let j = 0; j < 3; j++)
          p.box(11 + 13 * j, 256, 6, 12, j === 1 ? '#a83d38' : gold)
        p.path('M0 154 Q35 179 84 179L123 190', null, black, 2.2)
        for (const [x, y, r] of [
          [11, 164, 1],
          [37, 175, 0.79],
          [59, 179, 0.64],
        ]) {
          p.at(x, y, r, x > 20 ? -5 : 8, () => {
            p.line(0, 0, 0, 9, black, 2.6)
            p.box(-7, 6, 14, 38, black, 2)
            p.box(-11, 10, 22, 30, '#ff5a34', 10, black, 2.2)
            p.oval(-1, 25, 5, 14, '#ffb847')
            for (let k = 0; k < 4; k++)
              p.line(-10, 16 + k * 6, 10, 16 + k * 6, '#bf2e2e', 1.1)
          })
        }
      },
      1,
    )
  }
  p.box(35, 335, 290, 55, '#932735', 1, black, 3)
  for (let x = 35; x < 318; x += 48) p.box(x + 5, 339, 23, 53, '#fff2c9')
  p.box(34, 334, 292, 14, '#ef863e', 2, black, 3)
  p.line(38, 337, 323, 337, '#ffdb73', 3)
  p.box(0, 0, 360, 40, black)
}
