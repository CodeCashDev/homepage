import { ink, paper, red, bound, burst, rad } from './ink.js'

const skin = '#ffbc85'
const jaw = '#d87e62'
const blue = '#2544a1'
const cloth = '#35436b'
const lapel = '#5f7091'
const black = '#181b2c'
const face =
  'M-40 -2C-49 -23 -28 -53 -1 -52C19 -53 39 -45 43 -23L42 -5Q46 1 54 7Q59 14 46 16L47 24L43 24C50 35 44 48 34 51Q13 58 -13 38L-34 30Q-45 27 -45 10Z'
const toupee =
  'M-43 18Q-54 6 -51 -9L-55 -8L-53 -22L-58 -20Q-56 -42 -37 -49Q-26 -68 4 -65Q29 -61 49 -76Q55 -66 48 -59L59 -62C54 -37 25 -30 6 -34L-12 -37L-4 -32L-16 -30L-12 -21L-17 -7L-21 -8Q-25 -17 -33 -9Z'
const sleeve = 'M-10 -78Q-25 -87 -33 -68L-33 -20L-21 4L-4 -1L-10 -20Q7 -62 -10 -78Z'

export function wig(p, wind = 0) {
  const { path, at } = p
  at(
    0,
    0,
    1,
    0,
    () => {
      path(toupee, black, ink, 3.4)
      path(
        'M-47 -23Q-41 -51 -5 -51Q26 -49 45 -66Q35 -44 0 -45L12 -42Q-28 -48 -47 -23Z',
        '#515879',
        null,
      )
      path(
        'M-42 -31Q-29 -54 -2 -56Q27 -55 33 -62M-46 -15Q-42 -35 -19 -38M-43 -7Q-39 -28 -26 -30',
        null,
        '#8997b4',
        1.6,
      )
      path(
        'M-31 -46Q-27 -60 -7 -61M-39 -31L-32 -38M18 -40Q42 -45 48 -56',
        null,
        '#e3e7f3',
        1.9,
      )
    },
    1 + wind * 0.05,
  )
}
function drop(p, x, y, scale, angle) {
  p.at(x, y, scale, angle, () => {
    p.path('M0 -14Q2 -8 6 -2C14 12 -14 14 -6 -2Q-2 -8 0 -14Z', '#b9ecfa', ink, 2.1)
    p.line(-4, 0, -2, -4, 'white', 2)
  })
}
export function bossFace(p, alarm, bald, wind = 0) {
  const { path, cut, oval, line, dots } = p
  path(face, skin, ink, 3.8)
  cut(face, () => {
    path(
      'M-50 -41Q-19 -54 10 -49Q-22 -35 -13 -7C-24 12 -4 35 8 41L25 60L-48 49Z',
      jaw,
      null,
    )
    path('M4 21Q28 34 60 23L63 58L18 62Q0 49 4 21Z', '#9b56455c', null)
    dots(-3, 25, 52, 36, '#582e3654', 3.2, 0.65)
    oval(7, -34, 13, 5, '#fff0bf', null, 0, -17)
    path('M6 -33Q26 -36 37 -30M12 -28Q23 -31 30 -28', null, '#b66550', 1.65)
  })
  if (!bald) wig(p, wind)
  else path('M-45 0Q-53 -21 -36 -34L-36 -24L-30 -29L-29 -10Z', black)
  path('M-21 1Q-26 -15 -37 -9C-53 -3 -39 24 -23 18', skin, ink, 3)
  path('M-37 4Q-34 -4 -29 5Q-36 8 -30 12', null, '#994b48', 2.1)
  oval(15, 15, 16, 8.5, '#fa8557', null, 0, 11)
  for (let i = 0; i < 4; i++) line(8 + i * 5, 12, 5 + i * 5, 18, '#b34937', 1.3)
  line(-23, -6, 39, -6, black, 3.2)
  path('M14 -14Q31 -19 43 -15L40 8Q29 12 16 7Z', '#fffdee', ink, 3.2)
  if (alarm) {
    oval(33, -2, 4.2, 6.7, ink)
    oval(32, -4, 1.3, 1.3, paper)
    path('M12 -19Q25 -32 41 -24L40 -20Q26 -24 14 -16Z', black, ink, 1)
  } else {
    path('M20 -7L34 -2L21 2M14 -25Q22 -25 41 -16', null, ink, 3.4)
    line(7, -11, 1, -13, ink, 1.5)
  }
  path('M36 12L44 16L39 18', null, '#ab5d51', 1.9)
  if (alarm) {
    path('M43 21C27 14 15 20 18 34Q23 42 41 37Q36 28 43 21Z', '#571e30', ink, 2.3)
    path('M24 37Q25 29 37 32L40 37Z', '#ff837d', null)
  } else {
    path('M18 28Q21 17 35 22L46 24Q41 31 19 29Z', paper, ink, 2.2)
    line(28, 24, 27, 28, jaw, 1.2)
    line(35, 25, 34, 28, jaw, 1.2)
    path('M29 34Q34 33 37 34', null, '#a55046', 1.8)
  }
  path('M17 45L15 49M23 47L22 50M30 47V51M37 45L38 48M-3 29L-5 33', null, ink, 1.3)
  drop(p, -5, 3 + wind * 5, 0.78, 8)
  if (alarm || wind > 0.4) {
    drop(p, -61, -12, 0.91, 115)
    drop(p, -69, -44, 0.7, 135)
  }
}
export function microphone(p, x, y, scale, angle, color = red) {
  const { path, at, box, oval, line } = p
  at(x, y, scale, angle, () => {
    box(-5, 13, 10, 100, '#818ca7', 4, ink, 2.5)
    line(-2, 30, -2, 100, paper, 1.5)
    path('M-12 -12L-7 30H7L12 -12Z', '#5c677e', ink, 2.7)
    oval(0, -10, 15, 18, black, ink, 2.5)
    path('M-10 -13Q-8 -24 -1 -23', null, '#9eb3cf', 2.3)
    box(-18, 2, 36, 24, color, 3, ink, 2.8)
    path('M-11 7H11V12H3V21H-3V12H-11Z', paper, null)
  })
}
function legs(p) {
  const { path } = p
  path('M-34 -6H16L18 33L27 91H5L-8 44L-18 92H-44L-38 51L-42 13Z', cloth, ink, 4)
  path('M-8 44L-2 10L-20 20L-33 83L-18 91M15 32L18 86L26 91Z', black, null)
  path('M-43 87L-18 88Q-2 92 2 99L-45 99ZM4 88H27Q46 88 49 100L7 99Z', black, ink, 3)
}
function jacket(p, flap) {
  const { path, line, cut, dots, at } = p
  path(
    'M-50 5Q-34 -27 -39 -65Q-34 -89 -4 -88Q23 -88 27 -46L24 -4L33 13L-17 5Z',
    cloth,
    ink,
    3.8,
  )
  path('M-8 -76L-23 -55L-16 -47L-23 -40Q-1 -22 16 -6L5 -76Z', lapel, ink, 2.7)
  path('M-37 -69Q-24 -51 -31 -13L-42 1L-9 1L-28 -22Q-10 -42 -25 -68Z', black, null)
  path('M-20 -87L13 -83L24 -47L-10 -68Z', paper, ink, 2.5)
  at(23, -57, 1, -flap, () => {
    path('M-3 -5L-4 13L14 43L11 58L26 52L5 8L4 -9Z', red, ink, 2.5)
    path('M1 19L9 17M8 30L13 27', null, '#ffbf53', 2)
    path('M-6 -5L3 -10L9 -6L5 2L-3 4Z', red, ink, 2.2)
  })
  path('M1 -68L24 -37L9 -40L14 -33L15 -6L-14 -74Z', '#536181', ink, 2.7)
  path('M-20 -3L-20 13Q-12 23 -1 21L2 17L8 11L-6 -3Z', skin, ink, 3.1)
  line(-10, 15, -6, 19, jaw, 1.5)
  path('M-26 -3L-22 9L0 3L-3 -12Z', paper, ink, 2.6)
  path(sleeve, cloth, ink, 3)
  cut(sleeve, () => {
    path('M-32 -67L-23 -24L-13 6L-32 14L-47 -40Z', '#263049', null)
    dots(-40, -80, 35, 72, '#0d143166', 4, 0.8)
  })
  line(-24, -61, -21, -70, '#a1b7cb', 2)
  line(-24, -23, -14, -27, black, 2.6)
  p.oval(-20, -6, 1.9, 1.9, '#e3ae44')
}
export function president(p, angle, flipped, wind = 0, spin = 0) {
  const flap = bound(angle / 80 + wind, 0, 1.4) * 46
  if (!spin) legs(p)
  p.at(0, 0, 1, angle, () => {
    if (spin) legs(p)
    jacket(p, flap)
    p.at(3, -107, 1, 7 + Math.min(16, angle * 0.13), () => {
      bossFace(p, flipped || angle > 100, flipped, wind)
    })
  })
}
export function conference(p, w, h) {
  const { box, at, path, text, dots } = p
  box(0, 0, w, h, '#f4f4df')
  for (let i = -1; i < 6; i++) {
    for (let j = 0; j < 5; j++) {
      const dark = (i + j) % 2 === 0
      const color = dark ? '#c1d8ff' : '#8097c7'
      const x = i * 87 + 6,
        y = j * 68
      if (dark) box(x, y, 87, 68, blue)
      at(x + 43, y + 28, 0.78, 0, () => {
        path('M-19 9V-11L-8 -2L2 -16L12 -3L22 -9L17 9Z', color, null)
        text('PEKORI', 1, 21, 12, color, 'outfit')
      })
    }
  }
  dots(0, 0, 366, 334, '#243d9214', 4, 0.9)
}
export function pressPhoto(p, shot, x, y, w, h) {
  p.frame(x, y, w, h, () => {
    p.at(x, y, w / 358, 0, () => {
      conference(p, 358, 330)
      const over = shot.flips > 0
      if (over) burst(p, 176, 178, 270, '#ffffffa6', 43, 0.25)
      // Follow the face through a deep bow. The wider newspaper crop
      // would otherwise cut off the punch line at the bottom of the frame.
      const tilted = shot.angle > 112
      const angle = shot.angle * rad
      const cx = tilted ? 180 - 20 * Math.sin(angle) : 102
      const cy = tilted ? 113 + 27 * Math.cos(angle) : 130 + 80 * Math.cos(angle)
      p.at(cx, cy, tilted ? 0.76 : 1.05, 0, () => {
        president(p, shot.angle, over, 0.8, tilted)
      })
      if (over) p.at(255, 76, 0.75, 26, () => wig(p))
      const edge = (h / w) * 358
      microphone(p, 316, edge - 47, 1.22, -32, blue)
      microphone(p, 45, edge - 40, 1.14, 26)
      microphone(p, 270, edge - 20, 1.09, -26)
      const desk = tilted ? edge - 9 : Math.min(edge - 9, cy + 102)
      p.box(0, desk, 358, edge - desk + 5, '#65453f', 1, ink, 3)
    })
  })
}
