// A stroke is a chain of round-ended capsules. Integrating in screen units at
// 120 Hz keeps the fastest stone's step well below the thinnest contact radius.
const { min, max, round, abs, hypot } = Math
export const pedestalY = 418
export const acceleration = 332
const centerY = pedestalY - 43
const rooms = ['最初の一石', '左右挟撃', '降りそそぐ石', '横なぐり', '最後の試練']
const count = rooms.length
const planTime = 14
const clamp = (x, a, b) => max(a, min(b, x))
export function guard(g) {
  const s = {
    room: 0,
    cleared: 0,
    hits: 0,
    bells: 0,
    defended: 0,
    history: [],
    events: [],
    flash: 0,
    shattered: false,
  }
  function plan() {
    const n = s.room
    const flip = g.int(2) ? 1 : -1
    const x = n === 0 ? 180 : 180 + flip * (15 + g.int(30))
    Object.assign(s, {
      phase: 'plan',
      start: g.t,
      title: rooms[n],
      x,
      length: [194, 228, 181, 267, 255][n],
      ink: 0,
      stroke: [],
      stones: [],
      drawing: false,
      notice: '',
      strikes: 0,
      bell: { x: flip > 0 ? 42 : 318, y: 160 + g.int(74), hit: false },
      events: [],
      left: planTime,
      waveHits: 0,
      saved: 0,
      bonus: 0,
    })
    function stone(px, y, tx, seconds, wait = 0, r = 13) {
      // Build a trajectory through the vessel and show that very parabola.
      const vx = (tx - px) / seconds
      const vy = (centerY - y - 0.5 * acceleration * seconds * seconds) / seconds
      s.stones.push({
        x: px,
        y,
        vx,
        vy,
        wait,
        r,
        seconds,
        px,
        py: y,
        initialX: vx,
        initialY: vy,
        active: false,
        gone: false,
        contacts: 0,
        deflected: false,
        spin: (g.int(7) - 3) * 0.73,
        angle: g.int(8),
        last: -1,
      })
    }
    const jitter = () => g.int(19) - 9
    if (n === 0) stone(x + jitter(), 94, x, 1.13, 0, 19)
    if (n === 1) {
      stone(23, 144 + jitter(), x - 18, 0.92, 0, 16)
      stone(337, 186 + jitter(), x + 15, 0.85, 0.36, 16)
    }
    if (n === 2) {
      stone(x - 93 + jitter(), 102, x - 26, 1.15, 0, 13)
      stone(x + 84 + jitter(), 102, x + 23, 1.04, 0.3, 14)
      stone(x + jitter(), 85, x, 0.96, 0.77, 18)
    }
    if (n === 3) {
      stone(18, 310 + jitter(), x - 8, 0.63, 0, 14)
      stone(x + jitter(), 80, x + 6, 1, 0.1, 17)
      stone(342, 290 + jitter(), x + 7, 0.68, 0.84, 14)
    }
    if (n === 4) {
      stone(24, 240 + jitter(), x - 26, 0.82, 0, 16)
      stone(330, 120 + jitter(), x + 22, 1, 0.16, 14)
      stone(x - 83, 112, x - 12, 1.05, 0.51, 12)
      stone(340, 300 + jitter(), x + 15, 0.68, 1.1, 14)
      stone(x + 12, 92, x, 0.94, 1.21, 22)
    }
    const choices = [149, 177, 209, 238, 263]
    // A bell must be reachable and distinct from the stones and their previews.
    const positions = choices.flatMap((y) =>
      [s.bell.x, 360 - s.bell.x].map((x) => ({ x, y })),
    )
    const clear = positions.filter(({ x, y }) =>
      s.stones.every((b) => Math.hypot(x - b.x, y - b.y) > b.r + 46),
    )
    if (clear.length) Object.assign(s.bell, clear[g.int(clear.length)])
  }
  function fx(kind, x, y, scale = 1) {
    if (!g.watch) return
    g.effect?.(kind, scale)
    s.events.push({ kind, x, y, scale, t: g.t })
    if (s.events.length > 30) s.events.shift()
  }
  function submit() {
    if (s.phase !== 'plan') return
    s.attackTime = g.t
    s.phase = 'defend'
    s.start = g.t
    s.drawing = false
    s.notice = ''
    s.left = 0
    fx('ink', s.x, centerY, 0.6)
  }
  function add(x, y) {
    if (!s.drawing) return
    x = clamp(x, 4, 356)
    y = clamp(y, 68, 432)
    const from = s.stroke.at(-1)
    if (!from) {
      s.stroke.push({ x, y })
      return
    }
    const d = hypot(x - from.x, y - from.y)
    if (d < 4) return
    const length = min(s.length - s.ink, d)
    if (length <= 0) return
    // Stop at the display case, even when a quick swipe skipped over it.
    const steps = Math.ceil(length / 2)
    for (let i = 1; i <= steps; i++) {
      const f = ((i / steps) * length) / d
      if (
        hypot(from.x + f * (x - from.x) - s.x, from.y + f * (y - from.y) - centerY) < 54
      ) {
        s.notice = '壺の外側に線を引いてください'
        s.drawing = false
        return
      }
    }
    s.stroke.push({
      x: from.x + ((x - from.x) * length) / d,
      y: from.y + ((y - from.y) * length) / d,
    })
    s.ink += length
    if (s.length - s.ink < 0.01) s.drawing = false
  }
  function separate(b) {
    let best = Infinity,
      dx = 0,
      dy = 0
    for (let i = 1; i < s.stroke.length; i++) {
      const a = s.stroke[i - 1],
        end = s.stroke[i],
        vx = end.x - a.x,
        vy = end.y - a.y
      const t = clamp(((b.x - a.x) * vx + (b.y - a.y) * vy) / (vx * vx + vy * vy), 0, 1)
      const u = b.x - (a.x + vx * t),
        v = b.y - (a.y + vy * t)
      const d = u * u + v * v
      if (d < best) {
        best = d
        dx = u
        dy = v
      }
    }
    const limit = b.r + 3.7
    if (best >= limit * limit) return
    const d = Math.sqrt(best)
    const nx = d > 0.001 ? dx / d : 0,
      ny = d > 0.001 ? dy / d : -1
    b.x += nx * (limit - d)
    b.y += ny * (limit - d)
    const impact = b.vx * nx + b.vy * ny
    if (impact >= 0) return
    b.vx -= nx * impact * 1.67
    b.vy -= ny * impact * 1.67
    b.spin += nx * impact * 0.014
    if (g.t - b.last > 0.16 && impact < -30) {
      fx('stone', b.x - nx * b.r, b.y - ny * b.r, min(1, -impact / 260))
      b.last = g.t
      b.contacts++
      // A stone bouncing vertically in the same spot cannot reach a bell.
      // Clear a trapped stone on the second impact instead of waiting out the clock.
      if (b.contacts >= 2 && abs(b.vx) < 14 && abs(nx) < 0.04) b.gone = true
    }
    if (!b.deflected) s.strikes++
    b.deflected = true
  }
  function simulate(b, dt, t) {
    if (b.gone || b.wait > t) return
    b.active = true
    b.vy += acceleration * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
    b.angle += b.spin * dt
    separate(b)
    if (b.gone) return
    const bell = s.bell
    if (b.deflected && !bell.hit && hypot(b.x - bell.x, b.y - bell.y) < 17 + b.r) {
      bell.hit = true
      s.bells++
      b.gone = true
      s.bonus += 500
      fx('bell', bell.x, bell.y, 1)
      return
    }
    if (
      hypot(b.x - s.x, b.y - centerY) < b.r + 40 ||
      hypot(b.x - s.x, b.y - (pedestalY - 73)) < b.r + 16
    ) {
      b.gone = true
      s.hits++
      s.waveHits++
      s.flash = g.t
      s.shattered = s.hits === 3
      fx(s.shattered ? 'break' : 'crack', b.x, b.y, 1)
      return
    }
    if (b.y > pedestalY + 4 || b.x < -b.r || b.x > 360 + b.r) b.gone = true
  }
  function endWave() {
    s.phase = 'appraise'
    s.start = g.t
    const blocked = s.stones.length - s.waveHits
    if (s.shattered) {
      s.saved = s.bonus
      g.score += s.saved
    } else {
      s.defended += blocked
      if (!s.waveHits) s.cleared++
      const unused = round((s.length - s.ink) * 1.6)
      s.saved = blocked * 180 + s.bonus + (s.waveHits ? 0 : 800 + unused)
      g.score += s.saved
    }
    s.history.push({
      time: g.t,
      title: s.title,
      saved: s.saved,
      hit: s.waveHits,
      bonus: s.bonus,
      ink: round(s.ink),
    })
    if (!s.waveHits) g.effect?.('clear', 0.6)
  }
  function finish() {
    g.finish(
      s.shattered
        ? '国宝、粉々です'
        : s.hits === 2
          ? '金継ぎでなんとか…'
          : s.hits
            ? 'ヒビ一つで守り抜いた'
            : s.bells >= 2
              ? '黄金の守護神'
              : '国宝、無傷で生還',
    )
  }
  plan()
  return {
    view: s,
    draw() {},
    tick(dt) {
      const t = g.t - s.start
      if (s.phase === 'plan') {
        s.left = max(0, planTime - t)
        if (s.left === 0) submit()
      } else if (s.phase === 'defend') {
        for (const b of s.stones) {
          simulate(b, dt, t)
          if (s.shattered) break
        }
        if (s.shattered || t > 4.1 || s.stones.every((b) => b.gone)) endWave()
      } else if (t > (s.shattered ? 2 : 1.56)) {
        if (s.shattered || s.room + 1 >= count) finish()
        else {
          s.room++
          plan()
        }
      }
    },
    tap(x, y) {
      if (s.phase === 'appraise') {
        if (g.t - s.start > 0.56) s.start = g.t - 3
        return
      }
      if (s.phase !== 'plan') return
      if (y >= 461) {
        if (x < 146) {
          s.stroke = []
          s.ink = 0
          s.notice = ''
        } else if (s.ink < 6) s.notice = '指で線を引いてください'
        else submit()
        return
      }
      if (y < 60 || y > 437) return
      if (hypot(x - s.x, y - centerY) < 54) {
        s.notice = '壺の外側から描き始めよう'
        return
      }
      s.previous = [s.stroke, s.ink]
      s.stroke = []
      s.ink = 0
      s.notice = ''
      s.drawing = true
      add(x, y)
      g.effect?.('brush', 0.4)
    },
    move: add,
    release() {
      if (s.phase === 'plan' && s.previous && s.ink < 6) [s.stroke, s.ink] = s.previous
      s.drawing = false
      s.previous = null
    },
    cancel() {
      if (s.phase === 'plan' && s.previous) [s.stroke, s.ink] = s.previous
      s.drawing = false
      s.previous = null
    },
    highlight() {
      return (
        (s.shattered ? '国宝粉砕' : s.hits ? 'ヒビ ' + s.hits + '本' : '無傷') +
        '　防いだ石 ' +
        s.defended +
        '個　鈴 ' +
        s.bells +
        '回'
      )
    },
  }
}
