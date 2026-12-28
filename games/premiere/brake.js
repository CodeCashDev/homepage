// Press, hold, release. Measure timing in simulation ticks so a perfect stop
// has the same acceptance window at 30, 60 and 120 Hz.
const { abs, max, min, round } = Math
export const brakeX = (f) => 28 + 304 * f
export function offset(cm) {
  if (cm === 0) return 'ぴったり 0cm'
  const distance = abs(cm) >= 1000 ? (abs(cm) / 100).toFixed(1) + 'm' : abs(cm) + 'cm'
  return cm < 0 ? distance + ' 手前' : distance + ' 超過'
}
export function brake(g) {
  const stations = [
    ['月見町', 262, 36, 0],
    ['雨宮橋', 204, 24, 0.63],
    ['終点・朝凪', 158, 15, 0],
  ].map(([name, ticks, radius, rain], i) => {
    const target = ticks + g.int(19) - 9
    const aim = (i === 0 ? 79 : 66 + g.int(16)) / 100
    return { name, rain, target, aim, radius, distance: (22 * target) / 120 + 7 }
  })
  const s = { n: 0, stops: [], previous: [], phase: 'ready' }
  function reset() {
    s.n = s.stops.length
    s.station = stations[s.n]
    s.left = s.station.distance
    s.ticks = s.position = s.speed = s.tilt = 0
    s.coffee = 97
    s.splashes = []
    s.misfire = false
    s.holding = false
    s.phase = 'ready'
  }
  reset()
  function brakeNow() {
    const { target, radius } = s.station
    const gap = s.ticks - target
    const bias = max(0, abs(gap) - 2) / (radius - 2)
    // A missed release can carry the train past the board before braking.
    // Leave room to roll forward. The train must never reverse into the stop.
    const cm = max(
      Math.sign(gap) * round(50 * bias + 9 * bias ** 2),
      round((2 - s.left) * 100),
    )
    const value = max(0, round(1000 / (1 + bias ** 1.42 * 0.52)))
    s.current = {
      cm,
      value,
      gap,
      name: s.station.name,
      position: s.position,
      time: g.t,
      good: abs(gap) <= radius,
      caption:
        cm === 0
          ? '神停車！'
          : abs(cm) <= 12
            ? 'お見事！'
            : abs(gap) <= radius
              ? 'ナイス停車！'
              : gap < 0
                ? '離すのが早い'
                : '離すのが遅い',
    }
    s.phase = 'braking'
    s.from = s.left
    s.v0 = s.speed
    s.braking = g.t
    s.spill = min(1, bias * 0.34)
    if (s.spill > 0.34) s.splashes.push({ time: g.t, direction: -1, power: s.spill })
    g.effect?.('brakes', 0.3 + 0.5 * s.spill)
  }
  function stop() {
    const r = s.current
    s.phase = 'stop'
    s.stopTime = g.t
    s.stops.push(r)
    g.score += r.value
    if (!r.good) g.effect?.('spill', 0.45)
    else g.effect?.(r.cm === 0 ? 'clear' : 'bell', 0.86)
  }
  return {
    view: s,
    waiting: () =>
      s.phase === 'resume'
        ? g.t - s.pressed >= 0.05
        : s.phase === 'ready'
          ? !s.misfire || g.t > s.short + 0.1
          : s.phase === 'stop' && s.n < 2 && g.t > s.stopTime + 0.8,
    tap() {
      if (s.phase === 'stop' && s.n < 2) reset()
      s.holding = true
      s.pressed = g.t
      if (s.phase !== 'ready' && s.phase !== 'resume') return
      s.phase = 'run'
      g.effect?.('ignition', 0.45)
    },
    cancel() {
      s.holding = false
      if (s.phase === 'run') s.phase = 'resume'
    },
    release() {
      s.holding = false
      if (s.phase !== 'run') return
      if (s.ticks < 15) {
        reset()
        s.misfire = true
        s.short = g.t
        return
      }
      brakeNow()
    },
    tick(dt) {
      const { target, radius, aim } = s.station
      if (s.phase === 'run') {
        s.ticks++
        const t = s.ticks / target
        s.position = min(1, t * aim)
        s.speed = 13 + 18 * t
        const joint = Math.floor(s.left / 8)
        s.left -= (s.speed - 9 / target) * dt
        if (joint !== Math.floor(s.left / 8)) g.effect?.('rail', 0.36)
        if (s.ticks === target - radius) g.effect?.('signal', 0.72)
        if (s.position >= 1) brakeNow()
      } else if (s.phase === 'braking') {
        const f = min(1, (g.t - s.braking) / 0.52)
        const distance = s.current.cm / 100
        s.left = -distance + (s.from + distance) * (1 - f) ** 2
        s.speed = s.v0 * (1 - f)
        s.tilt = (1 + 2 * s.spill) * Math.sin(f * 10) * (1 - f)
        s.coffee = 97 - s.spill * f * 64
        if (f >= 1) stop()
      } else if (s.phase === 'stop' && s.n === 2 && g.t - s.stopTime >= 1.05) {
        g.finish(
          g.score === 3000
            ? '全駅ぴったり！'
            : g.score >= 2700
              ? '名運転士！'
              : '終点に到着',
        )
      }
    },
    highlight() {
      if (!s.stops.length) return '停車記録なし'
      const total = s.stops.reduce((sum, r) => sum + abs(r.cm), 0)
      return (
        '3駅のズレ　合計 ' +
        total +
        'cm　成功 ' +
        s.stops.filter((r) => r.good).length +
        ' / 3 駅'
      )
    },
  }
}
