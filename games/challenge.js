// Shared links pin a seed, never a stored score. The target is an informal goal.
export function challenge(params, dailySeed) {
  const raw = params.get('seed'),
    target = params.get('goal')
  if (
    !/^\d{1,10}$/.test(raw) ||
    Number(raw) > 0xffffffff ||
    !/^\d{1,7}$/.test(target)
  )
    return null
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
  return url
}
export function comparison(value, goal, format) {
  return value > goal
    ? '目標を ' + format(value - goal) + ' 上回った！'
    : value === goal
      ? '目標と同じ記録！'
      : '目標まであと ' + format(goal - value)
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
}) {
  const { qrcode } = await import('./vendor/qrcode.js')
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 675
  await Promise.all([document.fonts.ready, cover.decode()])
  const c = canvas.getContext('2d')
  c.fillStyle = '#151832'
  c.fillRect(0, 0, 1200, 675)
  function print(str, x, y, size, fill = '#ffffff', max = 1060) {
    c.fillStyle = fill
    c.font = '850 ' + size + 'px jp,sans-serif'
    c.fillText(str, x, y, max)
  }
  c.save()
  c.beginPath()
  c.roundRect(580, 48, 570, 372, 36)
  c.clip()
  const scale = Math.max(570 / cover.naturalWidth, 372 / cover.naturalHeight)
  const w = cover.naturalWidth * scale,
    h = cover.naturalHeight * scale
  c.drawImage(cover, 865 - w / 2, 234 - h / 2, w, h)
  c.restore()
  print('スキマプレイ', 57, 104, 42, '#75f7d7')
  print(badge.stars, 368, 104, 48, '#ffde63')
  print(title, 57, 224, 56, '#ffffff', 485)
  print(score, 48, 382, 124, '#ffde63', 490)
  print(detail, 58, 517, 44, '#fff', 852)
  const code = qrcode(0, 'M')
  code.addData(link.href)
  code.make()
  const n = code.getModuleCount(),
    u = Math.floor(210 / (n + 8)),
    size = (n + 8) * u
  const left = 1146 - size,
    top = 646 - size
  c.fillStyle = '#fff'
  c.fillRect(left, top, size, size)
  c.fillStyle = '#101129'
  for (let row = 0; row < n; row++)
    for (let col = 0; col < n; col++)
      if (code.isDark(row, col))
        c.fillRect(left + (col + 4) * u, top + (row + 4) * u, u, u)
  c.fillStyle = '#414564'
  c.fillRect(58, 557, 865, 2)
  print(
    badge.title || (day ? day + '　日替わり' : 'codetas.com/games/' + id + '/'),
    58,
    623,
    31,
    '#a9b5e8',
    468,
  )
  print('同じ条件で挑戦する →', 583, 623, 30, '#fff', 333)
  const anchor = document.createElement('a')
  anchor.download = id + '-' + score + '.png'
  anchor.href = canvas.toDataURL('image/png')
  anchor.click()
}

// Set each goal in its game's own units. The last one awards a title.
const goals = {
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
      stars +
      '　' +
      (title || '次は ' + levels[next].toLocaleString('ja-JP') + unit),
  }
}
