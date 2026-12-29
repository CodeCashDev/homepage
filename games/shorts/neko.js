// A pose is a pair of small numbers. The print needs the pose, never the
// pointer trail, a screenshot, or access to the player's camera.
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const ease = (v) => {
  const n = clamp(v, 0, 1)
  return n * n * (3 - 2 * n)
}
export function portrait(cat, phase, steer) {
  const enter = 1 - ease(phase / 87)
  const leap = ease((phase - 92) / 76)
  const paw = cat.prank === 0 ? ease((phase - 116) / 44) : 0
  const wink = Math.max(0, 1 - Math.abs(phase - cat.blink) / 12)
  const eyes = Math.max(wink, cat.prank === 1 ? leap : 0)
  const tongue = cat.prank === 2 ? leap : ease((phase - 122) / 90) * 0.3
  const x = Math.round(cat.side * (87 * enter - leap * 19 + cat.drift) + steer)
  const y = Math.round(95 * enter - leap * 16)
  const tilt = cat.side * (enter * 23 - leap * 24) + 0.09 * steer
  const size = 1 - 0.26 * enter + leap * (cat.prank === 0 ? 0.59 : 1.08)
  const error =
    Math.abs(x) * 0.56 +
    Math.abs(y) * 0.48 +
    Math.abs(size - 1) * 54 +
    eyes * 31 +
    paw * 36
  const score = clamp(100 - Math.round(error), 0, 100)
  const caption =
    paw > 0.5
      ? '肉球だけ出勤'
      : eyes > 0.6
        ? '勤務中に熟睡'
        : tongue > 0.5
          ? 'なめてますね'
          : size > 1.35
            ? '近すぎます'
            : y > 48
              ? 'まだ着席前'
              : Math.abs(x) > 42
                ? 'よそ見中'
                : score === 100
                  ? '一発採用！'
                  : score >= 93
                    ? 'いいお顔'
                    : score >= 78
                      ? 'ギリ採用'
                      : '撮り直し'
  return { cat, phase, steer, x, y, tilt, size, paw, eyes, tongue, caption, score }
}
function report(shots) {
  if (shots.length !== 3) return
  const score = shots.reduce((sum, shot) => sum + shot.score, 0)
  const worst = shots.reduce((a, b) => (a.score <= b.score ? a : b))
  const count = shots.filter((p) => p.score >= 78).length
  const message =
    score === 300
      ? '全員、即採用！'
      : count === 3
        ? '全員、履歴書に貼れます'
        : count === 0
          ? '全員、撮り直しです'
          : worst.caption + '！'
  return {
    score,
    shots,
    message,
    detail: shots.map((shot) => shot.caption).join(' ／ '),
    rows: shots.map((shot) => [shot.cat.name, shot.score + '点']),
    focus: shots[2].time,
    intro: '3匹とも、履歴書に貼れる顔で撮れる？',
    caption: worst.cat.name + '　' + worst.caption,
    print: shots.flatMap((shot) => [shot.phase, shot.steer + 80]),
  }
}
export function neko(g) {
  const names = [
    ['きなこ', 'とら', 'おこげ'],
    ['わさび', 'のり', 'おはぎ'],
    ['もち', 'しらす', 'おでん'],
  ]
  const tricks = g.shuffle([0, 1, 2])
  const cats = names.map((choices, i) => ({
    coat: i,
    name: choices[g.int(choices.length)],
    beat: [131, 99, 84][i] + g.int(22),
    drift: [0, 10, 18][i],
    side: g.int(2) ? 1 : -1,
    blink: [44, 65, 112][i],
    prank: tricks[i],
  }))
  const s = { shots: [], cats, phase: 'ready', ticks: 0, steer: 0 }
  let origin = 0
  function pose() {
    const cat = cats[s.shots.length]
    return portrait(
      cat,
      Math.min(180, Math.round((90 * s.ticks) / cat.beat)),
      s.steer,
    )
  }
  function reset() {
    s.phase = 'ready'
    s.ticks = s.steer = 0
    s.pose = pose()
  }
  reset()
  function shutter() {
    if (s.phase !== 'aim') return
    s.shots.push({ ...s.pose, time: g.t })
    s.phase = 'print'
    s.ticks = 0
    g.score += s.pose.score
    g.effect?.('shutter')
    s.report = report(s.shots)
  }
  return {
    view: s,
    releaseAt: true,
    waiting: () => s.phase === 'ready',
    tap(x) {
      if (s.phase !== 'ready') return
      s.phase = 'aim'
      origin = x
      g.effect?.('toy')
    },
    move(x) {
      if (s.phase !== 'aim') return
      s.steer = clamp(Math.round((x - origin) * 0.65), -80, 80)
      s.pose = pose()
    },
    release: shutter,
    cancel() {
      if (s.phase === 'aim') reset()
    },
    tick() {
      if (s.phase === 'ready') return
      s.ticks++
      if (s.phase === 'aim') {
        s.pose = pose()
        if (s.pose.phase >= 180) shutter()
      } else if (s.phase === 'print' && s.ticks >= 120) {
        if (s.report) g.finish(s.report.message)
        else reset()
      }
    },
    highlight: () => s.report?.detail ?? s.shots.length + '匹を撮影',
    fromPrint(bytes) {
      if (bytes.length !== 6 || bytes.some((v, i) => v > (i % 2 ? 160 : 180))) return
      return report(
        cats.map((cat, i) => portrait(cat, bytes[2 * i], bytes[2 * i + 1] - 80)),
      )
    },
  }
}
