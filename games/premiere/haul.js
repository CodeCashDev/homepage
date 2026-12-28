// Truck-relative coordinates in pixels. Physics runs independently of the
// camera and audio. A perfect streak locks the real bodies at their poses.
import { World, Vec2, Box, Circle, Polygon } from '../vendor/planck.js?v=7'
import { simSin as sin, simCos as cos } from './angles.js?v=7'
const { abs, min, max, round } = Math
const size = 30
const at = (x, y) => Vec2(x / size, y / size)
export const floorY = 357
const freight = [
  ['crate', '木箱', 108, 52, 1.2],
  ['fridge', '冷蔵庫', 54, 94, 1.15],
  ['sofa', 'ソファ', 110, 51, 0.76],
  ['tuna', '本マグロ', 124, 44, 1.05],
  ['melon', '大玉スイカ', 56, 56, 0.85, true],
  ['box', '段ボール', 78, 50, 0.62],
  ['piano', 'ピアノ', 88, 68, 1.32],
  ['tire', 'タイヤ', 59, 59, 0.84, true],
  ['tv', 'ブラウン管', 72, 51, 1.04],
].map(([art, name, w, h, density, ball]) => ({ art, name, w, h, density, ball }))
function shape(d, aligned) {
  // A precisely dropped round load is packed into a shallow pallet.
  if (aligned && d.ball) return Box((d.w - 6) / (2 * size), d.h / (2 * size))
  if (d.ball) return Circle(d.w / (2 * size))
  if (d.art === 'tuna')
    return Polygon([
      at(-58, -12),
      at(-27, -19),
      at(27, -19),
      at(60, 0),
      at(27, 19),
      at(-27, 19),
      at(-58, 10),
    ])
  return Box(d.w / (2 * size), d.h / (2 * size))
}
export function haul(g) {
  const world = new World(Vec2(0, 54))
  const deck = world.createBody({ position: at(180, floorY) })
  const surface = { friction: 1, restitution: 0.01 }
  deck.createFixture(Box(134 / size, 11 / size, at(-1, 11), 0), surface)
  deck.createFixture(
    Polygon([at(64, 0), at(64, -52), at(111, -52), at(128, -17), at(130, 0)]),
    surface,
  )
  const queue = [2, ...g.shuffle([5, 8]), 6, 3, 1, g.int(2) ? 7 : 4]
  const s = {
    cargo: [],
    effects: [],
    history: [],
    phase: 'ready',
    travel: 0,
    route: 0,
    zoom: 1,
    camera: 0,
    streak: 0,
    bestStreak: 0,
    locked: 0,
    perfect: 0,
    peak: 0,
    anchor: 144,
    top: floorY,
    notice: '',
    next: freight[0],
    x: 144,
    y: 112,
    drop: floorY,
    aligned: true,
    limit: 180,
    turn: 0,
  }
  let parity = 0,
    left,
    width,
    frequency
  function aim() {
    // Target the top surface, including any movement since the last drop.
    let top = floorY,
      anchor = 144,
      landing = s.x + s.next.w / 2 > 244 ? floorY - 52 : floorY
    for (const p of s.cargo) {
      const { x, y, angle, def: d } = p
      const rolls = d.ball && !p.aligned
      const a = abs(cos(angle)),
        b = abs(sin(angle))
      const dx = (rolls ? d.w : d.w * a + d.h * b) / 2
      const dy = (rolls ? d.h : d.h * a + d.w * b) / 2
      if (y - dy < top) {
        top = y - dy
        anchor = x
      }
      if (abs(s.x - x) < s.next.w / 2 + dx) landing = min(landing, y - dy)
    }
    s.top = top
    s.drop = landing
    s.anchor = max(46, min(300, anchor))
    s.aligned = abs(s.x - s.anchor) <= (g.score < 3 ? 14 : g.score < 7 ? 11 : 9)
    s.peak = max(s.peak, round(floorY - top))
  }
  function prepare() {
    s.phase = 'swing'
    s.turn = g.t
    if (!queue.length) queue.push(...g.shuffle([0, 1, 2, 3, 5, 6, 8]), g.int(2) ? 4 : 7)
    s.next = freight[queue.shift()]
    left = g.int(2) ? 1 : -1
    width = min(172 - s.next.w / 2, 87 + g.score * 6)
    frequency = 1.43 + min(2.25, g.score * 0.137) + g.int(4) * 0.045
    swing(0)
  }
  function swing(t) {
    s.x = round(172 + left * width * sin(t * frequency - 1.17))
    aim()
    s.y = min(s.top - s.next.h / 2 - 48, 399 + (112 - 399 - s.camera) / s.zoom)
  }
  function drop() {
    if (s.phase !== 'ready' && s.phase !== 'swing') return
    const def = s.next
    const x = s.aligned ? s.anchor : s.x
    const body = world.createDynamicBody({
      position: at(x, s.y),
      linearDamping: 0.09,
      angularDamping: 1.45,
      bullet: true,
    })
    body.createFixture(shape(def, s.aligned), {
      density: def.density,
      friction: 0.92,
      restitution: def.ball ? 0.08 : 0.012,
    })
    s.cargo.push({ def, body, x, y: s.y, angle: 0, aligned: s.aligned, locked: false })
    s.phase = 'fall'
    s.released = g.t
    g.effect?.('drop', 0.6)
  }
  world.on('post-solve', (contact, impulse) => {
    const piece = s.cargo.at(-1)
    if (!piece || piece.contact || s.phase !== 'fall') return
    if (
      contact.getFixtureA().getBody() !== piece.body &&
      contact.getFixtureB().getBody() !== piece.body
    )
      return
    if (impulse.normalImpulses[0] < 0.1) return
    piece.contact = g.t
    const point = contact.getWorldManifold(null)?.points[0]
    s.effects.push({
      x: point ? point.x * size : piece.x,
      y: point ? point.y * size : piece.y + piece.def.h / 2,
      t: g.t,
      f: piece.aligned ? 1 : 0.66,
    })
    if (s.effects.length > 6) s.effects.shift()
    g.effect?.('thud', 0.78)
  })
  function landed(piece) {
    g.score++
    s.streak = piece.aligned ? s.streak + 1 : 0
    s.bestStreak = max(s.bestStreak, s.streak)
    if (piece.aligned) s.perfect++
    const locked = s.streak > 0 && s.streak % 3 === 0
    if (locked) {
      for (const p of s.cargo) {
        if (p.locked || abs(p.body.getLinearVelocity().y) > 2.5) continue
        p.body.setStatic()
        p.locked = true
      }
      s.locked++
      g.effect?.('clear', 0.76)
    } else if (piece.aligned) g.effect?.('bell', 0.57)
    s.notice = locked ? '荷物を固定！' : piece.aligned ? 'ピタッ！' : '積載成功'
    s.history.push({
      time: s.released,
      contact: piece.contact,
      x: piece.x,
      aligned: piece.aligned,
      locked,
      name: piece.def.name,
    })
    prepare()
  }
  function step() {
    world.step(1 / 60, 10, 5)
    for (const p of s.cargo) {
      const pos = p.body.getPosition()
      p.x = pos.x * size
      p.y = pos.y * size
      p.angle = p.body.getAngle()
      if (s.phase !== 'lost' && (p.y > floorY + 20 || p.x < -12 || p.x > 372)) {
        s.phase = 'lost'
        s.fail = g.t
        s.loss = p
        g.effect?.('loss', 0.7)
      }
    }
    if (s.phase === 'fall') {
      const p = s.cargo.at(-1)
      if (p.contact && g.t - p.contact >= 0.17 && abs(p.body.getLinearVelocity().y) < 2.5)
        landed(p)
    }
  }
  return {
    view: s,
    waiting: () => s.phase === 'ready',
    tap: drop,
    cancel() {},
    tick(dt) {
      if (s.phase === 'ready') return
      s.travel += dt * (77 + min(65, g.score * 5))
      s.route = sin(g.t * 0.17) * 0.46 + 0.5
      if (++parity % 2 === 0) step()
      if (s.phase === 'lost') {
        if (g.t - s.fail > 0.72) g.finish(s.loss.def.name + 'が落ちた！')
        return
      }
      const h = max(42, 399 - s.top)
      const zoom = max(0.69, min(1, 210 / h))
      s.zoom += (zoom - s.zoom) * dt * 11
      s.camera += (max(0, h * zoom - 210) - s.camera) * dt * 11
      if (s.phase === 'swing') swing(g.t - s.turn)
      if (g.t >= s.limit) g.finish('積み切った！')
    },
    highlight() {
      return (
        '荷台からの高さ ' +
        (s.peak / size).toFixed(1) +
        'm　最後の荷物は' +
        (s.history.at(-1)?.name ?? 'なし')
      )
    },
  }
}
