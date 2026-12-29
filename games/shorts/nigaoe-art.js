import { ink, paper, red } from './ink.js'

export const mint = '#65c9ad'
export const blush = '#ff767b'
export const pencil = '#382640'
const plum = '#813b57'
const skin = ['#ffd5aa', '#f7ad7c', '#fdbe91', '#ffddac']
const hair = ['#ae81d3', '#883f29', '#323759', '#e5543e']
const heads = [
  'M60 188Q62 112 171 102Q288 113 296 197L307 292Q304 385 183 389Q60 385 52 298Z',
  'M63 199C70 71 280 77 294 198L297 283C312 407 49 430 62 276Z',
  'M63 175Q60 105 171 104C277 102 296 102 296 204L279 322Q250 395 189 395C124 399 89 365 76 294Z',
  'M58 218C58 106 109 94 185 99Q302 102 299 223C301 341 253 393 185 392Q57 386 58 218Z',
]

function curls(p, color) {
  const { oval, path, line } = p
  for (const [x, y, r] of [
    [56, 193, 36],
    [58, 146, 45],
    [92, 113, 39],
    [126, 119, 45],
    [181, 113, 39],
    [215, 104, 40],
    [259, 125, 43],
    [288, 151, 35],
    [304, 194, 30],
  ]) {
    oval(x, y, r, r * 0.94, color, pencil, 3.2)
    p.at(x, y, r / 35, x - y, () => {
      path(
        'M-16 7C-9 27 19 16 19 -2C20 -19 0 -25 -14 -19Q-25 -14 -24 -5',
        null,
        plum,
        2.3,
      )
      line(-18, -9, -14, -13, '#f7cde4', 3.5)
      line(-12, -6, -7, -11, '#f7cde4', 2.7)
    })
  }
}
function hairdo(p, style) {
  const { path, line, oval } = p
  const color = hair[style]
  switch (style) {
    case 0:
      curls(p, color)
      p.at(242, 107, 1, 21, () => {
        for (let i = 0; i < 5; i++)
          p.at(0, 0, 1, 72 * i, () => oval(0, -19, 11, 16, '#ff6170', pencil, 2.5))
        oval(0, 0, 12, 12, '#fddd46', pencil, 2.5)
      })
      break
    case 1:
      for (const side of [-1, 1])
        p.at(
          180,
          190,
          side,
          -2,
          () => {
            path(
              'M115 52Q94 18 107 -24L90 -50Q113 -31 127 -37L130 -20Q150 -22 149 -28Q157 -15 143 -5Q167 -3 172 -16Q170 15 130 11L135 29Z',
              color,
              pencil,
              3.3,
            )
            path('M122 -21Q122 -5 139 -8M116 -5Q118 14 147 5', null, '#eeae6a', 3)
          },
          1,
        )
      path('M146 144Q179 137 219 143M159 133Q175 129 201 134', null, '#c9704c', 2.7)
      oval(124, 137, 20, 9, '#fff7d2', null, 1, -27)
      break
    case 2:
      path(
        'M56 234C29 213 22 141 74 113Q173 122 226 83C345 16 359 141 290 167L291 234Q265 223 260 156C175 183 104 132 96 166L82 228Z',
        color,
        pencil,
        4,
      )
      path(
        'M69 144Q144 153 198 123Q286 58 313 103Q295 91 252 112Q157 169 69 144',
        '#7da6cb',
        null,
      )
      path(
        'M101 144C159 145 207 99 250 91M56 178Q69 144 93 147M218 140Q301 157 311 121',
        null,
        '#acb9de',
        3,
      )
      path('M171 158Q186 135 202 149Q221 160 203 181Q187 192 180 176', null, color, 7)
      for (let i = 0; i < 5; i++)
        line(58 + i * 5, 189, 61 + i * 5, 176, '#927589', 1.5)
      break
    case 3:
      path(
        'M43 229C25 102 110 80 192 79Q320 84 315 233L287 241L265 155L218 155L216 136L207 156L144 152L131 130L130 155L94 159L71 241Z',
        color,
        pencil,
        4,
      )
      path(
        'M86 142Q113 91 154 101M219 103Q279 107 290 159M40 207L63 207M47 216L59 216',
        null,
        '#fa997b',
        5,
      )
      line(88, 197, 54, 172, '#ffe264', 9)
      line(84, 206, 49, 184, '#fff7da', 8)
  }
}
export function head(p, face) {
  const { path, oval, at, cut, line, dots } = p
  const i = face.style
  const color = skin[i]
  const coat = ['#da4276', '#3c6c61', '#4169bd', '#ff9d2f'][i]
  const contour = heads[i]
  if (i === 3) {
    path('M57 193Q15 336 29 347Q75 368 176 364L325 355L306 177Z', hair[i], pencil, 4)
    for (let j = 0; j < 5; j++) {
      line(50 + j * 8, 290, 48 + j * 6, 340, plum, 2.5)
      line(293 + j * 4, 281, 303 + j * 4, 331, plum, 2)
    }
  }
  path('M44 469Q30 372 176 367Q312 365 330 472Z', coat, pencil, 4)
  path('M105 370L135 414L179 392L224 418L269 370Z', paper, pencil, 3.5)
  if (i === 1) path('M181 393L146 384V417L181 399L214 417V381Z', red, pencil, 3)
  for (const side of [-1, 1]) {
    at(
      180,
      251,
      side,
      0,
      () => {
        path('M105 -19C159 -66 166 35 117 36L105 32Z', color, pencil, 4)
        path('M125 -9Q149 -21 139 6Q130 21 129 8L134 2', null, '#be6955', 3)
        if (!(i % 3)) {
          oval(132, 35, 9, 10, '#fff099', pencil, 3)
          oval(130, 32, 3, 3, paper)
        }
      },
      1,
    )
  }
  path(contour, color, pencil, 4.8)
  cut(contour, () => {
    path('M56 144Q28 379 229 375Q280 364 303 298L300 406L47 407Z', '#bb686145', null)
    dots(40, 334, 276, 68, '#802a473b', 4.4, 0.96)
    if (i === 1 || i === 2)
      for (let j = 0; j < 11; j++) {
        const x = j * 12 + 120,
          y = 368 - (j - 5) ** 2 * 0.65
        line(x, y, x + 2, y + 6, '#663a3e94', 2)
      }
    for (const side of [-1, 1]) {
      oval(180 + 84 * side, 275, 30, 17, '#ff826caa')
      for (let j = 0; j < 5; j++) {
        const x = 180 + 84 * side + j * 8 - 15
        line(x, 268 + j, x - 5, 277 + j, '#d344564f', 3.8)
      }
    }
  })
  hairdo(p, i)
}

function eye(p, kind, side) {
  const { oval, path, line, at } = p
  const shade = ['#4171be', '#995341', '#419374', '#80519d'][kind]
  at(
    0,
    0,
    side,
    0,
    () => {
      if (kind === 0 || kind === 3) {
        const rim =
          kind === 0
            ? 'M-31 8Q-17 -43 33 -9Q22 26 -11 18Z'
            : 'M-31 -10Q0 -26 33 1C23 27 -25 31 -31 -10Z'
        path(rim, '#fffdf1', pencil, 3.7)
        p.cut(rim, () => {
          oval(-3, 1, 15.5, 20, shade, pencil, 2.8)
          oval(-2, 0, 9.8, 14, pencil)
          oval(-6, -6, 5.5, 5, 'white')
          oval(1, 4, 2, 2, 'white')
          line(7, 10, 3, 12, '#c0f9eb', 2)
        })
        path(
          kind === 0
            ? 'M-32 8Q-15 -37 33 -14L42 -21L32 -5Q-7 -29 -32 8Z'
            : 'M-31 -14Q1 -24 35 -1L40 -8L34 4Q0 -20 -31 -9Z',
          pencil,
          pencil,
          2,
        )
        path('M-20 -28Q1 -45 28 -30Q5 -38 -17 -24Z', pencil, pencil, 1.4)
        if (kind === 0) {
          for (let j = 0; j < 4; j++)
            line(9 + j * 7, -16 + j, 14 + j * 7, -26 + j, pencil, 3)
        } else {
          path('M-12 24Q13 31 26 17', null, plum, 2.2)
        }
      } else {
        oval(0, 0, 24, kind === 1 ? 21 : 25, paper, pencil, 3.6, kind === 1 ? 22 : 0)
        oval(-4, 0, 11, 14, shade, pencil, 2.5)
        oval(-5, 0, 6.8, 10, ink)
        oval(-8, -5, 3.6, 4, 'white')
        path(
          kind === 1
            ? 'M-31 -18Q-33 -30 -26 -32L28 -41L29 -36Z'
            : 'M-25 -43Q16 -38 25 -27L-25 -32Z',
          pencil,
          pencil,
          2,
        )
        line(27, 1, 35, 5, plum, 2.3)
        line(26, 7, 31, 12, plum, 2.1)
      }
    },
    1,
  )
}
function mouth(p, face) {
  const { path, line } = p
  switch (face.lips) {
    case 0:
      path(
        'M-41 -4Q-11 -19 -3 -9Q6 -19 42 -8C30 12 17 20 -2 18Q-26 16 -41 -4Z',
        '#dc3150',
        pencil,
        3.1,
      )
      path('M-39 -5Q-6 5 40 -8', null, pencil, 2.8)
      line(-14, 8, -5, 10, '#ffcdbc', 3.3)
      break
    case 1:
      path('M-45 -9Q-5 8 42 -12C33 27 -27 34 -45 -9Z', paper, pencil, 3.6)
      path('M-40 -5Q-4 17 37 -7', null, pencil, 1.9)
      for (let i = 0; i < 5; i++)
        line(-24 + i * 12, 0, -21 + i * 10, 14 - (i - 2) ** 2, '#a98a77', 1.6)
      break
    case 2:
      path(
        'M-37 -15C-21 -5 -8 -23 7 -12Q21 -20 36 -5C30 26 -29 28 -37 -15Z',
        '#ec4350',
        pencil,
        3.5,
      )
      path('M-26 -6Q6 -9 23 -1Q-6 19 -26 -6Z', '#5c2936', pencil, 2.1)
      line(-13, 11, -4, 13, '#ffc7b6', 3)
      break
    default:
      path(
        'M-39 2Q-15 -9 4 -4Q29 -8 40 -14Q30 21 -3 18Q-26 18 -39 2Z',
        '#a3324d',
        pencil,
        3.7,
      )
      path('M-20 11Q-5 2 14 10Q10 19 -20 11Z', blush, null)
      path('M0 -5L0 5L13 4L12 -6Z', paper, pencil, 2)
  }
  if (face.style === 1)
    path(
      'M0 -24Q7 -34 27 -27C58 -14 57 -35 52 -40C85 -33 54 -1 24 -8Q8 -9 0 -17Q-16 -3 -36 -9C-60 -16 -74 -38 -50 -45Q-62 -20 -38 -24Q-12 -39 0 -24Z',
      '#713932',
      pencil,
      3.5,
    )
}
export function part(p, face, i, x, y, scale = 1) {
  const { path, oval, at, line } = p
  at(x, y, scale, [2, -4, -4, 3][face.style] * (i === 1 ? -1 : 1), () => {
    if (i < 2) eye(p, face.eyes, i ? 1 : -1)
    if (i === 2) {
      if (face.nose === 0) {
        path('M-3 -32L-23 8Q-7 21 17 8', '#f48a5a', pencil, 3.7)
        line(-9, -7, -14, 2, '#ffe69e', 3.3)
        line(5, 9, 9, 7, pencil, 3)
      } else if (face.nose === 1) {
        path(
          'M-8 -28Q-12 -8 -23 -5C-36 20 24 25 22 0Q20 -9 12 -11',
          '#f37863',
          pencil,
          3.6,
        )
        oval(-9, -3, 7.5, 4.5, '#ffefcb', null, 0, -32)
        oval(8, 10, 4, 2.6, pencil)
      } else {
        path(
          'M-15 -27Q-24 -4 -10 10L-20 8Q-26 -2 -22 -5M7 -25Q4 -18 14 -6Q34 5 12 10L1 9',
          '#ef875d',
          pencil,
          3.4,
        )
        line(-9, 11, -4, 10, ink, 3)
        line(9, 9, 6, 8, ink, 3)
      }
    }
    if (i === 3) mouth(p, face)
    if (i === 4) {
      oval(0, 0, 6.4, 6, pencil)
      line(3, -4, 5, -9, ink, 1.6)
    }
  })
}
export function portrait(p, face, dots) {
  head(p, face)
  dots.forEach(([x, y], i) => part(p, face, i, x, y))
}
export function sheet(p, w, h) {
  p.box(0, 0, w, h, '#fff9e9')
  for (let y = 23; y < h; y += 24) p.line(0, y, w, y, '#75a4d261', 1)
  p.line(26, 0, 26, h, '#db616752', 1.5)
}
export function tape(p, x, y, size, angle, color = '#fbda52ec') {
  p.at(x, y, size, angle, () => {
    p.path(
      'M-46 -11H46L42 -5L47 -2L43 2L46 11L-47 12L-43 8L-48 3L-44 -3L-48 -6Z',
      color,
      null,
    )
    for (let x = -40; x <= 33; x += 8) p.line(x, 10, x + 7, -9, '#ffffff62', 3)
  })
}
