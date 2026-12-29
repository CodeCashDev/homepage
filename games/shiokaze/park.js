import { pen, ink, white, cream, gold, coral, shade, sparkle } from './art.js'
import { plate, WIDTH, HEIGHT, unit, clamp } from './league.js'
const mid = plate.x
const times = [
  [
    '#1265cf',
    '#249bfa',
    '#85e4ff',
    '#fffee9',
    '#bae3fb',
    '#539ac2',
    '#197e92',
    '#189eca',
    '#47e3e2',
  ],
  [
    '#2959c9',
    '#3593ff',
    '#aaeafe',
    '#fff9da',
    '#b9daff',
    '#749aba',
    '#327783',
    '#3a99cf',
    '#73dfec',
  ],
  [
    '#5345a8',
    '#e48589',
    '#ffcf68',
    '#fff3ac',
    '#ffb178',
    '#9d7083',
    '#384d75',
    '#92799c',
    '#fca85c',
  ],
  [
    '#071331',
    '#153776',
    '#546ec6',
    '#a4bbff',
    '#44599a',
    '#374878',
    '#142e59',
    '#244574',
    '#477da7',
  ],
]
function rand(initial) {
  let seed = initial
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function cloud(p, x, y, size, colors, flip = 1) {
  const { at, path, oval } = p
  const light = colors[3],
    shade = colors[4]
  at(
    x,
    y,
    size * flip,
    0,
    () => {
      path(
        'M-244 0Q-236 -13 -188 -16Q-197 -28 -165 -34Q-167 -45 -142 -48Q-144 -64 -125 -68Q-126 -95 -97 -88Q-98 -120 -72 -113Q-84 -158 -43 -154C-41 -213 38 -202 43 -168Q71 -177 76 -135Q112 -138 108 -102Q140 -99 137 -79Q179 -89 167 -52Q202 -56 194 -27Q202 -33 216 -18L276 -9Q286 1 250 -2Z',
        light,
        null,
      )
      path(
        'M-239 -1L-139 -21L-159 -28Q-122 -31 -128 -49Q-97 -39 -84 -72Q-58 -51 -35 -82Q23 -54 37 -97Q82 -85 72 -122Q91 -123 102 -108Q98 -73 134 -70L117 -55Q120 -45 155 -49L150 -38L184 -31L188 -19L135 -16L238 -9L185 -2Z',
        shade,
        null,
      )
      path(
        'M-54 -126Q-33 -143 -8 -147Q-37 -127 -34 -118L-1 -123L-17 -107Q-44 -119 -62 -105Z',
        shade,
        null,
      )
      for (const [a, b, r] of [
        [-54, -21, 23],
        [0, -39, 25],
        [46, -41, 16],
        [63, -33, 32],
        [87, -15, 9],
        [-152, -5, 31],
        [-88, -27, 8],
      ])
        oval(a, b, r, r * 0.26, light)
      path(
        'M-257 4L-74 -1L-50 2L-177 9M10 7L133 5L237 14L70 14M-104 -66L-38 -68L-55 -64Z',
        light,
        null,
      )
    },
    size,
  )
}

function sky(p, sky, dice) {
  const colors = times[sky]
  const { c, box, oval, path, at, line } = p
  box(-500, -560, 2200, 817, shade(c, 0, -460, 0, 140, ...colors.slice(0, 3)))
  if (sky === 3) {
    for (let i = 0; i < 197; i++) {
      const x = dice() * 2020 - 440,
        y = dice() * 542 - 450
      oval(x, y, i % 6 === 0 ? 1.6 : 0.8, 1.1, '#fffeeabc')
      if (i % 11 === 0) sparkle(p, x, y, 4, cream)
    }
  }
  const sunX = sky === 2 ? 733 : sky === 3 ? 441 : 677
  const sunY = sky === 2 ? 105 : sky === 3 ? 18 : -234
  const glow = c.createRadialGradient(sunX, sunY, 30, sunX, sunY, 162)
  glow.addColorStop(0, sky === 3 ? '#8bacff70' : '#fffbb085')
  glow.addColorStop(1, '#fffeeb00')
  oval(sunX, sunY, 162, 162, glow)
  oval(
    sunX,
    sunY,
    sky === 2 ? 44 : 35,
    sky === 2 ? 44 : 35,
    sky === 3 ? '#e5eeff' : '#fffbdc',
  )
  for (let i = -1; i < 6; i++) {
    cloud(
      p,
      i * 447 - 172,
      130 - dice() * 26,
      0.51 + dice() * 0.49,
      colors,
      i % 2 === 0 ? 1 : -1,
    )
  }
  for (const [x, y, k, f] of [
    [125, 111, 0.85, 1],
    [317, 122, 0.45, -1],
    [991, 112, 0.85, -1],
    [758, 128, 0.26, 1],
    [1273, 129, 0.56, 1],
    [-157, 124, 0.76, -1],
    [334, -196, 0.6, 1],
    [940, -129, 0.49, -1],
  ])
    cloud(p, x, y, k, colors, f)
  if (sky < 3) {
    path('M308 69Q659 8 1095 -201L1096 -198Q719 -3 308 69Z', '#fffbe699', null)
    path('M410 57Q742 4 1013 -144Q731 12 410 57Z', '#fffeec8b', null)
  }
  box(-498, 136, 2180, 102, shade(c, 0, 135, 0, 210, colors[7], colors[8]))
  line(-492, 136, 1620, 136, sky === 3 ? '#778fcf' : '#e0fff6', 2.2)
  for (let i = 0; i < 490; i++) {
    const x = dice() * 2110 - 480,
      y = dice() * 71 + 138
    const shine = Math.abs(x - sunX) < 18 + dice() * 93
    line(
      x,
      y,
      x + dice() * 20 + 2,
      y,
      shine ? (sky === 2 ? '#ffef9abb' : '#fffeebba') : '#e4ffff5c',
      0.8 + dice() * 1.7,
    )
  }
  for (let j = -1; j < 3; j++) {
    const x = 312 + j * 589
    at(x, 140, 1, 0, () => {
      path(
        'M-184 1Q-94 -16 -47 -11L-4 -31Q26 -42 54 -28L77 -18L95 -23L126 -16L149 -19L199 0Z',
        colors[5],
        null,
      )
      path(
        'M-194 2Q-104 -5 -86 -11L-39 -4L-12 -12L4 -9L42 -17Q90 -13 139 0Z',
        colors[6],
        null,
      )
    })
  }
  // The white bridge and dotted sails give the eye a stationary horizon.
  at(642, 149, 1, 0, () => {
    const bridge = sky === 3 ? '#809dd3' : '#eef3e5'
    line(-252, -7, 212, -7, colors[5], 5)
    for (const x of [-151, 58]) {
      box(x - 4, -52, 8, 58, colors[5])
      box(x - 5, -54, 5, 49, bridge)
      box(x - 5, -55, 7, 4, coral)
    }
    path('M-247 -10Q-177 -12 -151 -52Q-45 20 58 -52Q109 -14 202 -10', null, bridge, 2.1)
    for (let x = -143; x < 58; x += 13) {
      const q = (x + 151) / 209
      line(x, -49 + 134 * q * (1 - q), x, -9, bridge, 1.2)
    }
    line(-252, -10, 212, -10, bridge, 2.3)
  })
  for (const [x, y, size] of [
    [381, 165, 0.72],
    [633, 161, 0.6],
    [749, 171, 0.75],
    [815, 151, 0.44],
    [-123, 165, 1],
    [1314, 164, 0.82],
  ])
    at(x, y, size, 0, () => {
      path('M-17 -2L18 -4L11 2H-11Z', ink, null)
      path('M-12 -6L1 -29V-6ZM5 -22L15 -7L5 -6Z', cream, null)
      path('M-9 -11L1 -19V-16Z', coral, null)
      line(-19, 5, 19, 4, '#d7feff', 1)
    })
}

function town(p, sky, dice) {
  const { at, oval, path, box, line } = p
  const night = sky === 3
  const roof = ['#316484', '#d8623f', '#395470', '#bb5942', '#557ca2']
  // A hillside fishing village, with a second, sparser shoreline beyond it.
  for (const sign of [1, -1])
    at(
      sign === 1 ? 0 : 1202,
      0,
      sign,
      0,
      () => {
        path(
          'M-500 186L-500 91L-145 47Q-70 67 31 43L91 66L124 63L192 108L250 96L299 120L369 139L405 184Z',
          times[sky][6],
          null,
        )
        for (let i = 0; i < 99; i++) {
          const x = dice() * 730 - 400
          const y = 77 + Math.max(0, x) * 0.27 + dice() * 36
          oval(
            x,
            y,
            27 + dice() * 31,
            14 + dice() * 22,
            i % 2 === 0 ? '#2a8477' : '#2a6e68',
          )
          oval(x - 5, y - 8, 21, 12, i % 3 === 0 ? '#70a648' : '#43965f')
        }
        for (let row = 0; row < 4; row++) {
          for (let j = 0; j < 14; j++) {
            const x = j * 42 + row * 19 - 219
            const y = 77 + Math.max(0, x) * 0.238 + row * 20 + dice() * 9
            const w = 23 + dice() * 22,
              h = 19 + dice() * 24
            const color = roof[(row * 5 + j) % 5]
            box(
              x,
              y - h * 0.2,
              w,
              h,
              night ? '#647491' : j % 3 === 0 ? '#f7d591' : '#fff2ce',
              1,
            )
            box(x + w * 0.6, y - h * 0.2, w * 0.4, h, night ? '#3d4960' : '#b2baba')
            at(x - 3, y - h * 0.2, w / 37, 0, () =>
              path('M-2 3L5 -6L30 -7L44 2Z', color, null),
            )
            for (let k = 0; k < Math.floor(w / 8); k++)
              box(x + 3 + k * 7, y + 1, 4, 6, night ? gold : '#468397')
          }
        }
        for (let i = 0; i < 48; i++) {
          const x = dice() * 720 - 340,
            y = dice() * 13 + 163
          oval(x, y, 22 + dice() * 14, 11 + dice() * 7, '#195552')
          oval(x - 5, y - 8, 16, 8, i % 2 ? '#569747' : '#67a954')
        }
      },
      1,
    )
  at(868, 167, 1, 0, () => {
    path('M-71 9L-44 -12L-18 -13L3 -19L44 -9L80 4Z', '#334978', null)
    path('M-70 7L-41 -17L29 -22L61 1L16 -6L-20 0Z', '#328960', null)
    path('M-12 -16L-7 -80H9L14 -15Z', white, ink, 1.5)
    path('M4 -77L10 -76L13 -14H4Z', '#c4cce0', null)
    path('M-11 -38L-10 -52L10 -52L11 -38ZM-9 -62V-75H9L10 -62Z', coral, null)
    box(-11, -88, 22, 13, navyColor, 1)
    box(-7, -86, 14, 8, '#ffea6e')
    path('M-14 -89L0 -100L14 -89Z', coral, ink, 1.4)
    line(0, -99, 0, -105, ink, 2)
    line(-13, -77, 14, -77, ink, 2)
    box(-3, -26, 6, 10, ink)
    if (night) path('M-4 -86L-282 -135L-286 -79L-5 -79Z', '#fff5963b', null)
  })
}
const navyColor = '#20375c'

function tower(p, x, y, night, dir) {
  p.at(
    x,
    y,
    dir,
    0,
    () => {
      const { line, box, oval, path } = p
      for (let j = 0; j < 5; j++) {
        line(-11, j * 30 + 10, 11, j * 30 + 36, '#3c637c', 2.4)
        line(11, j * 30 + 10, -11, j * 30 + 36, '#62869b', 2.4)
      }
      for (const dx of [-11, 11]) {
        line(dx, 7, dx, 156, '#254859', 6)
        line(dx - 1, 7, dx - 1, 156, '#7899af', 2)
      }
      p.at(0, 0, 1, -5, () => {
        box(-58, -24, 116, 51, '#24455e', 4, ink, 2)
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 8; i++) {
            const a = i * 14 - 49,
              b = j * 14 - 14
            oval(a, b, 5.5, 5.5, night ? '#fffec1' : '#d3eeef')
            if (!night) oval(a + 1, b + 2, 4, 3.5, '#86aac3')
          }
        line(-61, 28, 62, 28, '#3b5871', 4)
        if (night) {
          const g = p.c.createRadialGradient(0, 0, 12, 0, 0, 100)
          g.addColorStop(0, '#ffffc780')
          g.addColorStop(1, '#fffaca00')
          oval(0, 0, 100, 100, g)
        }
      })
      path('M-21 42L21 42V45H-21Z', ink, null)
    },
    1,
  )
}

function stands(p, sky, dice, fence) {
  const { path, line, oval, box, at } = p
  for (const x of [140, 1031]) tower(p, x, 46, sky === 3, x === 140 ? 1 : -1)
  for (const d of [1, -1])
    at(
      d > 0 ? 0 : 1152,
      0,
      d,
      0,
      () => {
        path(
          'M-472 233L-472 124H-68L32 140L179 152L307 180L385 208L323 244Z',
          '#24445b',
          null,
        )
        for (let row = 0; row < 6; row++) {
          at(-406, 115 + row * 13, 1, 0, () => {
            const hats = [
              '#fef4dd',
              '#98cdda',
              '#f8b532',
              '#1e96b8',
              '#f9e2c7',
              '#f54a2a',
              '#2c567f',
            ]
            for (let i = 0; i < 69; i++) {
              const x = i * 11 + dice() * 4
              const y = (x / 700) ** 3 * 64 + dice() * 4
              const col = hats[Math.floor(dice() * hats.length)]
              oval(x, y, 5, 5.6, '#f5bb89')
              oval(x, y - 3, 5.8, 3.8, col)
              oval(x, y + 6, 6, 4, col)
            }
          })
        }
        path(
          'M-411 103L-24 106L198 149L337 187L332 194L200 158L-29 121L-411 119Z',
          '#366d91',
          ink,
          1.8,
        )
        path('M-410 104L-9 105L198 148L347 190L197 153L-10 113L-410 109Z', cream, null)
        for (const x of [43, 97, 166, 231, 294]) {
          const y = 108 + x * 0.235
          line(x, y + 14, x, y - 36, '#faf4ce', 2)
          at(x, y - 36, 1, 0, () => path('M0 0L29 7L0 15Z', x % 2 ? coral : gold, ink, 0.8))
        }
      },
      1,
    )
  for (const d of [1, -1])
    at(
      d === 1 ? 0 : 1152,
      0,
      d,
      0,
      () => {
        path('M-500 178L-44 184L118 215L112 261L-500 421Z', '#254655', null)
        path('M-500 204L-15 210L91 228L-500 227Z', '#16374e', null)
      },
      1,
    )
  if (sky >= 2) box(-500, 2, 2200, 239, sky === 2 ? '#ed733827' : '#12205267')
  const wall =
    'M-500 348Q-38 213 404 189Q578 178 781 190Q1178 208 1714 347L1714 454Q1041 256 773 237Q579 225 404 238Q80 259 -500 445Z'
  path(wall, '#125457', '#103c4d', 4)
  p.cut(wall, () => {
    for (let x = -460; x < 1680; x += 62) {
      line(x, 167, x, 401, '#0b3f49', 2)
      line(x + 3, 167, x + 3, 401, '#1e6965', 1.5)
    }
    for (let i = 0; i < 8; i++) {
      const x = i * 231 - 219
      const y = 204 + (x - mid) ** 2 * 0.000159
      at(x, y, 1, (x - mid) * 0.017, () => {
        if (x > 450 && x < 725) return
        const backgrounds = ['#164686', '#116862', '#ab362e', '#174971']
        box(-88, -14, 176, 28, backgrounds[i % 4], 2, '#ffffff40', 1)
        p.text(
          ['SHIOKAZE', 'みなと水産', '夕凪サイダー', 'かもめ交通'][i % 4],
          0,
          0,
          17,
          cream,
          i % 4 ? 'jp' : 'dela',
          153,
        )
      })
    }
  })
  path('M-500 348Q-38 213 404 189Q578 178 781 190Q1178 208 1714 347', null, '#ffc442', 6)
  path('M-500 345Q-38 210 404 186Q578 175 781 187Q1178 205 1714 344', null, '#fff798', 2)
  if (fence !== null)
    at(465, 201, 1, -3, () => p.text(fence + 'm', 0, 5, 21, cream, 'dela', 78))
  for (const x of [35, 1117]) {
    line(x, 71, x, 292, '#986d2c', 7)
    line(x - 2, 71, x - 2, 292, '#ffdf53', 4.5)
  }
}

function diamond(p, sky, dice) {
  const { path, box, oval, at, cut, line, c } = p
  const grass = 'M-500 443Q26 252 402 233Q583 220 777 233Q1196 256 1696 443L1696 810H-500Z'
  const turf = shade(c, 0, 218, 0, 600, '#59b651', '#91c951', '#379a50', '#3c9d56')
  path(grass, turf, '#184837', 3)
  cut(grass, () => {
    for (let j = -16; j <= 16; j += 2) {
      const top = mid + 32 * j,
        base = mid + j * 194
      path(
        new Path2D('M' + top + ' 220L' + base + ' 754h194L' + (top + 32) + ' 220Z'),
        '#25824c33',
        null,
      )
    }
    path(
      'M-140 425Q-6 268 590 263Q1139 263 1390 428L1392 455Q1092 268 584 282Q148 287 -140 448Z',
      '#ce8848',
      null,
    )
    path('M-78 454L590 259L1211 423L1153 466L589 280L-8 493Z', '#f1b965', null)
    path('M-80 456L591 590L1271 391L1267 462L585 678L-69 522Z', '#e6a355', null)
    path('M-414 364L591 556L1584 324L1584 400L595 616L-414 428Z', '#eeae5e', null)
    box(576, 264, 34, 9, cream, 3, '#bd7942', 1)
    oval(mid, 322, 113, 24, '#bc753e')
    oval(mid, 319, 109, 23, '#f8bc6d')
    oval(mid, 318, 71, 13, '#e59a52')
    box(mid - 27, 315, 53, 6, cream, 1)
    oval(
      mid,
      577,
      424,
      161,
      shade(c, 0, 414, 0, 650, '#d58b46', '#f2b86e', '#df924e'),
      '#b57842',
      2.7,
    )
    oval(mid - 16, 581, 398, 149, '#ffd48455')
    for (let j = 0; j < 800; j++) {
      const x = dice() * 1210 - 23,
        y = 230 + dice() * 430
      const sand = ((x - mid) / 422) ** 2 + ((y - 577) / 154) ** 2 < 1
      oval(
        x,
        y,
        dice() * 3 + 0.7,
        0.5 + dice() * 0.65,
        sand ? (j % 2 ? '#98542a43' : '#fff4aa79') : j % 2 ? '#17423927' : '#cff06356',
      )
    }
    path('M-410 343L593 596L1552 346', null, '#fff8d9', 5)
    path(
      'M220 486L443 486L416 633L139 633ZM756 486L958 486L1075 633L790 633Z',
      null,
      '#fffbe5b0',
      4.2,
    )
    path('M528 546H651L662 575L593 599L517 575Z', '#a9643c', null)
    path('M528 541H651L662 570L593 594L517 570Z', '#fffee3', '#c88f5d', 2)
    path('M540 548H641L650 567L593 586L527 567Z', null, '#f1dcc0', 3)
    for (let j = 0; j < 16; j++) {
      const x = 160 + dice() * 802,
        y = 530 + dice() * 116
      if (Math.abs(x - mid) > 91) line(x, y, x + 10 + dice() * 18, y - 2, '#a8592d33', 2.1)
    }
  })
  if (sky === 2) box(-450, 228, 2100, 542, '#ed6e3121')
  if (sky === 3) box(-450, 230, 2100, 542, '#15244830')
}

// Cache the large scene once per opponent. The flight camera can zoom out
// past both foul lines and above the upper edge of the batting view.
export function makePark(skyIndex, fence, scale) {
  const layer = document.createElement('canvas')
  layer.width = Math.round(2100 * scale)
  layer.height = Math.round(1200 * scale)
  const c = layer.getContext('2d')
  const p = pen(c)
  c.scale(scale, scale)
  c.translate(460, 530)
  const dice = rand(5243023)
  sky(p, skyIndex, dice)
  town(p, skyIndex, dice)
  stands(p, skyIndex, dice, fence)
  diamond(p, skyIndex, dice)
  return layer
}

export function atmosphere(p, sky, t) {
  if (sky < 3)
    for (let i = 0; i < 4; i++) {
      const x = ((t * 16 + 345 + i * 33) % 1710) - 140
      const y = 48 + i * 11 + Math.sin(t * 0.87 + i * 2) * 10
      const wing = -5 * Math.sin(t * 5 + i * 3)
      p.at(x, y, 0.72 - i * 0.08, 0, () => {
        p.line(0, 0, 8, wing - 5, ink, 2.4)
        p.line(-9, wing - 6, 0, 0, ink, 2.4)
      })
    }
  for (let i = 0; i < 19; i++) {
    const phase = Math.sin(i * 23 + t * 3)
    if (phase > 0.3) sparkle(p, 381 + i * 22, 145 + ((i * 13) % 30), 2 + phase * 2, white)
  }
}
