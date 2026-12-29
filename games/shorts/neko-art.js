import { ink, paper, red, bound } from './ink.js'

const coats = [
  ['#ffa430', '#bf531f', '#ec6e25', '#fff8df'],
  ['#46444f', '#272431', '#32303c', '#fffdf1'],
  ['#fffce9', '#705247', '#dbc9bb', '#fffdec'],
]
// Give each regular at the studio a recognizable coat, even when the
// order of their stunts changes. The poster uses the base colours above.
const variants = {
  きなこ: ['#ffce80', '#df8639', '#f79656', '#ffffe8'],
  おこげ: ['#c5764b', '#7c4029', '#985738', '#ffedcf'],
  わさび: ['#909f9e', '#364349', '#758886', '#fffde9'],
  のり: ['#302e3b', '#1f1f27', '#433d4f', '#fff7ea'],
  しらす: ['#fffef5', '#817772', '#cfcad1', '#fffcf8'],
  おでん: ['#ffe8c6', '#9c674f', '#edad8d', '#fffbed'],
}
const peach = '#ff9e93'
const body = 'M-96 174Q-95 106 -53 63L47 62Q94 85 102 170L90 224H-82Z'
const head =
  'M-91 -26C-97 -62 -91 -107 -85 -116Q-82 -122 -76 -119C-63 -114 -39 -97 -27 -81Q0 -87 28 -81C43 -98 66 -113 82 -118Q87 -120 89 -112Q97 -67 91 -28C100 -19 104 -7 105 5L114 2L107 17L119 21L104 32C96 64 50 81 4 82C-55 84 -90 64 -104 38L-115 33L-108 25L-120 17L-106 15C-107 2 -102 -14 -91 -26Z'
const bib =
  'M-106 61Q-87 32 -50 28C-24 25 -14 13 -7 -6Q-2 -18 5 -6C19 21 23 24 54 27Q95 31 110 56L57 103L-73 98Z'
const leftEar =
  'M-79 -97Q-77 -102 -72 -98Q-56 -88 -47 -72Q-67 -64 -80 -47Q-83 -74 -79 -97Z'
const rightEar = 'M48 -72Q62 -89 76 -97Q80 -99 81 -92L80 -46Q68 -64 48 -72Z'
const muzzle =
  'M-33 15Q-17 14 -5 7Q2 3 12 10Q22 13 35 16C58 25 51 56 31 59Q12 65 1 53Q-11 64 -30 59C-55 53 -55 20 -33 15Z'

function clothes(p, cat, fur, shadow, chest) {
  const { path, cut, line, oval, dots } = p
  path(body, fur, ink, 4.2)
  cut(body, () => {
    path(
      'M-47 72L-14 77L48 65Q28 98 39 122Q51 145 47 187L-51 189Q-35 134 -48 109Z',
      chest,
      null,
    )
    path(
      'M-107 154Q-80 96 -36 94Q17 90 61 103L98 151L130 49L-77 37Z',
      '#60283c38',
      null,
    )
    dots(-105, 70, 210, 48, '#4227344d', 4, 0.75)
    if (cat.coat !== 2) {
      path(
        'M-97 130Q-70 119 -65 132Q-77 130 -97 149M99 136Q70 127 71 139Q90 140 102 152',
        shadow,
        null,
      )
    }
  })
  path(
    'M-70 69Q-9 90 68 67L68 84Q-9 110 -72 84Z',
    cat.coat === 1 ? '#62bec0' : red,
    ink,
    3,
  )
  if (cat.coat === 0) {
    path(
      'M-4 95C-24 76 -46 75 -47 84L-46 115Q-45 128 -8 107L6 105C33 118 42 123 45 116L47 82Q43 73 7 93Z',
      '#f54533',
      ink,
      3.5,
    )
    path(
      'M-41 118L-15 94L-10 110L-37 121M40 118L11 98L11 109L37 121',
      '#bf2928',
      null,
    )
    path('M-31 93L-10 99M28 95L11 99', null, ink, 2.5)
    path('M-11 94Q-10 88 -4 88L7 88Q12 91 11 103L8 110Q-3 113 -11 108Z', red, ink, 3)
  } else if (cat.coat === 1) {
    path('M-14 97L-24 158L-5 178L19 160L10 98Z', '#2959ad', ink, 3.5)
    path(
      'M-18 121L13 103L15 115L-21 133M-24 152L17 128L17 140L-20 161Z',
      '#7ccbcd',
      null,
    )
    path('M-20 83H19L11 103H-12Z', '#3460b4', ink, 3.5)
  } else {
    oval(0, 106, 18, 18, '#ffc13a', ink, 3.6)
    line(-17, 99, 16, 99, ink, 2.6)
    oval(-1, 107, 4, 4, ink)
    line(-1, 109, 0, 123, ink, 3)
    oval(-7, 94, 3, 1.8, paper)
  }
}
export function paw(p, fur = '#fff8df') {
  p.path(
    'M-45 110L-41 38C-72 26 -71 -18 -48 -21C-55 -59 -19 -68 -11 -46C6 -75 35 -56 31 -34C62 -52 85 -4 57 20Q51 36 40 41L48 114Z',
    fur,
    ink,
    5,
  )
  p.path(
    'M-27 24C-47 22 -39 1 -22 0C-16 -19 7 -20 14 -3C33 -5 42 14 29 22C21 30 9 24 -1 23Q-17 26 -27 24',
    '#fb8b8e',
    ink,
    3,
  )
  for (const [x, y, a] of [
    [-46, -2, -28],
    [-28, -31, -8],
    [10, -35, 10],
    [44, -12, 29],
  ]) {
    p.oval(x, y, 9, 13, '#fc9397', ink, 2.5, a)
    p.oval(x - 3, y - 5, 2, 3, '#ffd9c4')
  }
}
function eye(p, x, y, side, s) {
  const { path, oval, at, line } = p
  const blink = s.eyes
  const dilate = bound((s.size - 0.82) * 1.58)
  at(x, y, 1, side * 4, () => {
    if (blink > 0.83) {
      path('M-23 -2Q-3 13 22 -2', null, ink, 4.4)
      line(-18, 8, -13, 10, ink, 1.7)
      return
    }
    at(
      0,
      0,
      1,
      0,
      () => {
        oval(0, 0, 25.5, 28, paper, ink, 3.6)
        const u = -side * 4 - s.steer * 0.064
        const v = -3 + 2.5 * dilate
        const blue = s.cat.name === 'しらす' || s.cat.name === 'わさび'
        const iris = blue ? '#60cce9' : s.cat.coat === 1 ? '#b5ca60' : '#f5be43'
        oval(u, v, 17 + dilate * 2, 21 + dilate * 2, iris, ink, 2.4)
        oval(u - 0.4 * side, v - 1, 11 + dilate * 7, 18 + dilate * 3, ink)
        oval(u - 5.2, v - 10, 5, 5.4, '#fff')
        oval(u + 5, v - 4.4, 2.2, 2.2, '#fff')
      },
      Math.max(0.12, 1 - blink),
    )
  })
}
export function cat(p, s) {
  const { path, cut, line, oval, at, dots } = p
  const { cat, tongue } = s
  const [fur, stripes, shadow, chest] = variants[cat.name] ?? coats[cat.coat]
  clothes(p, cat, fur, shadow, chest)
  at(0, 0, 1, s.tilt, () => {
    path(head, fur, ink, 4.8)
    cut(head, () => {
      if (cat.coat === 2) {
        if (cat.name !== 'しらす') {
          const colour = cat.name === 'おでん' ? '#bd7847' : '#f7973b'
          path('M-109 -130L-13 -95C-23 -50 -52 -24 -108 -26Z', colour, null)
          path('M103 -124L25 -103Q54 -14 104 -17Z', '#484249', null)
          oval(88, 49, 25, 21, colour)
        }
      } else if (cat.coat === 0) {
        path(
          'M-12 -93Q-9 -58 1 -51Q12 -69 10 -94M-42 -86Q-36 -62 -24 -56Q-22 -72 -28 -89M23 -92Q22 -75 24 -57Q36 -67 40 -88',
          stripes,
          null,
        )
        path(
          'M-109 -21Q-94 -17 -74 -1Q-86 0 -108 -6M-114 1L-78 15L-111 17M110 -23Q89 -14 75 0L111 -9M111 0L81 16L117 14',
          stripes,
          null,
        )
      } else {
        path(
          'M-73 -78Q-34 -80 -18 -66L-49 -94M59 -75L15 -65Q32 -78 49 -83',
          '#696475',
          null,
        )
        if (cat.name === 'わさび')
          path('M-32 -95Q-20 -35 -1 -25Q14 -45 16 -95Z', chest, null)
      }
      path(bib, chest, null)
      path('M-106 8Q-86 69 0 72Q83 71 114 12L95 89H-92Z', '#311b351c', null)
      dots(-115, 62, 230, 27, '#632f332e', 4, 0.85)
    })
    path(head, null, ink, 4.8)
    path(leftEar, peach, ink, 2.8)
    path(rightEar, peach, ink, 2.8)
    path(
      'M-83 -55L-69 -52L-76 -65L-60 -58M83 -57L73 -55L78 -66L64 -60',
      fur,
      ink,
      2.1,
    )
    for (const side of [-1, 1]) {
      const brow = cat.coat === 1 ? paper : ink
      line(36 * side, -40, 48 * side, -44, brow, 3)
      eye(p, side * 43, -6, side, s)
      oval(side * 73, 27, 16.5, 9, '#ff8e74')
      for (let i = -1; i <= 1; i++)
        line(73 * side + i * 7, 23, 70 * side + i * 7, 31, '#972f2e', 1.5)
      at(
        0,
        0,
        side,
        0,
        () => {
          path('M84 18Q111 7 129 7M87 28L134 31M81 38L119 53', null, ink, 2.9)
        },
        1,
      )
    }
    path(muzzle, chest, null)
    if (tongue > 0.04) {
      oval(0, 43, 14, 9 + tongue * 10, '#45212b', ink, 2.8)
      at(
        0,
        47,
        1,
        6,
        () => {
          path('M-12 -1Q-2 -7 11 -1C20 42 -21 41 -12 -1Z', '#ff8587', ink, 2.8)
          line(0, 2, 0, 12, '#a94452', 1.5)
        },
        tongue,
      )
    }
    path('M-25 32C-18 49 -2 41 0 28C4 42 23 47 26 31M0 28L0 19', null, ink, 3.3)
    path('M-10 14Q-11 10 -5 10H6Q13 10 10 16L4 22Q-1 27 -6 21Z', '#ef7677', ink, 3.1)
    for (const side of [-1, 1]) {
      oval(25 * side, 21, 1.7, 1.6, ink)
      oval(35 * side, 27, 1.6, 1.6, ink)
      oval(38 * side, 17, 1.5, 1.5, ink)
    }
  })
  if (s.paw > 0.02) at(-37, 138 - s.paw * 130, 0.4 + 0.9 * s.paw, -24, () => paw(p))
}

export function backdrop(p, w, h) {
  const fill = p.c.createLinearGradient(0, 0, 0, h)
  fill.addColorStop(0, '#44b5d5')
  fill.addColorStop(0.9, '#b6f1ea')
  p.box(0, 0, w, h, fill)
  for (let x = 5; x < w + 20; x += 24) {
    p.line(x, 0, x - 16, h, '#ffffff26', 2)
    p.line(x - 4, 0, x - 20, h, '#16577c12', 5)
  }
  p.dots(1, 1, w, 88, '#14547630', 5, 0.98)
}
export function photo(p, shot, x, y, w, h) {
  p.frame(x, y, w, h, () => {
    p.at(x, y, w / 300, 0, () => {
      backdrop(p, 300, 340)
      p.at(150 + shot.x, (h / w) * 153, 1, 0, () => {
        p.at(0, shot.y, shot.size, 0, () => cat(p, shot))
      })
    })
  })
}
