import { aimAt, allStars, clamp, unit, cleared, finished, rivals } from './league.js'

export function swing(p, point, delta) {
  const center = aimAt(p, point)
  const dx = center.x - p.x,
    dy = center.y - p.y
  const { speed, radius, time } = p.ability
  const offset = Math.hypot(dx, dy * 1.12)
  const reach = offset / radius
  const timing = delta / time
  const late = Math.abs(timing)
  const pointValue = p.id + 1
  const base = {
    center,
    dx,
    dy,
    delta: Math.round(delta),
    distance: 0,
    angle: 0,
    direction: 0,
    fence: p.fence,
    points: 6 + Math.floor(pointValue * 0.65),
    perfect: false,
  }
  if (late > 1 || reach > 1) {
    const reason = late > 1 ? (delta < 0 ? 'early' : 'late') : 'missed'
    return { ...base, result: 'miss', reason }
  }
  // Timing sets the spray angle. Contact below the ball adds loft, while
  // hitting the top sends a grounder. Once swung, the outcome has no RNG.
  const direction = timing * 54 + (dx / radius) * 28
  const foul = Math.abs(direction) > 45
  const angle = clamp(32 + (dy / radius) * 32 - late * 4, 5, 65)
  const quality = unit(1 - reach ** 1.65 * 0.33 - late ** 1.5 * 0.36)
  const exit = speed * quality
  const distance = Math.max(
    1,
    Math.round((exit * exit * Math.sin((2 * angle * Math.PI) / 180)) / 9.81),
  )
  const homer = !foul && distance >= p.fence
  const perfect = reach < 0.24 && late < 0.29
  const result = foul ? 'foul' : homer ? 'hr' : 'fair'
  let reason = homer ? 'over' : 'short'
  if (!homer) {
    if (foul || (late > 0.46 && late > reach * 0.8)) reason = delta < 0 ? 'early' : 'late'
    else if (reach > 0.4) reason = 'missed'
  }
  const points = base.points + (foul ? 4 : homer ? 14 : 8) + (perfect ? 3 : 0)
  return { ...base, result, reason, direction, distance, angle, exit, points, perfect }
}

export function take(p) {
  return {
    result: 'take',
    reason: 'late',
    distance: 0,
    fence: p.fence,
    points: 5,
    perfect: false,
  }
}

export function advice(hit) {
  if (hit.result === 'take') return '球が輪に重なるときにクリック'
  if (hit.result === 'hr')
    return hit.perfect
      ? '芯をとらえた！'
      : hit.distance - hit.fence <= 3
        ? 'ギリギリ入った！'
        : 'ナイスバッティング！'
  if (hit.reason === 'early') return '振るのが早い！'
  if (hit.reason === 'late') return '振るのが遅い！'
  if (hit.reason === 'short')
    return 'あと' + (hit.fence - hit.distance) + 'm！ パワーを上げよう'
  const direction =
    Math.abs(hit.dy) > Math.abs(hit.dx)
      ? hit.dy > 0
        ? '上'
        : '下'
      : hit.dx > 0
        ? '左'
        : '右'
  return 'もう少し' + direction + 'を狙おう'
}

export function report(r) {
  if (r.stage === allStars) return '総当たりで ' + r.homers + '本のホームラン！'
  if (cleared(r))
    return r.homers === r.index
      ? '全球ホームラン！'
      : r.stage === rivals.length - 1
        ? '全投手を攻略！'
        : '次の投手に挑めるぞ！'
  const reasons = [
    [r.short, 'フェンス手前の打球が多め。パワーを上げよう。'],
    [r.missed, '芯がずれ気味。ミートを上げよう。'],
    [r.late, '遅れ気味。選球眼を上げると球がゆっくり見えるよ。'],
    [r.early, '振り急ぎ気味。輪が縮むまで待とう。'],
  ]
  return reasons.sort((a, b) => b[0] - a[0])[0][1]
}

export function score(r, hit, firstClear = false) {
  if (finished(r)) throw Error('The series is already over')
  const next = { ...r, index: r.index + 1, history: [...r.history, hit.result].slice(-12) }
  const homer = hit.result === 'hr'
  next.streak = homer ? r.streak + 1 : 0
  next.combo = Math.max(r.combo, next.streak)
  next.homers += Number(homer)
  next.outs += Number(!homer)
  next.noSwing = hit.result === 'take' ? r.noSwing + 1 : 0
  if (hit.result === 'hr' || hit.result === 'fair') {
    next.hits++
    next.longest = Math.max(r.longest, hit.distance)
  }
  if (!homer) next[hit.reason]++
  next.bonus = finished(next) && cleared(next) && firstClear ? 25 + next.stage * 5 : 0
  const streakPoints = Math.min(9, Math.max(0, next.streak - 1) * 3)
  next.earned += hit.points + streakPoints + next.bonus
  return next
}
