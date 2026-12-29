import { rivals, plate, mix, unit, clamp } from './league.js'
import { ink, navy, white, cream, gold, coral, limb, baseball } from './art.js'
const PI = Math.PI

function cap(p, r, i) {
  const { path, oval } = p
  path('M-52 -18Q-53 -61 -7 -65Q41 -69 51 -24L47 -12Z', r.color, ink, 4)
  path('M-45 -29Q-42 -59 -7 -61Q-28 -54 -26 -32Z', '#ffffff45', null)
  path('M-50 -16Q-58 -29 -23 -32Q13 -37 44 -27Q69 -20 48 -13Z', r.accent, ink, 3.5)
  path('M-40 -18Q-4 -23 48 -13Q6 -8 -40 -18Z', ink, null)
  oval(-4, -65, 8, 4, r.accent, ink, 3)
  p.text(String(i + 1), 0, -46, 25, cream, 'dela', 24)
}

function head(p, r, i, mood, blink) {
  const { path, oval, line, at } = p
  const kind = r.kind
  const fur = [
    '#fffcee',
    '#fff1d8',
    '#ffddd8',
    '#c1d7da',
    '#f35347',
    '#b97645',
    '#22364e',
    '#55bf9b',
  ][i]
  const dark = kind === 'orca'
  if (kind === 'rabbit')
    for (const d of [-1, 1])
      at(
        d * 28,
        -38,
        d,
        0,
        () => {
          path('M-10 -10Q6 -102 36 -84Q51 -67 12 7Z', fur, ink, 4)
          path('M2 -16Q16 -80 29 -77Q36 -63 8 -8Z', '#f38690', null)
        },
        1,
      )
  if (kind === 'tanuki' || kind === 'orca') {
    if (dark) path('M-6 -31Q-10 -74 43 -91Q27 -67 34 -28Z', ink, ink, 3)
    else
      for (const d of [-1, 1]) {
        oval(d * 47, -31, 21, 23, '#814e39', ink, 5)
        oval(d * 47, -31, 13, 16, '#4b2c31')
      }
  }
  if (kind === 'cat')
    for (const d of [-1, 1])
      at(
        d * 44,
        -18,
        d,
        0,
        () => {
          path('M-25 -20L16 -53L19 14Z', d < 0 ? '#e68123' : '#674840', ink, 4)
          path('M-3 -18L12 -39L14 -8Z', '#f69486', null)
        },
        1,
      )
  if (kind === 'dragon')
    for (const d of [-1, 1])
      at(
        d * 36,
        -32,
        d,
        0,
        () => {
          path(
            'M-10 -3Q26 -58 0 -70Q28 -72 27 -43L44 -61Q49 -36 26 -22L16 0Z',
            gold,
            ink,
            4,
          )
          path('M5 21L47 -8L37 13L49 14L19 35Z', '#eb6934', ink, 3.5)
        },
        1,
      )
  if (kind === 'seal') for (const d of [-1, 1]) oval(d * 56, 6, 16, 12, fur, ink, 3, 35 * d)
  const shape =
    'M-57 -12Q-48 -48 -2 -46Q52 -52 59 -6Q66 22 45 38Q10 58 -28 46Q-67 37 -57 -12Z'
  path(shape, fur, ink, 4.5)
  p.cut(shape, () => {
    if (kind === 'cat') {
      oval(-41, -12, 29, 33, '#ea822f')
      oval(34, -22, 26, 33, '#6a4535')
    }
    if (kind === 'tanuki' || dark || kind === 'dragon') {
      path('M-64 5Q-44 24 -29 18Q0 4 32 18Q53 25 67 8L63 63H-64Z', cream, null)
      if (kind === 'tanuki') {
        for (const d of [-1, 1]) oval(29 * d, 2, 26, 18, '#493037', null, 0, 14 * d)
      }
      if (dark) {
        for (const d of [-1, 1]) oval(41 * d, -9, 17, 8, white, null, 0, -24 * d)
      }
    }
    if (kind === 'seal') oval(0, 23, 35, 24, cream)
    if (kind === 'octo')
      for (const [x, y] of [
        [-46, -12],
        [43, -6],
        [36, -13],
      ])
        oval(x, y, 4, 5, '#ff9b6b')
    path('M-71 0Q-36 51 22 39Q60 31 67 1L60 60H-69Z', '#321b4b1c', null)
  })
  if (kind === 'octo')
    for (let j = -2; j <= 2; j++)
      at(j * 20, 37 - Math.abs(j) * 4, 1, -j * 12, () => {
        path('M-10 -2Q-19 26 4 20Q13 14 9 -1', fur, ink, 3.5)
        oval(-2, 14, 4, 3, '#ffba8f')
      })
  cap(p, r, i)
  const lightEye = dark || kind === 'tanuki'
  const eye = lightEye ? cream : ink
  for (const d of [-1, 1])
    at(
      d * 24,
      4,
      d,
      0,
      () => {
        if (mood === 'shock') {
          oval(0, 0, 12, 15, white, ink, 3)
          oval(-2, 0, 3.5, 6, ink)
        } else if (blink || mood === 'laugh') {
          path('M-10 4Q0 -9 9 4', null, eye, 4)
        } else {
          oval(0, 1, 7.7, 11.2, eye)
          oval(1, -3, 2.7, 3.8, lightEye ? ink : white)
          if (mood === 'focus' || i >= 4) path('M-12 -6L9 -13', null, eye, 5.2)
        }
        if (!dark) oval(15, 13, 9.5, 4.2, '#f7775e88', null, 0, 11)
        if (kind === 'cat' || kind === 'seal')
          path('M13 18L37 16M12 23L33 28', null, ink, 2.6)
      },
      1,
    )
  if (kind === 'gull') {
    path(
      mood === 'shock'
        ? 'M-19 15L0 8L24 14L5 36Q-6 39 -19 15Z'
        : 'M-20 16L0 8L26 16Q16 29 -1 30Q-15 28 -20 16Z',
      '#ffa822',
      ink,
      3.5,
    )
    path('M-19 15Q1 6 23 15Q1 21 -19 15Z', gold, ink, 2.5)
  } else if (kind === 'octo') {
    oval(1, 19, 17, 13, '#ff9262', ink, 3.4)
    oval(1, 20, 9, 6, '#852e32')
  } else if (kind === 'dragon') {
    oval(0, 22, 29, 19, '#bce19b', ink, 3.6)
    oval(-10, 17, 4, 4, ink)
    oval(10, 17, 4, 4, ink)
    path('M-51 36Q-37 15 -15 26L5 30Q44 37 57 9', null, ink, 3)
    path('M-24 29L-16 42L-10 31M19 30L24 39L31 26Z', white, ink, 2)
  } else {
    if (kind !== 'orca') oval(0, 14, 7, 4.7, ink)
    if (mood === 'shock') oval(0, 29, 9, 10, '#9c323b', ink, 3)
    else if (mood === 'laugh')
      path('M-15 21Q0 26 16 20Q11 39 -2 37Q-12 36 -15 21Z', coral, ink, 3)
    else path('M-13 24Q-4 29 0 20Q6 27 15 22', null, ink, 3.5)
    if (kind === 'rabbit' && mood !== 'shock') p.box(-4, 23, 8, 9, white, 2, ink, 1.5)
  }
  if (mood === 'shock') path('M54 -29Q78 -16 65 -7Q55 -1 54 -29Z', '#4ce4fb', ink, 3)
}
export function portrait(p, id, x, y, scale, mood = 'normal') {
  p.at(x, y, scale, 0, () => head(p, rivals[id], id, mood, false))
}
function mitt(p, x, y, angle) {
  p.at(x, y, 1, angle, () => {
    p.path(
      'M-21 14Q-38 -3 -26 -19Q-23 -30 -13 -23Q-8 -35 -1 -25Q11 -31 12 -20Q20 -19 17 -7Q30 -15 32 -5Q32 14 11 23L-10 24Z',
      '#c45d31',
      ink,
      4.4,
    )
    p.path(
      'M-21 -13L-13 7M-10 -19L-4 1M1 -20L4 -4M19 -5L7 11M-15 12L9 16',
      null,
      '#682d2a',
      3.2,
    )
    p.line(-17, -13, -13, -7, '#f7b355', 4)
  })
}
export function drawPitcher(
  p,
  id,
  clock,
  wind = 0,
  release = 0,
  mood = 'normal',
  motion = true,
) {
  const r = rivals[id]
  const step = unit((wind - 0.58) / 0.42)
  const lift = Math.sin(wind * PI)
  const throwPose = unit(release / 0.25)
  const relax = unit((release - 0.26) / 0.58)
  const twist = step * (1 - relax)
  const hand = unit((wind - 0.3) / 0.32)
  const rest = 1 - relax
  const bob = motion ? Math.sin(clock * 3.8) * 2 : 0
  const hop = motion && mood === 'shock' ? Math.abs(Math.sin(clock * 7)) * 9 : 0
  p.oval(plate.x, 321, 70, 9, '#4f333344')
  const factor = 0.701
  p.at(plate.x, 321 - hop, factor, 0, () => {
    p.at(
      0,
      0,
      r.left ? -1 : 1,
      0,
      () => {
        // Step onto the front foot as the throwing arm comes forward.
        for (const d of [-1, 1]) {
          const foot = d * (26 + 8 * twist)
          const y = d > 0 ? -7 - lift * 41 : -7
          limb(p, d * 10, -48, foot, y, 20, r.color, 4)
          limb(p, d * 10, -51, foot, -25 + (d > 0 ? -24 * lift : 0), 25, '#e8ece8', 4)
          p.oval(foot + d * 4, y, 21, 9, r.color, ink, 3.7)
          p.line(foot - 12, y + 3, foot + 12, y + 3, cream, 3)
        }
        p.at(6 * twist, -42, 1, 7 * twist, () => {
          p.path('M-29 1L-36 -54L-18 -76L27 -70L39 -51L27 1Z', cream, ink, 4)
          p.path('M-30 -61L6 -30L29 -60L30 -44L5 -16L-29 -43Z', r.color, null)
          p.box(-28, -6, 55, 10, ink, 3)
          p.box(-3, -6, 12, 9, gold, 1)
        })
        const arm = mix(-28, -88, hand) * rest - 30 * relax
        const handX = mix(arm, 26, throwPose * rest)
        const handY = mix(mix(-77, -151, hand * rest), -57, throwPose * rest)
        const elbowX = handX - 9
        limb(p, -29, -90, elbowX, -82 - lift * 18, 22, r.color)
        limb(p, elbowX, -82 - lift * 18, handX, handY, 16, '#f1a86b')
        if (!throwPose && hand > 0.35) baseball(p, handX, handY, 11, -20)
        limb(p, 28, -86, 31 - 27 * lift + 23 * twist, -66 - 17 * lift, 22, r.color)
      },
      1,
    )
    p.at(
      9 * twist,
      -139 + bob + twist * 9 - 6 * lift,
      1,
      (-12 * lift + 7 * twist) * (r.left ? -1 : 1),
      () => {
        head(
          p,
          r,
          id,
          mood === 'normal' && wind > 0.25 && release < 0.32 ? 'focus' : mood,
          motion && clock % 4 > 3.85,
        )
      },
    )
    const d = r.left ? -1 : 1
    mitt(p, (31 - 29 * lift + 22 * twist) * d, -75 - 13 * lift + 21 * twist, 18 * d)
    if (throwPose > 0.3 && relax < 0.3)
      limb(p, -19 * d, -84, handEnd(throwPose) * d, -61, 17, r.color)
  })
}
function handEnd(t) {
  return -41 + 67 * t
}
