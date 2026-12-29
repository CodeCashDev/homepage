// Draw the posters at print resolution. Wide and tall are separate layouts,
// so the title and the punch line in the picture survive on a phone.
import { pen, burst, paper, ink, red } from '../games/shorts/ink.js'
import { cat, backdrop, paw } from '../games/shorts/neko-art.js'
import { portrait as catShot } from '../games/shorts/neko.js'
import { president, microphone, wig } from '../games/shorts/ojigi-art.js'
import { portrait, pencil, sheet, tape } from '../games/shorts/nigaoe-art.js'

export function title(p, str, size, x, y, options = {}) {
  const { c } = p
  const {
    fill = ink,
    font = 'dela',
    outline = paper,
    rim = ink,
    edge = 6,
    tracking = -0.05,
    drop = 4,
    rotations = [],
    arc = 0,
    scale = 1,
    skew = 0,
  } = options
  const letters = [...str],
    center = (letters.length - 1) / 2
  c.save()
  c.translate(x, y)
  c.scale(scale, 1)
  c.transform(1, 0, skew, 1, 0, 0)
  c.font = '400 ' + size + 'px ' + font + ',jp,sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const passes = [
    [rim, edge * 2 + 5, drop],
    [rim, edge * 2 + 5, 0],
    [outline, edge * 2, 0],
    [fill, font === 'yuji' ? size / 23 : 0, 0],
  ]
  for (const [color, width, offset] of passes) {
    if (!color) continue
    for (const [i, ch] of letters.entries()) {
      const pos = i - center
      const tone = typeof color === 'string' ? color : color[i]
      const cx = pos * size * (1 + tracking),
        cy = arc * pos * pos + offset
      p.at(cx, cy, 1, rotations[i], () => {
        c.lineWidth = width || 0.01
        c.fillStyle = c.strokeStyle = tone
        if (width) c.strokeText(ch, 0, 0)
        c.fillText(ch, 0, 0)
      })
    }
  }
  c.restore()
}
function action(p, x, y, scale, angle, color = ink) {
  p.at(x, y, scale, angle, () => {
    p.path(
      'M-6 -1L-18 -29Q-16 -36 -10 -33L-1 -2ZM5 -2L9 -40L18 -40L11 -1ZM17 2L32 -19L37 -13L21 6Z',
      color,
      null,
    )
  })
}
const catLogo = (p) => {
  p.at(0, 0, 1, -4, () => {
    title(p, '証明写真', 73, 0, 18, {
      fill: '#1d2a43',
      tracking: -0.038,
      skew: -0.05,
      drop: 6,
    })
    title(p, 'ねこの', 51, -17, -45, {
      fill: '#e74921',
      tracking: 0,
      rotations: [-9, 7, -4],
      arc: 2,
      edge: 5,
    })
    p.at(92, -37, 0.95, 11, () => {
      p.box(-29, -16, 58, 35, '#364358', 5, ink, 3)
      p.box(-21, -22, 16, 7, red, 2, ink, 3)
      p.box(-26, -11, 52, 12, '#fff5d5', 2)
      p.oval(4, 0, 16, 16, paper, ink, 3)
      p.oval(4, 0, 11, 11, '#4bacc2', ink, 3)
      p.oval(2, -4, 4, 4, '#fff')
      p.oval(-18, -4, 3, 3, red)
      p.spark(31, -19, 11, '#fff')
    })
  })
}
const catArt = (p) => {
  const { c, box, line, at, frame, spark } = p
  const s = catShot({ coat: 0, side: 1, blink: 39, prank: 2, drift: 0 }, 91, 0)
  at(-117, -24, 0.76, -15, () => {
    box(-70, -78, 150, 192, ink)
    box(-74, -82, 150, 192, paper, 1, ink, 3.5)
    frame(-64, -72, 130, 148, () => {
      box(-64, -72, 130, 148, '#ff8360')
      at(-2, 14, 0.59, 0, () => cat(p, { ...s, tilt: 10, eyes: 1, cat: { coat: 1 } }))
    })
    line(-52, 91, 46, 91, ink, 2)
  })
  at(6, -11, 1, 7, () => {
    box(-127, -114, 279, 283, ink)
    box(-133, -120, 279, 283, paper, 2, ink, 3.4)
    frame(-122, -109, 257, 242, () => {
      at(-122, -109, 1, 0, () => backdrop(p, 257, 242))
      burst(p, -1, 17, 230, '#fffef472', 27, 0.44)
      at(0, 21, 1.1, -10, () => cat(p, { ...s, tilt: -3, size: 1.25, tongue: 0.29 }))
    })
    box(-122, -109, 257, 242, null, 0, ink, 1.7)
    p.path(
      'M-110 -74V-96H-90M94 -96H120V-74M120 95V117H99M-110 95V117H-90',
      null,
      paper,
      4,
    )
    p.oval(-77, -91, 4.7, 4.7, red)
  })
  at(120, 81, 0.83, 25, () => paw(p))
  action(p, -96, -95, 0.85, -28)
  spark(-143, -44, 18, paper, -13)
  spark(-113, 49, 12, '#ffe849', 9)
  spark(136, -51, 21, '#fff', 14)
  spark(154, -84, 8, '#ffffb8', -13)
  spark(57, -116, 10, paper, 11)
  at(-126, 73, 1, -14, () => {
    c.font = '400 24px yusei'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.strokeStyle = paper
    c.lineWidth = 6
    c.strokeText('パシャッ', 0, 0)
    c.fillStyle = ink
    c.fillText('パシャッ', 0, 0)
  })
}
const bossLogo = (p) => {
  p.at(0, 0, 1, -6, () => {
    p.path('M-171 3L145 -45L179 59L-165 68Z', '#ce201a', null)
    p.path('M-172 3L161 -25M-158 69L143 62', null, '#ffae41', 2)
    title(p, '社長', 95, 4, 13, {
      fill: '#ffdc3f',
      rim: '#ffe7ba',
      outline: '#131931',
      edge: 4.5,
      drop: 4,
      scale: 1.21,
      skew: -0.16,
    })
    title(p, '謝りすぎ', 50, 3, -54, {
      fill: '#fffceb',
      rim: '#151327',
      outline: '#151327',
      tracking: 0.02,
      edge: 3,
      skew: -0.17,
      scale: 1.25,
    })
    p.path(
      'M-130 30L-160 33L-160 17L-121 20L-126 44L-163 56M130 -17L167 -40L172 -21L120 -8Z',
      '#ffdd44',
      null,
    )
  })
}
const bossArt = (p) => {
  const { path, at, box, spark, text } = p
  // off-the-rails press conference
  at(-133, 119, 1.83, 41, () => president(p, 0, true, 0.89))
  at(-91, -62, 0.94, -16, () => wig(p, 0.3))
  path('M-33 -75L-58 -50M-73 -66L-96 -38M-35 -120L-4 -132', null, paper, 2.5)
  at(124, 50, 1.12, -19, () => microphone(p, 0, 0, 1.77, -23, red))
  microphone(p, 161, 7, 1.48, -45, '#2679c1')
  microphone(p, 110, 102, 1.5, -35, '#5c58b6')
  microphone(p, -127, 38, 1.66, 29, red)
  spark(-110, -4, 22, '#fffce7', 10)
  spark(108, -43, 17, 'white', 20)
  spark(123, -80, 8, paper, 11)
  action(p, 73, -81, 1.12, 40, '#ffe346')
  at(-130, -89, 1, -8, () => {
    box(-42, -15, 99, 32, '#d92215', 1, paper, 2)
    text('● 生中継', 7, 1, 18, 'white', 'jp', 89)
  })
}
const faceLogo = (p) => {
  p.at(0, 0, 1, -3, () => {
    const fills = ['#f44865', '#ffdf42', '#5dc4e3']
    const fg = [paper, pencil, pencil]
    for (let i = 0; i < 3; i++) {
      p.at(-90 + i * 91, 15 + (i === 1 ? 1 : 0), 1, [-6, 6, -4][i], () => {
        p.box(-44, -38, 94, 91, pencil, 4)
        p.box(-46, -44, 92, 91, fills[i], 4, pencil, 3)
        p.text('似顔絵'[i], 0, -3, 70, fg[i], 'dela', 79)
      })
    }
    title(p, 'うろおぼえ', 45, 0, -54, {
      fill: pencil,
      tracking: 0.04,
      edge: 5,
      drop: 2,
      arc: 1,
      rotations: [-8, 5, -3, 7, -7],
      scale: 1.11,
    })
  })
}
function artPencil(p) {
  p.path('M-14 126V-90L0 -136L14 -90V126Z', '#ffa323', pencil, 3.8)
  p.box(-8, -91, 11, 211, '#ffe54a')
  p.line(-9, -90, -9, 123, pencil, 1.9)
  p.line(5, -90, 5, 123, pencil, 2)
  p.path('M-14 -90L0 -136L14 -90L5 -96L-1 -89L-8 -96Z', '#ffd4a4', pencil, 3)
  p.path('M-5 -119L0 -134L6 -117Z', pencil, null)
}
const faceArt = (p) => {
  const { path, at, box, frame, spark } = p
  at(-6, -3, 1, -8, () => {
    box(-122, -113, 276, 283, pencil)
    frame(-129, -118, 278, 279, () => {
      at(-129, -118, 1, 0, () => sheet(p, 278, 279))
      at(-126, -176, 0.756, 0, () =>
        portrait(p, { style: 0, eyes: 0, nose: 1, lips: 0 }, [
          [117, 188],
          [226, 259],
          [156, 286],
          [226, 316],
          [103, 279],
        ]),
      )
    })
    box(-129, -118, 278, 279, null, 1, pencil, 3.6)
    tape(p, -92, -113, 1, -15)
    tape(p, 56, -117, 1, -4, '#ff94a4ef')
  })
  at(138, 102, 0.97, -22, () => artPencil(p))
  at(-128, 23, 0.9, 9, () => {
    path(
      'M7 -41C-47 -43 -58 37 10 38L33 55L30 30C60 5 42 -40 7 -41Z',
      paper,
      pencil,
      3,
    )
    p.text('?', 1, 0, 56, pencil, 'dela')
  })
  path(
    'M106 -77C178 -130 177 -40 138 -57Q123 -72 150 -78Q187 -79 154 -33',
    null,
    pencil,
    3.7,
  )
  action(p, 103, -84, 0.7, 21, pencil)
  spark(-117, 78, 17, '#fff252', 8, pencil)
  spark(137, 5, 18, '#fff663', -9, pencil)
  spark(-149, -54, 11, paper, 10, pencil)
}

const drawings = {
  neko: [catArt, catLogo],
  ojigi: [bossArt, bossLogo],
  nigaoe: [faceArt, faceLogo],
}
function bg(p, id, w, h, x, y) {
  if (id === 'neko') {
    p.box(0, 0, w, h, '#ffd62c')
    burst(p, x, y, w + h, '#ffed78', 24, 0.02)
    p.dots(0, 0, w, h, '#e73f143d', 5, 1.02)
  } else if (id === 'ojigi') {
    p.box(0, 0, w, h, '#174291')
    p.dots(0, 0, w, h, '#07155280', 4, 1.05)
    burst(p, x, y, Math.max(w, h) * 1.15, '#528bd9', 63, 0.18)
    burst(p, x, y, Math.max(w, h) * 1.15, '#f4f6ed', 31, 0.24)
  } else {
    p.box(0, 0, w, h, '#78dabe')
    for (let i = 0; i <= w; i += 22) p.line(i, 0, i, h, '#16877573', 1.4)
    for (let i = 0; i <= h; i += 22) p.line(0, i, w, i, '#16877573', 1.4)
    p.dots(0, 0, w, h, '#1054512e', 4, 0.75)
  }
}

export function poster(canvas, id, format, custom) {
  const [illustration, logo, background = bg] = custom ?? drawings[id]
  const p = pen(canvas.getContext('2d'))
  const portrait = format === 'box',
    wide = format === 'wide',
    header = format === 'hero'
  const w = portrait ? 360 : header ? 881.1 : wide ? 720 : 432
  const h = (canvas.height * w) / canvas.width
  const x = portrait ? 180 : header ? (custom ? 625 : 658) : wide ? 515 : 217
  const y = portrait ? 155 : h / 2 + 11
  const size = portrait
    ? 1
    : header
      ? custom
        ? 1.32
        : 1.52
      : wide
        ? custom
          ? 1.18
          : 1.25
        : custom
          ? 1.03
          : 1.16
  p.c.scale(canvas.width / w, canvas.width / w)
  background(p, id, w, h, x, y)
  p.at(x, y, size, 0, () => illustration(p))
  if (portrait || wide) {
    p.at(portrait ? 182 : 181, portrait ? 316 : 188, portrait ? 1.04 : 1.03, 0, () =>
      logo(p),
    )
  }
  if (header) {
    const fade = p.c.createLinearGradient(0, 0, w * 0.68, 0)
    fade.addColorStop(0, '#121423ef')
    fade.addColorStop(0.55, '#121423ab')
    fade.addColorStop(1, '#12142300')
    p.box(0, 0, w, h, fade)
  }
  printGrain(p.c, canvas.width, canvas.height)
}
// A light, fixed dither softens flat colour fields without a runtime filter.
function printGrain(c, w, h) {
  const image = c.getImageData(0, 0, w, h)
  const a = image.data
  let seed = 13
  for (let i = 0; i < a.length; i += 4) {
    seed = (Math.imul(seed, 16807) + 11) | 0
    const n = (seed / 2147483648) * 6
    for (let k = 0; k < 3; k++) a[i + k] += n
  }
  c.putImageData(image, 0, 0)
}

// Static previews for social networks that do not execute client-side code.
export async function shareCover(canvas, kind, releases) {
  const archive = kind === 'archive'
  const studio = kind === 'studio'
  const bg = studio ? '#101216' : '#fffcf4'
  const fg = studio ? '#fffaf2' : ink
  const art = archive
    ? ['neko', 'ojigi', 'nigaoe'].map((id) => '/games/covers/' + id + '.webp')
    : releases.map((id) => '/games/shorts/' + id + '.webp')
  const load = async (src) => {
    const img = new Image()
    img.src = src
    await img.decode()
    return img
  }
  const [logo, ...boxes] = await Promise.all([
    load(studio ? '/favicon.svg' : '/games/art/pad.svg'),
    ...art.map(load),
  ])
  const { c, box, text, frame, at, line } = pen(canvas.getContext('2d'))
  c.scale(canvas.width / 1200, canvas.width / 1200)
  c.imageSmoothingQuality = 'high'
  box(0, 0, 1200, 630, bg)
  c.drawImage(logo, 44, 46, 110, 89)
  if (studio) text('CodeTas', 171, 85, 81, fg, 'outfit', 420, 'left')
  else text('スキマプレイ', 170, 86, 65, fg, 'dela', 400, 'left')
  text(
    studio ? 'ゲーム開発スタジオ' : archive ? 'アーカイブ' : '無料ブラウザゲーム',
    1150,
    66,
    36,
    fg,
    'jp',
    445,
    'right',
  )
  text(
    studio ? 'CODETAS.COM' : 'CodeTas',
    1150,
    115,
    32,
    studio ? '#ff7548' : '#ce3519',
    'outfit',
    291,
    'right',
  )
  boxes.forEach((image, index) => {
    at(228 + index * 372, 383, 1, [-3, 1.25, 3][index], () => {
      box(-172, -187, 352, 390, studio ? '#08090c' : ink, 17)
      frame(
        -176,
        -195,
        352,
        390,
        () => {
          if (archive) {
            c.drawImage(image, -312, -195, 624, 390)
            box(-176, 106, 352, 89, '#11131aeb')
            text(
              ['ねこの証明写真', '謝りすぎ社長', 'うろおぼえ似顔絵'][index],
              0,
              150,
              41,
              paper,
              'jp',
              315,
            )
          } else c.drawImage(image, -176, -195, 352, 390)
        },
        17,
      )
      box(-176, -195, 352, 390, null, 17, studio ? '#fffef7' : ink, 5)
    })
  })
  line(0, 620, 1200, 620, studio ? '#ff5738' : '#ffdd4b', 20)
}
