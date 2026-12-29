import { gradient } from './arcade-art.js'

export const navy = '#102c46'
export const butter = '#ffdb27'
const orange = '#ff8b1f'
const white = '#fffef5'
const tail =
  'M3 -4 Q-19 -2 -32 -10 Q-48 -22 -48 -8 Q-60 -9 -50 5 Q-62 7 -46 23 Q-36 43 -3 43 Q35 45 40 23 Q45 3 29 -5Z'
const head = 'M-22 4 C-38 -17 -27 -45 -2 -50 Q28 -57 39 -30 Q52 2 23 11'
export function duckling(p, mood = 'ready', flap = 0) {
  const dizzy = mood === 'bonk'
  const sleepy = mood === 'bath'
  p.path(tail, butter, navy, 4)
  p.cut(tail, () => {
    p.path('M-58 -13 Q-38 29 -1 31 Q32 30 37 2 L55 48 H-57Z', '#ffa21d', null)
    p.path('M-46 23Q-20 44 14 36Q37 32 45 7L47 51H-42Z', '#ee6d22', null)
  })
  p.path(head, butter, navy, 4)
  p.path(
    'M18 -45 Q30 -42 33 -31 Q34 -28 31 -29 Q24 -39 17 -41 Q12 -46 18 -45ZM-25 -20 Q-25 -31 -18 -34 Q-14 -34 -16 -29 L-20 -19 Q-23 -13 -25 -20Z',
    '#fff9a8',
    null,
  )
  p.oval(-9, -1, 8, 5, '#ff8951', null, 0, -8)
  p.oval(36, -8, 3.6, 5, '#ff9351', null, 0, -10)
  if (dizzy) {
    p.path('M-6 -24L7 -12M5 -25L-5 -11M25 -29L33 -20M33 -30L25 -19', null, navy, 4)
  } else if (sleepy) {
    p.path('M-7 -16Q0 -8 7 -17M25 -20Q31 -15 34 -23', null, navy, 3.9)
  } else {
    for (const [x, y, r] of [
      [0, -17, 5.8],
      [30, -22, 4.6],
    ]) {
      p.oval(x, y, r, 1.46 * r, navy)
      p.oval(x + 0.4, y - r * 0.65, r * 0.35, r * 0.35, white)
    }
    if (mood === 'zoom') {
      p.line(-8, -31, 6, -26, navy, 3.2)
      p.line(25, -31, 32, -35, navy, 3.1)
    }
  }
  p.path(
    'M14 -7 Q15 6 24 10 Q45 17 55 1 L56 -9Z',
    dizzy ? '#af3c2e' : orange,
    navy,
    3.5,
  )
  if (dizzy) p.oval(33, 6, 7, 3, '#ff8164')
  p.path(
    'M12 -11 Q17 -19 29 -16 Q41 -12 52 -17 C62 -23 65 -10 56 -5 Q40 4 19 -1 Q8 -3 12 -11Z',
    orange,
    navy,
    3.5,
  )
  p.line(21, -11, 26, -11, '#ffda72', 2.8)
  p.oval(34, -9, 1.5, 1.3, '#c0461a')
  // Folded washcloth rides on the duck's head.
  p.at(-7, -48, 1, dizzy ? -24 : -9, () => {
    p.path(
      'M-17 -12 Q-11 -18 20 -12 L25 -4 Q23 5 16 5 L-17 4 Q-24 2 -17 -12Z',
      '#c3f5fc',
      navy,
      3,
    )
    p.path(
      'M-19 -10Q0 -13 16 -10 Q24 -6 17 -2 L-15 -2Q-22 0 -19 -10Z',
      white,
      navy,
      2.4,
    )
    p.line(-9, -10, -8, -3, '#3788c4', 2.6)
    p.line(-4, -10, -3, -3, '#3788c4', 1.6)
  })
  p.at(-2, 14, 1, flap, () => {
    p.path(
      'M-8 -8Q-18 -4 -31 -9 Q-45 -13 -38 1 Q-39 11 -22 13 Q-2 17 1 5',
      '#ffeb53',
      navy,
      3.2,
    )
    p.path('M-32 1L-23 4M-30 7L-21 8', null, '#fca020', 2.6)
    p.line(-28, -5, -23, -4, white, 2.8)
  })
  p.line(11, 29, 17, 26, '#fffbb0', 3)
}
export function hoop(p, front = false) {
  const arc = (a, b, col, width) => {
    const c = p.c
    c.beginPath()
    c.ellipse(0, 0, 17.5, 41, 0, a, b)
    c.lineWidth = width
    c.strokeStyle = col
    c.lineCap = 'butt'
    c.stroke()
  }
  p.c.save()
  const from = front ? -Math.PI / 2 : Math.PI / 2
  arc(from - 0.058, from + Math.PI + 0.058, navy, 15)
  arc(from, from + Math.PI, '#ff4a31', 10.4)
  for (let i = 0; i < 4; i++) {
    arc(
      from + (i * Math.PI) / 3 - 0.16 * (i > 0),
      from + (i * Math.PI) / 3 + 0.16 * (i < 3),
      white,
      10.5,
    )
  }
  arc(from + 0.41, from + 0.7, '#ffa679', 2.5)
  arc(from + 1.46, from + 1.92, '#ff9876', 2)
  p.c.restore()
}
export function foam(p, x, y, s = 1) {
  p.at(x, y, s, 0, () => {
    p.path(
      'M-60 1Q-73 -5 -57 -9Q-41 -19 -22 -12 Q-42 -27 -41 -34 Q-37 -35 -27 -29 Q-32 -64 -8 -17Q-2 -34 3 -33Q10 -30 6 -15Q19 -45 32 -44 Q35 -39 27 -28 Q64 -46 26 -11 Q45 -23 63 -12Q86 0 61 3',
      white,
      '#158ec7',
      2.3,
    )
    p.path(
      'M-37 3L-32 -3L-17 -2L-29 -15L-6 -6L-4 -16 L5 -3L27 -17L18 -3Q40 -9 52 3Z',
      '#6ce4f1',
      null,
    )
    for (const [a, b, r] of [
      [-51, -36, 3.5],
      [37, -52, 3],
      [58, -31, 4.5],
      [-24, -50, 2],
    ])
      p.oval(a, b, r, r * 1.4, white, '#158ec7', 1.5, a < 0 ? -33 : 22)
  })
}
export function mural(p) {
  p.box(0, 0, 360, 318, gradient(p, 10, 295, '#56c6e5', '#a9eee3', '#fff6ae'))
  p.oval(270, 115, 48, 48, '#ff8863')
  p.oval(270, 115, 42, 42, '#ff9e69')
  for (const [x, y, w] of [
    [228, 118, 86],
    [241, 125, 98],
    [266, 133, 96],
    [24, 85, 63],
    [7, 93, 52],
    [124, 151, 89],
    [290, 185, 100],
  ]) {
    p.box(x, y, w, 4, '#faffeb', 3)
  }
  const cloud = (x, y, scale) =>
    p.at(x, y, scale, 0, () => {
      p.path(
        'M-48 0Q-58 0 -55 -7Q-53 -13 -40 -11Q-34 -27 -19 -24Q-6 -41 12 -26Q26 -29 31 -16Q49 -20 51 -8Q64 -4 53 0Z',
        '#f5ffe4',
        null,
      )
    })
  cloud(79, 80, 0.63)
  cloud(347, 152, 0.72)
  cloud(183, 110, 0.54)
  cloud(12, 187, 0.82)
  cloud(296, 176, 0.41)
  p.path(
    'M-19 248 Q67 217 113 132 L145 132 Q196 202 305 239 L378 249 L378 297 H-20Z',
    '#4791c0',
    null,
  )
  p.path(
    'M6 241 Q77 211 116 136 Q91 195 78 217 Q130 175 131 135 Q153 174 237 221 L135 192 L131 212 L115 203 L87 219 L93 206 L57 227Z',
    '#70bbd8',
    null,
  )
  p.path(
    'M69 191 Q97 166 113 132 L145 132 Q170 168 201 187 L160 165 L167 180L141 157L146 166L125 154L109 178L111 162L96 174L98 168Z',
    white,
    null,
  )
  p.path(
    'M-6 216Q43 186 81 229Q137 202 199 235Q287 196 308 213 Q340 194 378 204 V297H-5Z',
    '#49a9a6',
    null,
  )
  p.path(
    'M-20 238Q50 217 128 262Q170 230 228 257Q316 233 390 220V320H-10Z',
    '#2a8e9a',
    null,
  )
  for (let i = 0; i < 10; i++) p.line(0, i * 32, 360, i * 32, '#ffffff64', 1)
  for (let i = 1; i < 12; i++) p.line(i * 32, 0, i * 32, 302, '#38657523', 1.15)
  p.box(0, 266, 360, 39, '#b1e6d9')
  for (let i = 0; i < 17; i++) p.box(i * 23 - 2, 270, 20.5, 22, '#d8f6d5', 1)
  p.box(0, 294, 360, 22, '#99765a')
  p.box(0, 294, 360, 6, '#ffcc86')
  p.line(0, 292, 360, 292, navy, 2.5)
  p.line(0, 304, 360, 304, navy, 2.5)
}
export function bucket(p) {
  p.path('M-24 -9L-19 14Q0 22 20 14L24 -9Z', '#ffa12a', navy, 2.2)
  p.oval(0, -9, 24, 6, '#ffcd4f', navy, 2.4)
  p.oval(0, -8, 17, 2, '#cf651e')
  p.box(-12, -1, 3, 15, '#ffcf63', 1)
  p.text('ゆ', 2, 6, 12, '#ae371f', 'dela')
}
export function pool(p, t) {
  p.box(0, 305, 360, 96, gradient(p, 308, 73, '#25c7d4', '#1787c1'))
  for (let i = 0; i < 19; i++) {
    const u = i * 25 - 38 - (t % 25)
    p.oval(u, 306, 14, 4, '#96fcf3')
    p.oval(u + 7, 317, 17, 4, '#51e1de')
  }
  for (let i = 0; i < 16; i++) {
    const x = ((2500 + i * 89 - t * (0.22 + (i % 4) * 0.25)) % 430) - 53
    const y = 324 + ((i * 31) % 59)
    p.line(x, y, x + 16 + (i % 4) * 6, y, i % 4 ? '#7df8eb' : '#dafff6', 2.7)
    p.line(x + 12, y + 5, x + 22, y + 5, '#36d5e1', 2.5)
  }
}
