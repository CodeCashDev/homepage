// The camera follows the truck. Physics uses 30 px/m, +Y down and fixed
// 60 Hz substeps. Art, particles, display rate and sound never move a body.
import { World, Vec2, Box, Circle, Polygon } from '../vendor/planck.js?v=6'
import { simSin as sin, simCos as cos } from './angles.js?v=6'
const { abs, min, max, PI, round } = Math
const size = 30,
  step = 1 / 60
const at = (x, y) => Vec2(x / size, y / size)
const freight = [
  ['crate', '木箱', 83, 53, 3500, 1.24],
  ['fridge', '冷蔵庫', 48, 98, 8100, 1.4],
  ['sofa', 'ソファ', 109, 55, 7200, 0.8],
  ['tuna', '本マグロ', 132, 46, 29800, 1.2],
  ['melon', '大玉スイカ', 53, 53, 8800, 0.83, true],
  ['box', '段ボール', 60, 52, 4200, 0.48],
  ['piano', 'ピアノ', 88, 73, 16200, 1.65],
  ['tire', 'タイヤ', 59, 59, 6000, 1.05, true],
  ['tv', 'ブラウン管', 66, 51, 7100, 1.2],
].map(([art, name, w, h, value, density, ball]) => ({
  art,
  name,
  w,
  h,
  value,
  density,
  ball,
}))
export const floorY = 357
export const destination = 880
const initialTime = 44
export function haul(g) {
  const world = new World(Vec2(0, 22))
  const deck = world.createKinematicBody({ position: at(180, floorY) })
  const surface = { friction: 1, restitution: 0.01 }
  deck.createFixture(Box(134 / size, 11 / size, at(-1, 11), 0), surface)
  deck.createFixture(
    Polygon([at(64, 0), at(64, -52), at(111, -52), at(128, -17), at(130, 0)]),
    surface,
  )
  const queue = [0, ...g.shuffle([1, 2]), 3, ...g.shuffle([5, 4, 8, 6, 7])]
  const bumps = [155, 348, 534, 732].map((x, i) => ({
    x: x + g.int(55) - 27,
    h: [0.8, 1.05, 1.12, 1.3][i],
    flip: g.int(2) ? 1 : -1,
  }))
  const s = {
    cargo: [],
    lost: [],
    effects: [],
    phase: 'load',
    serial: 0,
    index: 0,
    queue: queue.map((k) => freight[k]),
    x: 140,
    rotated: false,
    aim: false,
    notice: '',
    blockUntil: 0,
    passed: false,
    distance: 0,
    travel: 0,
    speed: 0,
    bumps,
    brake: false,
    damper: 3.5,
    tilt: 0,
    lift: 0,
    route: 0,
    loadTime: initialTime,
    left: initialTime,
    start: 0,
    deck,
    delivered: [],
  }
  let effectTime = -1
  function event(type, f, x, y) {
    if (!g.watch) return
    if (type === 'thud' && g.t - effectTime < 0.14) return
    effectTime = g.t
    g.effect?.(type, f)
    s.effects.push({ type, x, y, t: g.t, f })
    if (s.effects.length > 20) s.effects.shift()
  }
  if (g.watch)
    world.on('post-solve', (contact, impulse) => {
      const n = impulse.normalImpulses[0]
      if (n < 10) return
      const p = contact.getWorldManifold(null)?.points[0]
      if (p) event('thud', min(1, n / 34), p.x * size, p.y * size)
    })
  function notice(text, seconds = 1.2) {
    s.notice = text
    s.expires = g.t + seconds
  }
  function prepare() {
    s.next = s.queue[s.index]
    if (!s.next) return
    const { w, h } = s.next
    s.w = s.rotated ? h : w
    s.h = s.rotated ? w : h
    s.x = max(12 + s.w / 2, min(348 - s.w / 2, round(s.x)))
    s.y = 68 + s.h / 2
    s.valid = true
    // Set a conservative drop height and refuse to create overlapping bodies.
    let top = s.x + s.w / 2 > 244 ? floorY - 52 : floorY
    for (const piece of s.cargo) {
      const { x, y, angle: a, def: d } = piece
      const dx = d.ball ? d.w / 2 : (abs(cos(a)) * d.w + abs(sin(a)) * d.h) / 2
      const dy = d.ball ? d.h / 2 : (abs(sin(a)) * d.w + abs(cos(a)) * d.h) / 2
      if (abs(x - s.x) < s.w / 2 + dx + 1) top = min(top, y - dy)
    }
    s.drop = top
    if (top < s.y + s.h / 2 + 3) s.valid = false
  }
  function updateValue() {
    g.score = s.cargo.reduce((sum, c) => sum + c.def.value, 0)
  }
  function launch() {
    s.aim = false
    if (s.phase !== 'load') return
    s.departure = g.t
    s.phase = 'start'
    s.start = g.t
    s.notice = ''
    g.effect?.('ignition', 0.7)
  }
  function next() {
    s.index++
    s.rotated = false
    s.blockUntil = g.t + 0.64
    prepare()
    if (!s.next) launch()
  }
  function drop() {
    if (!s.aim || s.phase !== 'load') return
    s.aim = false
    prepare()
    if (g.t < s.blockUntil) return
    if (!s.valid) {
      notice('ここには置けません')
      return
    }
    const def = s.next,
      angle = s.rotated ? -PI / 2 : 0
    const body = world.createDynamicBody({
      position: at(s.x, s.y),
      angle,
      angularDamping: 0.85,
      linearDamping: 0.08,
      bullet: true,
    })
    const shape = def.ball
      ? Circle(def.w / 2 / size)
      : def.art === 'tuna'
        ? Polygon([
            at(-60, -10),
            at(-13, -19),
            at(34, -17),
            at(64, 0),
            at(36, 16),
            at(-9, 18),
            at(-60, 9),
          ])
        : Box(def.w / 2 / size, def.h / 2 / size)
    body.createFixture(shape, {
      density: def.density,
      friction: def.ball ? 0.66 : 0.81,
      restitution: def.ball ? 0.19 : 0.018,
    })
    s.cargo.push({ def, body, x: s.x, y: s.y, angle })
    s.serial++
    s.notice = ''
    g.effect?.('drop', 0.52)
    updateValue()
    next()
  }
  function stepRoute() {
    if (s.phase === 'start' && g.t - s.start > 1.45) {
      s.phase = 'drive'
      s.start = g.t
    }
    const driving = s.phase === 'drive'
    const braking = driving && s.brake && s.damper > 0
    if (braking) s.damper = max(0, s.damper - step)
    s.damping = braking
    const previous = s.speed
    const target = driving ? (braking ? 46 : 95) : 0
    s.speed += max(-125 * step, min(117 * step, target - s.speed))
    const previousMark = Math.floor(s.distance / 14)
    s.distance += s.speed * step
    if (previousMark !== Math.floor(s.distance / 14))
      g.effect?.('motor', 0.22 + s.speed * 0.005)
    s.route = min(1, s.distance / destination)
    s.travel += s.speed * step * 2.85
    let lift = 0,
      tilt = 0
    for (const b of bumps) {
      const u = (s.distance - b.x) / 25
      if (abs(u) > 1) continue
      const bump = 0.5 + 0.5 * cos(PI * u)
      lift -= bump * b.h * 13
      tilt += sin(PI * u) * bump * b.h * 0.115 * b.flip
      if (u >= -0.42 && !b.hit) {
        b.hit = true
        b.soft = s.speed < 65
        event(b.soft ? 'soft' : 'bump', b.soft ? 0.42 : 1, 185, floorY)
      }
    }
    // A continuous hill profile keeps the kinematic transform independent
    // of button state. Slowing before the crest reduces vertical acceleration.
    const point = deck.getPosition()
    deck.setLinearVelocity(Vec2(0, ((floorY + lift) / size - point.y) / step))
    deck.setAngularVelocity((tilt - deck.getAngle()) / step)
    const inertial = (s.speed - previous) / step
    world.setGravity(Vec2(-inertial * 0.031, 22))
    for (const c of s.cargo) c.body.setAwake(true)
    if (driving && s.distance >= destination) {
      s.phase = 'arrive'
      s.start = g.t
      s.brake = false
      g.effect?.('clear', 0.8)
    }
  }
  function finish() {
    // Count only cargo still on the truck once it has braked and settled.
    for (const c of [...s.cargo]) if (c.y > floorY + 12 || c.x < 25 || c.x > 329) lose(c)
    s.delivered = s.cargo.map((c) => c.def.art)
    updateValue()
    const all = s.delivered.length === 9
    g.finish(
      !s.delivered.length
        ? 'トラックだけ到着'
        : all
          ? '奇跡の全品配達'
          : s.lost.includes('本マグロ')
            ? 'マグロは海へ帰った'
            : s.delivered.includes('tuna')
              ? '本マグロ、無事納品'
              : !s.lost.length
                ? '無傷でお届け'
                : 'なんとか引越し完了',
    )
  }
  function lose(c) {
    if (s.phase === 'drive') {
      if (!s.fall || s.fall.value < c.def.value)
        s.fall = { time: g.t, value: c.def.value }
    }
    s.lost.push(c.def.name)
    event('loss', 1, max(28, min(332, c.x)), 375)
    notice(c.def.name + 'が落下！', 1.42)
    s.cargo.splice(s.cargo.indexOf(c), 1)
    world.destroyBody(c.body)
    updateValue()
  }
  prepare()
  let tick = 0
  return {
    view: s,
    draw() {},
    tick() {
      if (++tick % 2) return
      if (s.expires < g.t) s.notice = ''
      if (s.phase === 'load') {
        s.left = max(0, initialTime - g.t)
        if (s.left <= 0) launch()
      }
      if (s.phase !== 'load') stepRoute()
      world.step(step, 10, 5)
      s.lift = deck.getPosition().y * size - floorY
      s.tilt = deck.getAngle()
      for (const c of [...s.cargo]) {
        const p = c.body.getPosition()
        c.x = p.x * size
        c.y = p.y * size
        c.angle = c.body.getAngle()
        if (c.y > floorY + 63 || c.x < -60 || c.x > 420) lose(c)
      }
      if (s.phase === 'load') prepare()
      if (
        (s.phase === 'arrive' && g.t - s.start > 1.75) ||
        (s.phase === 'drive' && !s.cargo.length && g.t - s.start > 1.1)
      )
        finish()
    },
    tap(x, y) {
      if (s.phase === 'drive' || s.phase === 'start') {
        s.brake = true
        return
      }
      if (s.phase !== 'load') return
      if (y >= 464) {
        if (x < 116) {
          if (!s.next.ball) s.rotated = !s.rotated
          g.effect?.('tick', 0.7)
          prepare()
        } else if (x < 224) {
          if (!s.passed) {
            s.passed = true
            notice(s.next.name + ' をパス', 0.75)
            next()
          }
        } else if (s.cargo.length) launch()
        else notice('先に荷物を積もう')
      } else {
        // A drag may begin while the previous object is still falling.
        // Keep tracking its aim and gate only the next release.
        s.aim = true
        s.x = x
        prepare()
      }
    },
    move(x) {
      if (s.aim) {
        s.x = x
        prepare()
      }
    },
    release() {
      s.brake = false
      drop()
    },
    cancel() {
      s.aim = false
      s.brake = false
    },
    highlight() {
      if (!s.serial) return '積荷なしで出発'
      return (
        s.delivered.length +
        '個お届け　' +
        (s.lost.length
          ? '落下 ' +
            (s.lost.includes('本マグロ') ? '本マグロ' : s.lost[0]) +
            (s.lost.length > 1 ? 'ほか' + (s.lost.length - 1) + '個' : '')
          : s.delivered.includes('tuna')
            ? '本マグロも無傷！'
            : '落下ゼロ！')
      )
    },
  }
}
