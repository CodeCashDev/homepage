import { isShort, premiere, rulesFor, acceptsRules } from './rules.js?v=11'
// Shared links pin a seed, never a stored score. The target is an informal goal.
export function challenge(params, dailySeed, id) {
  // Old links still open the same game but cannot set a target in another unit.
  if (premiere(id) && !acceptsRules(id, Number(params.get('r')))) return null
  const raw = params.get('seed'),
    target = params.get('goal')
  if (
    !/^\d{1,10}$/.test(raw) ||
    Number(raw) > 0xffffffff ||
    !/^\d{1,7}$/.test(target)
  )
    return null
  const max = { duck: 1850, daruma: 5800, gummy: 294000, nigaoe: 100 }
  if (isShort(id) && Number(target) > (max[id] ?? 300)) return null
  return {
    seed: Number(raw),
    goal: Number(target),
    daily: params.get('daily') === '1' && Number(raw) === dailySeed,
  }
}
export function invite(origin, record) {
  const url = new URL(origin)
  if (record.day) url.searchParams.set('daily', '1')
  url.searchParams.set('seed', record.seed)
  url.searchParams.set('goal', record.value)
  if (premiere(record.id)) url.searchParams.set('r', rulesFor(record.id))
  return url
}
export function comparison(value, goal, format) {
  return value > goal
    ? '目標を ' + format(value - goal) + ' 上回った！'
    : value === goal
      ? '目標と同じ記録！'
      : '目標まであと ' + format(goal - value)
}
// Each QR has a quiet zone of four whole modules, even on a scaled canvas.
export async function challengeCode(link, maxSize = 180) {
  const { qrcode } = await import('./vendor/qrcode.js')
  const code = qrcode(0, 'M')
  code.addData(link.href)
  code.make()
  const n = code.getModuleCount(),
    u = Math.floor(maxSize / (n + 8)),
    size = (n + 8) * u
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')
  c.fillStyle = '#fff'
  c.fillRect(0, 0, size, size)
  c.fillStyle = '#0b1219'
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++)
      if (code.isDark(row, col)) c.fillRect((col + 4) * u, (row + 4) * u, u, u)
  return canvas
}
export async function downloadCard({
  id,
  title,
  score,
  detail,
  day,
  cover,
  link,
  badge,
  play,
  message,
  rows,
}) {
  const code = await challengeCode(link, play ? 250 : 220)
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 675
  await Promise.all([document.fonts.ready, cover.decode()])
  const c = canvas.getContext('2d')
  c.fillStyle = '#10161b'
  c.fillRect(0, 0, 1200, 675)
  function print(str, x, y, size, fill = '#f7f5f2', max = 1060, weight = 800) {
    c.fillStyle = fill
    c.font = weight + ' ' + size + 'px jp,sans-serif'
    c.fillText(str, x, y, max)
  }
  const left = play ? 590 : 48
  const x = 1164 - code.width
  const actionWidth = 553
  if (play) {
    // A highlight often precedes the final point. Keep the action, leave
    // the in-progress score and control strip outside the result image.
    const top = 56
    const bottom = id === 'haul' ? 440 : id === 'brake' ? 462 : 449
    const height = ((bottom - top) * play.height) / 540
    const width = (height * actionWidth) / canvas.height
    c.drawImage(
      play,
      (play.width - width) / 2,
      (top * play.height) / 540,
      width,
      height,
      0,
      0,
      actionWidth,
      canvas.height,
    )
  } else {
    const scale = Math.max(542 / cover.naturalWidth, 365 / cover.naturalHeight)
    c.save()
    c.beginPath()
    c.roundRect(624, 29, 545, 364, 8)
    c.clip()
    const w = cover.naturalWidth * scale,
      h = cover.naturalHeight * scale
    c.drawImage(cover, 896 - w / 2, 211 - h / 2, w, h)
    c.restore()
  }
  c.fillStyle = '#ff6041'
  c.fillRect(left, 48, 8, 34)
  print('スキマプレイ', left + 22, 77, 34, '#f5f5ef', 275)
  print(badge.stars, left + 295, 77, 39, '#ffd284')
  print(title, left, play ? 155 : 174, play ? 61 : 60, '#fff', play ? 570 : 545)
  print(score, left - 4, play ? 263 : 296, 107, '#ffd284', play ? 570 : 526)
  print(message, left, play ? 326 : 365, 38, '#fff', play ? 570 : 530)
  print(
    detail,
    left,
    play ? 380 : 442,
    34,
    '#cbd4dd',
    play ? 570 : Math.min(892, x - left - 24),
    650,
  )
  c.drawImage(code, x, 646 - code.height)
  c.fillStyle = '#36414d'
  c.fillRect(left, play ? 430 : 482, x - left - 32, 2)
  if (rows) {
    rows.forEach((row, i) => {
      const w = (x - left - 27) / rows.length,
        p = left + w * i
      print(row[0], p, 490, 22, '#adbdce', w - 8, 600)
      print(row[1], p, 537, 29, '#f4ede6', w - 10)
    })
  } else
    print(
      badge.title || (day ? day + '　日替わり' : 'CodeTas'),
      left,
      550,
      32,
      '#ffbba4',
      450,
    )
  print('同じ条件で挑戦する　→', left, 631, 28, '#f5f5ef', x - left - 30)
  const anchor = document.createElement('a')
  anchor.download = id + '-' + score + '.png'
  anchor.href = canvas.toDataURL('image/png')
  anchor.click()
}

// Set each goal in its game's own units. The last one awards a title.
const goals = {
  duck: [150, 400, 850, '空飛ぶアヒル'],
  daruma: [3000, 3700, 4600, 'だるま落とし名人'],
  gummy: [1000, 3000, 6500, 'グミ食べ放題'],
  neko: [160, 230, 275, '敏腕カメラマン'],
  ojigi: [80, 180, 260, 'おじぎの達人'],
  nigaoe: [45, 70, 90, '人間コピー機'],
  brake: [1500, 2400, 2900, '終電の職人'],
  haul: [4, 8, 15, '引越しの鉄人'],
  guard: [5, 15, 30, '国宝守護神'],
  yoidama: [2000, 8000, 18000, '夜空の花火師'],
  neon: [200, 1100, 3000, '光速パイロット'],
  pudding: [60, 220, 450, '海岸線の運び屋'],
  sushi: [4, 9, 16, 'すしの摩天楼'],
  soda: [300, 420, 480, '泡の職人'],
  donuts: [500, 900, 1150, '記憶の達人'],
  taiyaki: [10, 28, 48, '大漁ねこ'],
  toast: [850, 950, 990, '体内時計の達人'],
  melon: [1400, 2000, 2350, '居合の達人'],
  ice: [3, 6, 9, '注文の達人'],
  rice: [10, 22, 35, '金の早押し王'],
  dango: [2, 4, 5, '全勝棋士'],
  coffee: [1, 2, 3, '一筆バリスタ'],
  pancake: [750, 1050, 1200, '返しの達人'],
  bento: [2, 5, 9, '暗算料理長'],
  popcorn: [5, 16, 30, '全消し名人'],
  candy: [1, 3, 5, '反転の達人'],
  cake: [375, 450, 490, '黄金のナイフ'],
}
export function achievement(id, value, unit) {
  const levels = goals[id]
  const next = levels.slice(0, 3).findIndex((n) => n > value)
  const earned = next === -1 ? 3 : next
  const stars = '★'.repeat(earned) + '☆'.repeat(3 - earned)
  const title = earned === 3 ? levels[3] : ''
  return {
    stars,
    title,
    label:
      stars + '　' + (title || '次は ' + levels[next].toLocaleString('ja-JP') + unit),
  }
}
