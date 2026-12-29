// All flight coordinates refer to the same batting view, even on a phone.
export const WIDTH = 1152
export const HEIGHT = 648
export const plate = { x: 593, y: 454, w: 328, h: 178 }
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
export const unit = (n) => clamp(n, 0, 1)
export const mix = (a, b, t) => a + (b - a) * t
export const statLimit = 12
export const stats = [
  { key: 'power', title: 'パワー', hint: '同じ当たりでも遠くへ飛ぶ' },
  { key: 'meet', title: 'ミート', hint: '芯と打てる時間が広がる' },
  { key: 'eye', title: '選球眼', hint: '球がゆっくり見え、予告が早まる' },
]

// Each opponent teaches one new read, then combines it with familiar pitches.
export const rivals = [
  {
    kind: 'gull',
    name: 'ナギ',
    animal: 'カモメ',
    title: '潮風のルーキー',
    color: '#1280b4',
    accent: '#78ecff',
    goal: 2,
    count: 6,
    fence: 82,
    travel: 1210,
    sky: 0,
    spread: 0.57,
    tips: 'まずは直球。黄色い輪が縮んだら振ろう。',
    types: ['straight', 'straight', 'float', 'straight'],
  },
  {
    kind: 'cat',
    name: 'ミケ',
    animal: '三毛猫',
    title: '路地裏の技巧派',
    color: '#e75824',
    accent: '#ffdb7b',
    goal: 3,
    count: 7,
    fence: 87,
    travel: 1100,
    sky: 0,
    spread: 0.72,
    tips: '遅い球と速い球。最初に動いた速さを見よう。',
    types: ['straight', 'change', 'fast', 'straight', 'change'],
  },
  {
    kind: 'rabbit',
    name: 'ツキ',
    animal: 'ウサギ',
    title: '跳ねる左腕',
    color: '#b1386b',
    accent: '#ffb5cf',
    goal: 3,
    count: 8,
    fence: 92,
    travel: 1040,
    sky: 1,
    spread: 0.81,
    left: true,
    tips: '浮き上がる球は、最後に少し上を狙おう。',
    types: ['rise', 'straight', 'rise', 'change', 'fast'],
  },
  {
    kind: 'seal',
    name: 'ゴマ',
    animal: 'アザラシ',
    title: 'うずしおの魔術師',
    color: '#246c99',
    accent: '#7ce2fd',
    goal: 4,
    count: 8,
    fence: 97,
    travel: 960,
    sky: 1,
    spread: 0.88,
    tips: '左右に曲げてくる。手元の動きに注目。',
    types: ['curve', 'slider', 'fast', 'curve', 'change', 'slider'],
  },
  {
    kind: 'octo',
    name: 'ハチ',
    animal: 'タコ',
    title: '深海の落とし屋',
    color: '#c03945',
    accent: '#ffada6',
    goal: 5,
    count: 9,
    fence: 101,
    travel: 900,
    sky: 2,
    spread: 0.94,
    tips: 'フォークは手前で急降下。高めを追いすぎない。',
    types: ['dive', 'fast', 'dive', 'rise', 'curve', 'dive'],
  },
  {
    kind: 'tanuki',
    name: 'ゲン',
    animal: 'タヌキ',
    title: '夕凪の化かし屋',
    color: '#854ba0',
    accent: '#ffdca0',
    goal: 5,
    count: 10,
    fence: 105,
    travel: 855,
    sky: 2,
    spread: 1,
    left: true,
    tips: '揺れる球と消える球。影と最後の輪が頼りだ。',
    types: ['knuckle', 'hide', 'curve', 'fast', 'hide', 'knuckle'],
  },
  {
    kind: 'orca',
    name: 'クロ',
    animal: 'シャチ',
    title: '黒潮の豪腕',
    color: '#175181',
    accent: '#86d9ff',
    goal: 6,
    count: 10,
    fence: 111,
    travel: 780,
    sky: 3,
    spread: 1,
    tips: '剛速球のあとの緩い球。振り急ぎに注意。',
    types: ['jet', 'jet', 'change', 'dive', 'jet', 'slider', 'rise'],
  },
  {
    kind: 'dragon',
    name: 'ライカ',
    animal: '龍',
    title: '灯台の守り神',
    color: '#165450',
    accent: '#ffda66',
    goal: 8,
    count: 12,
    fence: 118,
    travel: 728,
    sky: 3,
    spread: 1,
    tips: '雷球は最後にもう一度曲がる。芯を信じよう。',
    types: [
      'bolt',
      'curve',
      'jet',
      'dive',
      'hide',
      'change',
      'knuckle',
      'bolt',
      'rise',
      'slider',
    ],
  },
]
export const allStars = rivals.length
export const names = {
  straight: 'ストレート',
  float: 'ゆるい直球',
  fast: '速球',
  change: 'チェンジアップ',
  rise: 'ライズ',
  curve: 'カーブ',
  slider: 'スライダー',
  dive: 'フォーク',
  knuckle: 'ナックル',
  hide: 'どろん球',
  jet: '剛速球',
  bolt: '雷球',
}
const speed = {
  straight: 1,
  float: 1.1,
  fast: 0.85,
  change: 1.38,
  rise: 1.03,
  curve: 1.12,
  slider: 0.98,
  dive: 1.02,
  knuckle: 1.25,
  hide: 1.14,
  jet: 0.765,
  bolt: 0.965,
}
export const baseStats = () => ({ power: 0, meet: 0, eye: 0 })
export const price = (lv) => (lv >= statLimit ? 0 : 25 + lv * 12 + lv * lv)
export function attributes({ power, meet, eye }) {
  return {
    speed: 34.2 + power * 0.95,
    radius: 57 + meet * 3.35,
    time: 165 + meet * 4.8,
    vision: 1 + eye * 0.027,
    reveal: eye * 27,
  }
}

// The seed and pitch number are enough to resume an unfinished series.
function randomSource(seed) {
  let n = seed
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}

export function newRound(stage, seed) {
  return {
    stage,
    seed: seed >>> 0,
    index: 0,
    homers: 0,
    outs: 0,
    hits: 0,
    longest: 0,
    earned: 0,
    streak: 0,
    combo: 0,
    early: 0,
    late: 0,
    missed: 0,
    short: 0,
    noSwing: 0,
    history: [],
    bonus: 0,
  }
}
export function finished(r) {
  return r.stage === allStars ? r.outs >= 3 : r.index >= rivals[r.stage].count
}
export function cleared(r) {
  return r.stage < allStars && r.homers >= rivals[r.stage].goal
}
export function pitcher(r) {
  if (r.stage !== allStars) return r.stage
  const pick = randomSource(r.seed + Math.floor(r.index / 8) * 19839)
  const order = rivals.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const other = Math.floor(pick() * (i + 1))
    ;[order[i], order[other]] = [order[other], order[i]]
  }
  return order[r.index % order.length]
}
export function pitchFor(r, levels) {
  const id = pitcher(r)
  const rival = rivals[id]
  const bonus = r.stage === allStars
  const dice = randomSource(
    (r.seed ^ Math.imul(r.index + 1, 0x85ebca6b) ^ Math.imul(id + 1, 0x27d4eb2d)) >>> 0,
  )
  dice()
  const ability = attributes(levels)
  const types = rival.types
  const pitch =
    bonus || r.index >= types.length
      ? types[Math.floor(dice() * types.length)]
      : types[r.index]
  const gentle = !bonus && id === 0
  const first = gentle && r.index === 0
  const spread = bonus ? 1 : rival.spread
  const side = dice() < 0.5 ? 1 : -1
  const x = plate.x + (first ? 0 : (dice() * 2 - 1) * 135 * spread)
  let y = plate.y + (first ? 0 : (dice() * 2 - 1) * 70 * spread)
  if (pitch === 'dive') y = plate.y + 26 + dice() * 40
  if (pitch === 'rise') y = plate.y - 26 - dice() * 36
  const scale = gentle ? 1 : 0.954 + dice() * 0.092
  const pace = bonus ? Math.max(648, 844 - 12 * r.index) : rival.travel
  const duration = Math.round(pace * speed[pitch] * scale * ability.vision)
  const fence = bonus ? Math.min(155, 105 + 2 * r.homers) : rival.fence
  return {
    id,
    kind: pitch,
    x: Math.round(x),
    y: Math.round(y),
    side,
    phase: dice() * Math.PI * 2,
    fence,
    ability,
    duration,
    windup: first ? 940 : bonus ? 670 : 800 - id * 19,
    release: { x: plate.x + (rival.left ? 58 : -58), y: 218 },
    assist: bonus ? 0 : ([0.58, 0.38, 0.18][id] ?? 0),
    preview: Math.min(
      duration,
      Math.round(
        (bonus ? 160 : [1800, 850, 610, 430, 330, 265, 200, 160][id]) + ability.reveal,
      ),
    ),
    vanish: pitch === 'hide' ? Math.max(0.06, 0.31 - levels.eye * 0.018) : 0,
  }
}

export function ballAt(p, t) {
  // Perspective brings most of the lateral break into the last third.
  const progress = unit(t)
  const u = t < 0 ? 0 : t / (1.95 - 0.95 * Math.min(1, t))
  const curve = Math.sin(PI * progress)
  let x = mix(p.release.x, p.x, u)
  let y = mix(p.release.y, p.y, u) - curve * 31
  let visible = true
  const sweep = Math.sin(PI * progress ** 2.8)
  switch (p.kind) {
    case 'float':
      y -= curve * 23
      break
    case 'change':
      y -= curve * 55
      break
    case 'rise':
      y += sweep * 66
      break
    case 'curve':
      x += sweep * 108
      y -= curve * 20
      break
    case 'slider':
      x -= sweep * 97
      break
    case 'dive':
      y -= sweep * 87
      break
    case 'knuckle':
      x += curve * 53 * Math.sin(5 * PI * progress + p.phase)
      y += curve * 28 * Math.cos(6 * PI * progress + p.phase)
      break
    case 'hide':
      visible = t < 0.66 - p.vanish * 0.5 || t > 0.66 + p.vanish * 0.5
      x += sweep * 42 * p.side
      break
    case 'bolt':
      x += Math.sin(2 * PI * progress ** 2) * 94 * p.side * Math.min(1, t * 2)
      y -= sweep * 40
      break
    case 'jet':
      y += curve * 14
      break
  }
  if (t > 1) y += (t - 1) * 415
  return { x, y, r: 7 + 14 * Math.min(1.75, u) ** 1.55, visible }
}
const PI = Math.PI

export function aimAt(p, aim) {
  const x = clamp(aim.x, plate.x - plate.w / 2, plate.x + plate.w / 2)
  const y = clamp(aim.y, plate.y - plate.h / 2, plate.y + plate.h / 2)
  const dx = p.x - x,
    dy = p.y - y
  // In portrait mode a CSS pixel may span more than two batting units.
  const gap = Math.hypot(dx, dy)
  if (p.assist && gap <= 3) return { x: p.x, y: p.y }
  const magnet = p.assist * unit((144 - gap) / 72)
  return { x: x + dx * magnet, y: y + dy * magnet }
}
