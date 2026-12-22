// A fixed-step circle solver. All animation, sound and particles live outside the simulation.
export const radii = [15, 20, 26, 33, 41, 51, 63, 72]
export const LEFT = 22,
  RIGHT = 338,
  FLOOR = 436,
  LINE = 143,
  HANDS = 100,
  FUSE = 9
const { max, min, abs, sqrt, round } = Math
const fit = (x, r) => max(LEFT + r, min(RIGHT - r, x))
const mass = (r) => r * r
export const launchPoints = (k, count, goal) =>
  count * (20 + 20 * 2 ** k) * (k === goal ? 3 : 1)
export function yoidama(g) {
  const balls = [],
    queue = [],
    events = []
  let bag = [],
    frame = 0,
    ready = 0,
    swapped = false,
    drag = false,
    aim = 180
  let fire = false,
    charge = 0,
    chain = 0,
    bestChain = 0,
    launched = 0,
    top = 0,
    turn = 0,
    overflow = 0
  let goal = 3,
    orders = 0
  let resting = true,
    stable = 0,
    lastMerge = -300,
    stop = 0,
    message = '',
    cool = 0,
    finishAt = 0
  const emit = (kind, x, y, level = 0, points = 0, count = 0) => {
    if (g.watch) events.push({ kind, x, y, level, points, count, t: g.t })
  }
  function orb(k, x, y, vy = 0, vx = 0) {
    const r = radii[k]
    return {
      k,
      r,
      x: fit(x, r),
      y: min(y, FLOOR - r),
      vx,
      vy,
      angle: 0,
      created: g.t,
      unlock: 0,
    }
  }
  function refill() {
    if (!bag.length)
      bag = g.shuffle(
        turn >= 65
          ? [0, 0, 1, 1, 2, 2, 2, 3, 3, 3]
          : turn >= 30
            ? [0, 0, 0, 1, 1, 1, 2, 2, 2, 3]
            : [0, 0, 0, 1, 1, 1, 2, 2],
      )
    queue.push(bag.pop())
  }
  // The first small gold marble on the left introduces chain reactions.
  for (const [k, x] of [
    [3, 55],
    [0, 102],
    [1, 137],
    [2, 183],
    [0, 224],
    [2, 267],
    [1, 315],
  ]) {
    const b = orb(k, x, FLOOR)
    b.created = -1
    balls.push(b)
  }
  queue.push(0)
  refill()
  if (!queue[1]) {
    const i = bag.findIndex((k) => k !== 0)
    queue[1] = bag[i]
    bag[i] = 0
  }
  refill()
  const wake = () => {
    stable = 0
    resting = false
  }
  const shot = () => {
    const k = queue[0]
    return { k, x: fit(aim, radii[k]), y: 94, r: radii[k] }
  }
  function drop() {
    if (frame < ready || turn >= HANDS || stop || fire) return
    const { k, x, y } = shot()
    const b = orb(k, x, y, 48)
    balls.push(b)
    turn++
    ready = frame + 58
    swapped = false
    queue.shift()
    refill()
    wake()
    emit('drop', x, y, k)
  }
  function launch(ball) {
    const group = balls.filter((b) => b.k === ball.k)
    const hit = ball.k === goal
    const pts = launchPoints(ball.k, group.length, goal)
    if (hit) {
      goal = goal === 3 ? 4 : goal === 4 ? 5 : 3
      orders++
    }
    g.score += pts
    launched += group.length
    charge = 0
    fire = false
    chain = 0
    lastMerge = -300
    for (const b of group) {
      balls.splice(balls.indexOf(b), 1)
      emit('rocket', b.x, b.y, b.k)
    }
    emit(hit ? 'order' : 'launch', ball.x, ball.y, ball.k, pts, group.length)
    ready = frame + 38
    wake()
  }
  function tap(x, y) {
    if (stop) return
    if (y >= 461) {
      if (x < 157) {
        if (turn < HANDS && !swapped && !fire && queue[0] === queue[1]) {
          emit('tip', x, y, 3)
          return
        }
        if (turn < HANDS && !swapped && !fire) {
          ;[queue[0], queue[1]] = [queue[1], queue[0]]
          swapped = true
          emit('swap', x, y, queue[0])
        } else emit('tip', x, y, fire ? 1 : 2)
      } else if (charge >= FUSE) {
        fire = !fire
        emit('arm', x, y)
      } else emit('tip', x, y, 0, 0, FUSE - charge)
      return
    }
    if (fire) {
      if (!g.legacy && y >= 65 && y < 126 && x >= 12 && x < 348) {
        const selected = balls.find((b) => b.k === Math.floor((x - 12) / 48))
        if (selected) launch(selected)
        return
      }
      let selected,
        short = Infinity
      for (const b of balls) {
        const d = ((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r + 6) ** 2
        if (d <= 1 && d < short) {
          selected = b
          short = d
        }
      }
      if (selected) launch(selected)
      return
    }
    if (frame >= ready && turn < HANDS) {
      aim = x
      drag = true
    }
  }
  function move(x) {
    if (drag) aim = x
  }
  function release() {
    if (drag) drop()
    drag = false
  }
  function merge(a, b) {
    const k = a.k + 1,
      x = (a.x + b.x) / 2,
      y = (a.y + b.y) / 2
    a.gone = b.gone = true
    chain = frame - lastMerge < 116 ? chain + 1 : 1
    lastMerge = frame
    bestChain = max(bestChain, chain)
    const points = 10 * 2 ** (k - 1) * min(chain, 5)
    g.score += points
    top = max(top, k)
    charge = min(FUSE, charge + (chain >= 3 ? 2 : 1))
    if (k < radii.length - 1) {
      const child = orb(
        k,
        x,
        y,
        min(0, (a.vy + b.vy) * 0.35) - 46,
        (a.vx + b.vx) * 0.38,
      )
      child.unlock = frame + 17
      balls.push(child)
    } else {
      launched++
      g.score += 5000
      emit('rocket', x, y, k)
      for (const ball of balls)
        if (!ball.gone) {
          const dx = ball.x - x,
            dy = ball.y - y,
            d = max(1, sqrt(dx * dx + dy * dy))
          ball.vx += dx * min(1, 90 / d)
          ball.vy -= 80
        }
    }
    emit('merge', x, y, k, points + (k === 7 ? 5000 : 0), chain)
    wake()
  }
  function edge(b) {
    const { x, y, r } = b
    if (x < LEFT + r || x > RIGHT - r) {
      b.x = fit(x, r)
      b.vx *= b.vx * (x - 180) > 0 ? -0.26 : 1
    }
    if (y + r > FLOOR) {
      b.y = FLOOR - r
      if (b.vy > 0) b.vy = b.vy > 48 ? -b.vy * 0.23 : 0
      b.vx *= 0.986
    }
  }
  function solve() {
    let impact = 0
    for (const b of balls) {
      b.vy = min(640, b.vy + 16)
      b.vx *= 0.996
      b.x += b.vx / 60
      b.y += b.vy / 60
      b.angle += (b.vx / (60 * b.r)) * 0.72
      if (b.y + b.r >= FLOOR) impact = max(impact, b.vy)
      edge(b)
    }
    // Separate penetrations by inverse mass and resolve only closing velocities.
    for (let pass = 0; pass < 6; pass++) {
      const n = balls.length
      for (let i = 0; i < n; i++) {
        const a = balls[i]
        if (a.gone) continue
        for (let j = i + 1; j < n; j++) {
          const b = balls[j]
          if (b.gone) continue
          const span = a.r + b.r,
            dx = b.x - a.x,
            dy = b.y - a.y
          if (abs(dx) > span + 0.1 || abs(dy) > span + 0.1) continue
          const sq = dx * dx + dy * dy
          if (sq > (span + 0.1) ** 2) continue
          if (a.k === b.k && frame >= a.unlock && frame >= b.unlock) {
            merge(a, b)
            break
          }
          const d = sqrt(sq),
            nx = d ? dx / d : 1,
            ny = d ? dy / d : 0
          const w = mass(b.r) / (mass(a.r) + mass(b.r)),
            z = 1 - w
          const offset = max(0, span - d)
          a.x -= nx * offset * w
          a.y -= ny * offset * w
          b.x += nx * offset * z
          b.y += ny * offset * z
          const vx = b.vx - a.vx,
            vy = b.vy - a.vy,
            closing = vx * nx + vy * ny
          if (closing < 0) {
            impact = max(impact, -closing)
            const impulse = closing * (closing < -55 ? 1.22 : 1)
            const shear = (vy * nx - vx * ny) * 0.035
            const jx = nx * impulse - ny * shear,
              jy = ny * impulse + nx * shear
            a.vx += jx * w
            a.vy += jy * w
            b.vx -= jx * z
            b.vy -= jy * z
          }
        }
      }
      for (const b of balls) edge(b)
    }
    let speed = 0
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]
      if (b.gone) {
        balls.splice(i, 1)
        continue
      }
      speed = max(speed, abs(b.vx), abs(b.vy))
    }
    if (impact > 105 && frame > cool) {
      emit('clink', 0, 0, 0, round(impact))
      cool = frame + 9
    }
    stable = speed < 13 ? stable + 1 : 0
    if (stable > 36) {
      resting = true
      for (const b of balls) {
        b.vx = b.vy = 0
      }
    }
  }
  function bank() {
    if (turn > 0 && !stop) {
      message = '今夜の打ち上げ'
      stop = frame + 306
      drag = fire = false
      emit('finale', 180, 90)
    }
  }
  function tick() {
    frame++
    if (stop) {
      if (frame >= stop) g.finish(message)
      return
    }
    if (frame % 2 === 0 && !resting) solve()
    const high = balls.some((b) => b.y - b.r < LINE && g.t - b.created > 0.85)
    overflow = high ? overflow + 1 : max(0, overflow - 5)
    if (turn >= HANDS && !finishAt) finishAt = frame + 300
    if (
      overflow >= 300 ||
      (finishAt && frame >= finishAt && frame - lastMerge > 140) ||
      frame >= 120 * 895
    ) {
      const full = overflow >= 300
      message = full
        ? '玉があふれました'
        : turn === HANDS
          ? '百玉達成！'
          : '今夜の花火は終了'
      stop = frame + (full ? 136 : 306)
      fire = drag = false
      emit(full ? 'over' : 'finale', 180, 90)
    }
  }
  return {
    bank,
    tap,
    move,
    release,
    tick,
    draw() {},
    cancel() {
      drag = false
    },
    events,
    balls,
    queue,
    shot,
    get view() {
      return {
        goal,
        orders,
        aim,
        fire,
        drag,
        swapped,
        charge,
        chain,
        bestChain,
        launched,
        top,
        turn,
        overflow,
        ready: frame >= ready,
        stop,
        resting,
      }
    },
  }
}
