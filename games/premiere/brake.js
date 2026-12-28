// Units are seconds, metres and metres per second. A fixed tick also drives
// the fluid spring, so visual quality and display refresh cannot affect a stop.
const { abs, max, min, round } = Math
const clamp = (x, a, b) => max(a, min(b, x))
export const brakeX = (f) => 28 + 304 * f
export function offset(cm) {
  if (cm === 0) return 'ぴったり 0cm'
  const distance = abs(cm) >= 1000 ? (abs(cm) / 100).toFixed(1) + 'm' : abs(cm) + 'cm'
  return cm < 0 ? distance + ' 手前' : distance + ' 超過'
}
export function brake(g) {
  const stations = [
    {
      name: '月見町',
      subtitle: '晴れ',
      kmh: 50 + g.int(5),
      distance: 75 + g.int(6),
      power: 3.45,
      grade: 0,
      rain: 0,
    },
    {
      name: '雨ノ橋',
      subtitle: '雨で滑る',
      kmh: 60 + g.int(6),
      distance: 107 + g.int(8),
      power: 3.05,
      grade: 0.09,
      rain: 1,
    },
    {
      name: '夜明中央',
      subtitle: '下り坂・残り15mで予測終了',
      kmh: 70 + g.int(7),
      distance: 139 + g.int(9),
      power: 3.22,
      grade: 0.33,
      rain: 0.36,
    },
  ]
  const s = { stops: [], stations, splashes: [], lastSound: -1 }
  function begin() {
    const n = s.stops.length,
      station = stations[n]
    Object.assign(s, {
      station,
      n,
      speed: station.kmh / 3.6,
      left: station.distance,
      start: g.t,
      phase: 'approach',
      target: 0,
      pressure: 0,
      decel: 0,
      coffee: 100,
      tilt: 0,
      velocity: 0,
      splashes: [],
      touched: false,
      dragging: false,
      lastBand: 0,
    })
    predict()
  }
  function predict() {
    // Leading term compensates for the time the brake takes to bite.
    const {
      speed: v,
      pressure,
      target,
      station: { power, grade },
    } = s
    const decel = target * power - grade + 0.055
    const dist =
      decel > 0.001
        ? ((v * v) / 2 + 0.23 * v * (target - pressure) * power) / decel
        : Infinity
    s.prediction = dist - s.left
    s.suggest =
      (((v * v) / 2 - 0.23 * v * pressure * power) / max(0.01, s.left - 0.23 * v) +
        grade -
        0.055) /
      power
    s.blind = s.n === 2 && s.left < 15
  }
  function splash(loss, side) {
    loss = min(s.coffee, loss)
    if (loss <= 0) return
    s.coffee -= loss
    if (g.watch && (g.t - (s.splashes.at(-1)?.time ?? -1) > 0.065 || loss > 2)) {
      s.splashes.push({ time: g.t, direction: side, power: min(1, 0.4 + loss / 7) })
      if (s.splashes.length > 14) s.splashes.shift()
      if (g.t - s.lastSound > 0.25) {
        g.effect?.('spill', min(1, 0.5 + loss * 0.08))
        s.lastSound = g.t
      }
    }
  }
  function stop(missed) {
    s.phase = 'stop'
    s.stopped = g.t
    s.dragging = false
    const cm = round(-s.left * 100)
    // Pressure still applied when the wheels lock gives the drink a final kick.
    const kick = missed ? 100 : max(0, s.decel - 0.83) ** 1.65 * 12
    splash(kick, -1)
    s.velocity -= min(2.5, max(0, s.decel)) * 7.3
    const coffee = round(s.coffee)
    const precision = 1 / (1 + (abs(cm) / 219) ** 1.1)
    const value = missed ? 0 : round(1000 * precision * (0.36 + (0.64 * coffee) / 100))
    const caption = missed
      ? s.left > 0
        ? '時間切れで運転終了'
        : '通過してしまった'
      : !coffee
        ? 'カップだけ残った'
        : abs(cm) <= 5 && coffee >= 95
          ? '神業、揺れもなし'
          : abs(cm) <= 15
            ? '吸いつくように停車'
            : coffee < 60
              ? '座席がコーヒーまみれ'
              : abs(cm) <= 70
                ? 'お見事、定位置へ'
                : abs(cm) > 500
                  ? cm > 0
                    ? '停止線は後ろです'
                    : 'ちょっと手前すぎた'
                  : '惜しい、もう少し'
    s.stops.push({ time: g.t, cm, coffee, value, caption, missed })
    g.score += value
    s.speed = 0
    g.effect?.(value >= 750 ? 'clear' : 'brakes', 0.8)
  }
  function end() {
    const spilled = s.stops.reduce((v, r) => v + 100 - r.coffee, 0)
    g.finish(
      g.score >= 2750
        ? '伝説の終電運転士'
        : g.score >= 2150
          ? '今夜も定刻どおり'
          : spilled > 110
            ? '車内清掃、お願いします'
            : s.stops.every((r) => r.cm < 0)
              ? '慎重すぎる運転士'
              : s.stops.some((r) => r.missed && r.cm > 0)
                ? 'その駅、通過しました'
                : '終電、おつかれさまです',
    )
  }
  function set(x) {
    const prev = round(s.target * 10)
    s.target = clamp((x - 28) / 304, 0, 1)
    if (prev !== round(s.target * 10)) g.effect?.('tick', 0.3)
    s.touched = true
    predict()
  }
  begin()
  return {
    view: s,
    draw() {},
    tap(x) {
      if (s.phase === 'stop') {
        if (g.t - s.stopped > 0.65) s.stopped = g.t - 3
        return
      }
      s.dragging = true
      set(x)
    },
    move(x) {
      if (s.dragging) set(x)
    },
    release() {
      s.dragging = false
    },
    cancel() {
      s.dragging = false
    },
    tick(dt) {
      const elapsed = g.t - s.start
      if (s.phase === 'approach') {
        if (elapsed < 1.25) return
        const { power, grade } = s.station
        const next = s.pressure + ((s.target - s.pressure) * dt) / 0.23
        const jerk = ((next - s.pressure) / dt) * power
        s.pressure = next
        s.decel = next * power - grade + 0.055
        s.velocity += 1.2 * jerk * dt
        const velocity = clamp(s.speed - s.decel * dt, 0, 26)
        const joint = Math.floor(s.left / 10)
        s.left -= (s.speed + velocity) * 0.5 * dt
        if (joint !== Math.floor(s.left / 10) && s.speed > 2)
          g.effect?.('rail', 0.19 + s.speed * 0.016)
        s.speed = velocity
        predict()
        if (s.left <= -12 || elapsed >= 25 || velocity < 0.04) {
          stop(s.left <= -12 || velocity >= 0.04)
          return
        }
        const band =
          s.left < 0 ? 4 : s.left < 2 ? 3 : s.left < 10 ? 2 : s.left < 35 ? 1 : 0
        if (band > s.lastBand) {
          g.effect?.('signal', band === 4 ? 1 : 0.6)
          s.lastBand = band
        }
      } else if (g.t - s.stopped > 2.65) {
        if (s.stops.length === 3) end()
        else begin()
        return
      }
      const tilt = s.phase === 'stop' ? 0 : s.decel / 2.44
      s.velocity += ((tilt - s.tilt) * 124 - s.velocity * 5.6) * dt
      s.tilt += s.velocity * dt
      if (s.phase !== 'stop') {
        const overflow = abs(s.tilt) - 0.82 - (100 - s.coffee) * 0.012
        splash(max(0, overflow) * 145 * dt, Math.sign(s.tilt))
      }
    },
    highlight() {
      const { stops } = s
      const cm = min(...stops.map((r) => abs(r.cm)))
      const coffee = round(stops.reduce((a, r) => a + r.coffee, 0) / max(1, stops.length))
      return '最小誤差 ' + cm + 'cm　コーヒー残量 ' + coffee + '%'
    },
  }
}
