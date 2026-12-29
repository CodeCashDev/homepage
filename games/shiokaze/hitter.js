import { clamp, mix, plate, unit } from './league.js'
import { ink, navy, cream, coral, gold, white, limb, rad } from './art.js'
import { swingTime } from './match.js'

const uniform = '#fff7e2'
const blueShadow = '#b6c6d8'
const fur = '#ff9834'
const flame = '#ef6728'

function helmet(p) {
  const { oval, path, line } = p
  path('M-73 -6Q-88 -87 -16 -92Q55 -102 73 -31L71 -13L-65 24Z', '#10274f', ink, 5)
  path('M-72 -28Q-66 -92 -3 -89Q47 -87 63 -48Q5 -69 -51 -29Z', '#1a5281', null)
  path('M-70 -41Q-59 -73 -27 -80Q-60 -52 -50 -39Z', '#448fb3', null)
  path('M-57 -58Q-49 -71 -24 -77M-65 -46L-62 -51', null, '#91d6df', 3.5)
  path('M-12 -90C13 -89 39 -66 39 -37', null, '#102542', 3)
  path('M-16 -88Q-38 -74 -40 -42', null, '#12325a', 2.2)
  oval(-11, -91, 11, 4, '#f44729', ink, 3)
  for (const x of [-27, -12]) oval(x, -55, 3.6, 4.2, ink, '#34719b', 1.2)
  path(
    'M37 -79L59 -74L54 -69L43 -70L41 -63L55 -60L59 -50L52 -42L33 -47L31 -53L48 -50L48 -56L34 -60L31 -71Z',
    gold,
    ink,
    2,
  )
  path('M-45 -30Q44 -50 91 -23Q108 -14 92 -10Q53 -15 17 -9L-60 9Z', '#10274f', ink, 5)
  path('M-16 -25Q39 -43 90 -20Q55 -26 6 -15L-25 -7Z', '#125488', null)
  path('M-23 -8Q38 -25 95 -14', null, '#ff9a2c', 5)
  path(
    'M-47 -28C-87 -35 -90 34 -62 39L-37 37Q-23 34 -27 7Q-28 -22 -47 -28Z',
    '#1b3963',
    ink,
    4,
  )
  oval(-55, 5, 18, 22, '#27547d')
  oval(-52, 6, 10, 14, '#101f3a', '#497897', 3)
  path('M-70 -5Q-67 -19 -56 -19', null, '#6db8d2', 3)
  line(-68, 28, -58, 31, '#3c7298', 2)
}

export function foxHead(p, blink = false, mood = 'normal', look = 0) {
  const { oval, path } = p
  path('M-47 -4Q-99 -43 -100 -90Q-53 -83 -31 -47Z', flame, ink, 4)
  path('M-94 -84Q-72 -78 -63 -69L-90 -56Z', ink, null)
  path('M-69 -33L-85 -67L-46 -41Z', '#ffd185', null)
  path('M30 -61Q49 -92 72 -96L66 -47Z', fur, ink, 4)
  path('M52 -77L69 -92L65 -70Z', ink, null)
  path(
    'M-70 -3Q-42 -57 20 -46Q56 -36 62 -4L72 9L90 13Q103 17 88 33Q75 55 42 62Q0 74 -34 56L-65 55L-59 43L-83 35L-70 24L-87 15Z',
    fur,
    ink,
    5,
  )
  path('M-67 -17L56 -28L63 -9Q33 -6 25 3L7 -3L-15 25L-39 10L-52 28L-75 16Z', flame, null)
  path(
    'M-65 29L-46 33Q-30 32 -20 23L-22 36Q14 41 29 29Q41 13 64 13L86 16L91 25Q82 46 47 57Q6 72 -33 52L-60 52L-52 42L-77 34Z',
    cream,
    null,
  )
  path('M-26 50Q20 68 62 48Q33 67 8 62Z', '#ffc76a', null)
  if (mood === 'oops') {
    for (const x of [12, 57]) {
      oval(x, 8, x === 12 ? 13 : 9, 14, white, ink, 3)
      oval(x + 3, 8, 3, 5, ink)
    }
    path('M40 34Q47 21 60 32L62 42L38 42Z', '#703042', ink, 3)
  } else {
    if (blink || mood === 'smile') {
      path('M3 11Q16 1 27 10M49 9Q54 2 61 6', null, ink, 5)
    } else {
      oval(16, 4, 10.5, 16, ink)
      oval(55, 3, 6, 12.4, ink)
      oval(17 + look * 2, -2, 4, 5, white)
      oval(56, -1, 2, 3.5, white)
      oval(17, 13, 6, 3, '#89432a')
      path('M-5 -12L26 -5M48 -6L59 -12', null, ink, 5.6)
    }
    if (mood === 'smile') {
      path('M31 33Q49 40 66 27Q56 57 37 47Z', '#a72e3a', ink, 3)
      path('M39 43Q46 39 53 43Q50 48 40 45Z', '#ff8775', null)
    } else path('M32 36Q51 43 66 29', null, ink, 3.6)
  }
  oval(81, 17, 13, 8.8, ink, null, 0, -13)
  oval(82, 14, 5, 2.3, '#70899a')
  for (let j = 0; j < 3; j++) p.line(-15 + 7 * j, 21, -18 + 7 * j, 26, '#d94227', 2.9)
  p.at(0, -11, 1, 0, () => helmet(p))
}

function tail(p, flow) {
  p.at(-39, -94, 1, flow, () => {
    const shape =
      'M28 -4C-3 37 -85 59 -143 19Q-182 -9 -165 -96Q-152 -61 -109 -63Q-74 -71 -34 -30Z'
    p.path(shape, fur, ink, 5)
    p.cut(shape, () => {
      p.path('M-166 -105Q-169 57 -11 5L-9 64H-182V-110Z', flame, null)
      p.path(
        'M-179 -115L-92 -70L-102 -48L-123 -39L-99 -33L-125 -11L-109 -8L-141 24L-189 12Z',
        cream,
        null,
      )
      p.path('M-140 -44Q-129 -55 -113 -46M-93 -55Q-68 -55 -44 -31', null, '#ffdda4', 4)
    })
    p.path(shape, null, ink, 5)
  })
}

function leg(p, x, dir, kick, turn) {
  const knee = x * 1.17 + turn * 12
  const foot = x * 1.38 + turn * 15
  limb(p, knee, -47 - kick, foot, -14 - kick, 31, navy, 4)
  p.line(knee + dir * 2, -43 - kick, foot, -26 - kick, '#eb482f', 28)
  p.at(foot, -9 - kick, 1, -turn * 12 - (10 * kick) / 24, () => {
    p.path(
      'M-20 -8Q-21 -20 -4 -20Q8 -20 19 -11L34 -5Q45 6 29 9H-12Q-25 7 -20 -8Z',
      navy,
      ink,
      4,
    )
    p.path('M-18 -3L16 1L34 -3L35 4L-15 7Z', white, null)
    p.path('M1 -10L16 -13M9 -6L22 -9', null, '#ffdb5c', 3)
  })
  limb(p, x * 0.46, -94, knee, -57 - kick, 45, blueShadow, 4)
  p.line(x * 0.46 + 4, -94, knee + 3, -63 - kick, uniform, 34)
  p.line(x * 0.52 + dir * 13, -91, knee + dir * 15, -58 - kick, '#5f7ba5', 2)
}

function jersey(p) {
  const { path, oval } = p
  path(
    'M-51 -149Q-43 -182 8 -181Q49 -174 55 -136L37 -89Q0 -78 -50 -91Q-62 -104 -51 -149Z',
    blueShadow,
    ink,
    5,
  )
  path('M-48 -152L-31 -171L5 -178L47 -155L32 -122L16 -96L-22 -90L-41 -108Z', uniform, null)
  path('M-47 -120L-36 -114L-43 -104M17 -101L38 -117', null, '#899bb5', 2.8)
  path('M-49 -99Q-4 -87 40 -102L38 -88Q-1 -76 -50 -88Z', navy, ink, 3.6)
  p.at(-12, -133, 0.94, -9, () => {
    p.text('9', 0, 0, 53, navy, 'dela', 47)
    oval(-16, -14, 2, 2, '#497593')
  })
  path('M-46 -167Q-17 -146 32 -159L37 -176L-29 -183Z', coral, ink, 4)
}

function bat(p, grip, theta, level, length) {
  p.at(
    grip.x,
    grip.y,
    length,
    theta / rad,
    () => {
      const body =
        'M-27 -7Q-30 -16 -22 -16Q-18 -16 -17 -9L56 -8Q98 -8 154 -17L219 -18Q235 -15 230 5Q229 18 218 18L154 17Q103 9 49 8L-17 9Q-18 16 -24 16Q-31 15 -27 7Z'
      const colors =
        level >= 10
          ? ['#ee9231', '#ffeb77', '#fff9b2']
          : level >= 5
            ? ['#855347', '#dcb093', '#ffebc0']
            : ['#cc7433', '#ffc35e', '#fff0a8']
      p.path(body, colors[0], ink, 4.5)
      p.path(
        'M52 -6L104 -9L159 -15L219 -15Q232 -14 226 6Q225 12 217 10L156 9L80 3L52 4Z',
        colors[1],
        null,
      )
      p.path('M87 -4L150 -12L219 -12L223 -6L159 -7Z', colors[2], null)
      p.path('M224 -12Q231 1 224 13', null, '#9c5429', 2.5)
      p.box(-17, -8, 70, 16, navy, 2)
      for (let i = 0; i < 6; i++) p.line(i * 10 - 2, -6, i * 10 - 10, 6, '#4c6891', 3)
      p.line(122, -9, 122, 10, coral, 4)
      p.line(129, -10, 129, 10, navy, 3)
      p.path('M151 -4H175L168 2H184L154 8L159 2H145Z', level >= 10 ? redBrown : navy, null)
    },
    1,
  )
}
const redBrown = '#b83223'

function glove(p, x, y, angle) {
  p.at(x, y, 1, angle, () => {
    p.box(-15, -19, 30, 38, '#ef4a2c', 10, ink, 3.3)
    p.path('M-13 -10L13 -10M-14 -2H12M-13 7H9', null, '#972f29', 2)
    p.box(-15, -21, 28, 10, '#fff4da', 5, ink, 2.6)
    p.oval(10, 8, 9, 14, '#ff6c46', ink, 2.8, -37)
  })
}

export function drawHitter(
  p,
  aim,
  { t = 0, swing = 0, load = 0, blink = false, mood = '', level = 0 } = {},
) {
  const stage = unit(swing)
  const follow = unit(swing - 1)
  const dx = aim.x - plate.x,
    dy = aim.y - plate.y
  const feetX = 309 + dx * 0.7
  const dip = dy * 0.37 + Math.sin(t * 3) * 2
  p.at(feetX, 601, 1, 0, () => {
    p.oval(-35, -4, 182, 21, '#4526313a')
    p.oval(3, 0, 123, 12, '#45263142')
    tail(p, Math.sin(t * 4) * 4 - 12 * stage + 5 * load)
    leg(p, -48, -1, 0, stage)
    leg(p, 51, 1, load * 23, stage)
    p.at(-14 * load + 21 * stage, 0, 1, 0, () => {
      const shoulder = { x: 26, y: -146 + dip * 0.85 }
      const baseGrip = { x: 99 - load * 20, y: shoulder.y + 6 - 17 * load }
      const tx = aim.x - feetX + 14 * load - 21 * stage
      const ty = aim.y - 601
      const hitAngle = Math.atan2(ty - shoulder.y, tx - shoulder.x)
      const startAngle = (-95 - 16 * load + dx * 0.024) * rad
      const theta = mix(mix(startAngle, hitAngle, stage), -2.56, follow)
      const length = 1 - 0.47 * Math.sin(PI * follow)
      const distal = clamp(Math.hypot(tx - shoulder.x, ty - shoulder.y) - 183, 43, 104)
      const grip = {
        x: mix(
          mix(baseGrip.x, shoulder.x + distal * Math.cos(hitAngle), stage),
          -25,
          follow,
        ),
        y:
          mix(
            mix(baseGrip.y, shoulder.y + distal * Math.sin(hitAngle), stage),
            -156 + dip,
            follow,
          ) -
          10 * Math.sin(PI * follow),
      }
      p.at(0, -149 + dip, 1, 3 - 10 * load + 12 * stage, () => {
        p.path('M-16 -27Q-62 -42 -115 -27L-93 -17L-116 -2Q-72 -18 -32 3Z', coral, ink, 4)
        p.path('M-30 -24L-96 -23L-62 -19Z', '#ff9964', null)
      })
      p.at(
        0,
        -88,
        1,
        -4 + load * 8 - stage * 6,
        () => p.at(0, 88, 1, 0, () => jersey(p)),
        1 - dip / 90,
      )
      const far = { x: grip.x + 10 * Math.cos(theta), y: grip.y + 10 * Math.sin(theta) }
      limb(p, 31, shoulder.y, far.x, far.y, 25, navy)
      const front = stage > 0.18 && follow < 0.64
      if (!front) bat(p, grip, theta, level, length)
      p.at(
        -7 + stage * 14,
        -221 + dip,
        0.98,
        -3 + Math.sin(t * 2) * 1.4 - 7 * load + 5 * stage,
        () => foxHead(p, blink, mood, dx / 130),
      )
      if (front) bat(p, grip, theta, level, length)
      const elbowX = grip.x * 0.35 - 3
      const elbowY = shoulder.y + 32 + 16 * stage
      limb(p, -32, shoulder.y - 3, elbowX, elbowY, 26, navy, 3.7)
      limb(
        p,
        elbowX,
        elbowY,
        grip.x - 6 * Math.cos(theta),
        grip.y - 6 * Math.sin(theta),
        24,
        navy,
      )
      p.oval(-34, shoulder.y + 3, 24, 26, uniform, ink, 3, -22)
      p.path(new Path2D('M-52 ' + (shoulder.y + 12) + 'q12 16 34 -1'), null, navy, 4)
      p.oval(-38, shoulder.y - 3, 9, 9, coral)
      glove(p, far.x, far.y, theta / rad + 90)
      glove(
        p,
        grip.x - 13 * Math.cos(theta),
        grip.y - 13 * Math.sin(theta),
        theta / rad + 90,
      )
    })
  })
}
const PI = Math.PI
export function swingProgress(elapsed) {
  if (elapsed < 0) return 0
  if (elapsed <= swingTime) return (elapsed / swingTime) ** 1.65
  return 1 + Math.sin((unit((elapsed - swingTime) / 196) * PI) / 2)
}
