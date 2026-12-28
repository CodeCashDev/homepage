// A drawn line is a short-lived chain of capsules. Stones move less than
// four pixels per tick, even on the fastest approach.
const { min, max, round, abs, sqrt } = Math
const length = (x, y) => sqrt(x * x + y * y)
export const pedestalY = 418
const centerY = pedestalY - 46
const life = 1.05
const maxInk = 224
const clamp = (x, a, b) => max(a, min(b, x))
function contact(b, lines) {
  for (const stroke of lines) {
    const points = stroke.points
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1],
        q = points[i]
      const dx = q.x - p.x,
        dy = q.y - p.y
      const u = clamp(
        ((b.x - p.x) * dx + (b.y - p.y) * dy) / (dx * dx + dy * dy || 1),
        0,
        1,
      )
      const x = b.x - (p.x + dx * u),
        y = b.y - (p.y + dy * u)
      const l = length(x, y)
      if (l < b.r + 6) return l > 0 ? [x / l, y / l] : [0, -1]
    }
  }
}
export function guard(g) {
  const s = {
    phase: 'ready',
    x: 180,
    shattered: false,
    flash: -1,
    hits: 0,
    events: [],
    stones: [],
    lines: [],
    spawn: 1.38,
    sent: 0,
    streak: 0,
    bestStreak: 0,
    charge: 0,
    bursts: 0,
    shield: -1,
    rebounds: 0,
    firstHit: null,
    history: [],
    draw: null,
    short: false,
  }
  const sources = [
    [180, 128],
    [54, 82],
    [310, 82],
    [96, 80],
    [268, 82],
    [23, 212],
    [338, 216],
    [22, 310],
    [338, 310],
  ]
  let bag = []
  function spawn() {
    const i = s.sent++
    if (i >= 3 && !bag.length)
      bag = g.shuffle(i < 7 ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7, 8])
    const source = i < 3 ? i : bag.shift()
    const [x, initialY] = sources[source]
    // Keep the opening waves intact. Two of the eight lanes now approach
    // below a horizontal stroke. Telegraph them before the stone moves.
    const side = g.rules !== 7 && g.score >= 15 && source >= 7
    const y = side ? 382 : initialY
    const dx = s.x + (i ? g.int(31) - 15 : 0) - x,
      dy = centerY - y
    const r = i === 0 ? 20 : 15 + g.int(6)
    const seconds = i === 0 ? 1.43 : max(0.63, 1.68 - i * 0.031) - (y > 200 ? 0.11 : 0)
    s.stones.push({
      id: i,
      px: x,
      side,
      launch: side ? g.t + 0.34 : g.t,
      x,
      y,
      vx: dx / seconds,
      vy: dy / seconds,
      r,
      angle: i,
      away: false,
    })
  }
  spawn()
  function feedback(kind, b, scale = 1) {
    s.events.push({ kind, x: b.x, y: b.y, t: g.t, scale })
    g.effect?.(kind, 0.69)
  }
  function reflect(b, normal, kind) {
    const [nx, ny] = normal
    const speed = length(b.vx, b.vy)
    const d = b.vx * nx + b.vy * ny
    b.vx = clamp(((b.vx - 2 * nx * d) * 380) / speed, -330, 330)
    b.vy = -max(175, abs(((b.vy - 2 * ny * d) * 390) / speed))
    b.away = true
    b.hit = g.t
    feedback('stone', b)
    g.score++
    s.streak++
    s.bestStreak = max(s.bestStreak, s.streak)
    s.firstHit ??= g.t
    if (kind === 'chain') s.rebounds++
    s.history.push({ time: g.t, kind, x: round(b.x), y: round(b.y), combo: s.streak })
    if (kind !== 'auto' && s.shield <= g.t && ++s.charge >= 5) {
      s.charge = 0
      s.bursts++
      s.shield = g.t + 1.75
      g.effect?.('clear', 0.72)
    }
  }
  function miss(b) {
    s.hits++
    s.streak = s.charge = 0
    s.flash = g.t
    s.shattered = s.hits === 3
    feedback(s.shattered ? 'break' : 'crack', b, 1.3)
    if (s.shattered) s.phase = 'lost'
    b.gone = true
  }
  function tick(dt) {
    if (s.phase === 'ready') return
    s.events = s.events.filter((e) => g.t - e.t < 0.85)
    s.lines = s.lines.filter((l) => l.until > g.t)
    if (s.draw?.until <= g.t) s.draw = null
    if (s.shattered) {
      if (g.t - s.flash > 0.81) g.finish('国宝が割れた！')
      return
    }
    if (g.t >= s.spawn) {
      spawn()
      s.spawn = g.t + max(0.34, 1.22 - 0.039 * s.sent) + (g.int(7) - 3) / 60
    }
    for (const b of s.stones) {
      if (g.t < b.launch) continue
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.angle += dt * (b.away ? 10 : 2)
      if (b.away) {
        b.vy += dt * 316
        if (g.t - b.hit > 0.98 || b.x < -25 || b.x > 385 || b.y < -25) b.gone = true
        continue
      }
      const dx = b.x - s.x,
        dy = b.y - centerY
      const dist = length(dx, dy) || 1
      const normal = contact(b, s.lines)
      if (normal) reflect(b, normal, 'line')
      else if (s.shield > g.t && dist < 89 + b.r)
        reflect(b, [dx / dist, dy / dist], 'auto')
      else if (
        s.stones.some(
          (p) =>
            p.away &&
            !p.gone &&
            g.t - p.hit < 0.65 &&
            length(p.x - b.x, p.y - b.y) < p.r + b.r,
        )
      )
        reflect(b, [0, -1], 'chain')
      else if (dist < 37 + b.r) {
        miss(b)
        if (s.shattered) break
      }
    }
    s.stones = s.stones.filter((b) => !b.gone)
    if (g.t >= 180) g.finish('3分間、国宝を守り抜いた！')
  }
  function add(x, y) {
    const l = s.draw
    if (!l || l.ink >= maxInk) return
    const p = l.points.at(-1)
    const dx = x - p.x,
      dy = y - p.y
    const distance = length(dx, dy)
    if (distance < 2) return
    const n = min(distance, maxInk - l.ink)
    l.ink += n
    l.points.push({ x: p.x + (dx * n) / distance, y: p.y + (dy * n) / distance })
    if (!l.active && l.ink >= 12) {
      l.active = true
      if (s.phase === 'ready') s.spawn = g.t + 1.19
      s.phase = 'play'
      s.short = false
      l.until = g.t + life
      s.lines.push(l)
      if (s.lines.length > 2) s.lines.shift()
      g.effect?.('brush', 0.65)
    }
  }
  function lift() {
    if (s.phase === 'ready') s.short = true
    s.draw = null
  }
  return {
    view: s,
    tick,
    waiting: () => s.phase === 'ready' && !s.draw && (!s.short || g.t - s.press > 0.1),
    tap(x, y) {
      if (s.shattered) return
      s.press = g.t
      s.draw = { points: [{ x, y }], ink: 0, until: g.t + life, active: false }
    },
    move: add,
    release: lift,
    cancel: lift,
    highlight() {
      return (
        '国宝を ' +
        (s.shattered ? s.flash : g.t).toFixed(1) +
        '秒守った！' +
        (s.bestStreak >= 5 ? '　最大' + s.bestStreak + '連続' : '')
      )
    },
  }
}
