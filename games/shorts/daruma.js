import { Box, Vec2, Polygon, World } from '../vendor/planck.js?v=7'
import { aim, pulse, constrain } from './pointer.js'

const scale = 24
export const platform = 335
export const swings = 3
export const population = 28
export function reach(piece) {
  return piece.kind === 'fire' ? 58 : 41.4
}
const toWorld = (x, y) => Vec2(x / scale, y / scale)
const outline = [
  [-20, -12],
  [-15, -18],
  [15, -18],
  [20, -12],
  [20, 11],
  [16, 18],
  [-16, 18],
  [-20, 11],
]
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
function points(left, down, king, fire, best) {
  return (
    down * 100 +
    king * 350 +
    fire * 80 +
    Math.max(best - 2, 0) * 25 +
    (down === population ? 600 + left * 500 : 0)
  )
}
function receipt(left, down, king, fire, best) {
  const score = points(left, down, king, fire, best)
  const message =
    down === population
      ? left >= 1
        ? '達人、まさかの手加減'
        : 'だるま、全員退場！'
      : down === population - 1
        ? 'ひとりだけ居残り。'
        : !king
          ? '王様、まだ座ってます'
          : down >= 22
            ? 'お祭り会場、更地になる'
            : '王様、まさかの場外へ'
  return {
    score,
    down,
    king,
    fire,
    best,
    left,
    message,
    detail: down + '体撃破　最大' + best + '連発　王様' + (king ? '撃破' : '生還'),
    caption: message,
    intro: 'ハンマー3発で全員落とせ！',
    rows: [
      ['倒した数', down + '体'],
      ['一気に', best + '体'],
      ['花火', fire + '発'],
    ],
    print: [down, king, fire, best, left, 0],
  }
}
// The halo and the actual hit use this same snap test. A hit on bare wood
// or in the gap between two daruma never costs a swing.
export function targetAt(s, x, y) {
  const point = { x, y }
  let best,
    nearest = 38
  for (const d of s.pieces) {
    if (!d.body || d.fuse) continue
    const dist = distance(point, d)
    if (dist < nearest) {
      nearest = dist
      best = d
    }
  }
  return best
}
export function daruma(g) {
  const world = new World(Vec2(0, 34))
  const ground = world.createBody({ position: toWorld(180, platform + 12) })
  ground.createFixture(Box(145 / scale, 12 / scale), { friction: 0.58 })
  const s = {
    pieces: [],
    effects: [],
    phase: 'ready',
    timer: 0,
    settled: 0,
    tick: 0,
    left: swings,
    down: 0,
    king: 0,
    fire: 0,
    best: 0,
    combo: 0,
    lastDown: -99,
    home: [180, 280],
    indicator: '花火のだるまが狙い目',
  }
  const bombs = g.shuffle([0, 1, 2, 3, 4]).map((row) => {
    const offset = g.int(7 - row)
    return row + '-' + offset
  })
  const skin = g.int(3)
  const shape = Polygon(outline.map(([x, y]) => toWorld(x, y)))
  for (let row = 0; row < 7; row++) {
    for (let column = 0; column < 7 - row; column++) {
      const x = 180 + (column - (6 - row) / 2) * 41
      const y = platform - 18 - row * 36.55
      const kind =
        row === 6 ? 'king' : bombs.includes(row + '-' + column) ? 'fire' : 'red'
      const body = world.createDynamicBody({
        position: toWorld(x, y),
        angularDamping: 0.28,
        linearDamping: 0.08,
      })
      body.createFixture(shape, { density: 1, friction: 0.43, restitution: 0.075 })
      const d = {
        x,
        y,
        start: y,
        angle: 0,
        kind,
        skin: (skin + row + column) % 3,
        body,
        fuse: 0,
      }
      if (kind === 'fire' && row === 1) s.home = [x, y]
      s.pieces.push(d)
    }
  }
  function mark(d) {
    if (!d.body) return
    world.destroyBody(d.body)
    d.body = null
    s.down++
    if (d.kind === 'king') s.king = 1
    if (d.kind === 'fire') s.fire++
    s.combo = g.t - s.lastDown < 0.48 ? s.combo + 1 : 1
    if (s.combo > s.best) {
      s.best = s.combo
      s.focus = g.t
    }
    s.lastDown = g.t
    pulse(s, g.t, 'pop', d.x, d.y, s.combo, d.kind)
    if (d.kind === 'king') g.effect?.('bell')
    else if (s.combo % 3 === 1) g.effect?.('crunch', 0.66)
    g.score = points(s.left, s.down, s.king, s.fire, s.best)
  }
  function topple(d) {
    if (d.fuse || !d.body) return
    if (d.kind === 'fire') d.fuse = 14
    else mark(d)
  }
  function blast(center, hammer) {
    pulse(s, g.t, hammer ? 'smash' : 'burst', center.x, center.y)
    g.effect?.(hammer ? 'hammer' : 'bang')
    mark(center)
    const force = hammer ? 7.4 : 10.2
    for (const d of s.pieces) {
      if (!d.body || d.fuse) continue
      const len = distance(d, center)
      const spread = hammer ? 94 : 109
      if (len >= spread) continue
      if (len < reach(center)) {
        topple(d)
        continue
      }
      const speed = force * (1 - len / spread)
      const ux = (d.x - center.x) / Math.max(1, len)
      const uy = (d.y - center.y) / Math.max(1, len)
      // An off-centre impulse gives the dolls real spin and allows mass,
      // friction and the other pieces to determine how the tower collapses.
      const mass = d.body.getMass()
      d.body.applyLinearImpulse(
        Vec2(ux * speed * mass, (uy - 0.28) * speed * mass),
        toWorld(d.x + ux * 8, d.y - 7),
        true,
      )
    }
  }
  function hit(x, y) {
    if (!s.left || s.phase === 'end') return
    const piece = targetAt(s, x, y)
    if (!piece) {
      pulse(s, g.t, 'miss', constrain(x, 54, 306), constrain(y, 63, 318))
      return
    }
    s.left--
    s.phase = 'fall'
    s.timer = s.settled = 0
    if (piece.kind === 'fire') {
      pulse(s, g.t, 'smash', piece.x, piece.y)
      blast(piece, false)
    } else blast(piece, true)
  }
  function finish() {
    s.phase = 'end'
    s.timer = 0
    s.report = {
      ...receipt(s.left, s.down, s.king, s.fire, s.best),
      focus: s.focus ?? g.t,
    }
    s.indicator = s.report.message
  }
  return {
    view: s,
    ...aim(s, hit),
    waiting: () => s.phase === 'ready' && !s.effects.length,
    tick() {
      s.tick++
      s.effects = s.effects.filter((e) => g.t - e.time < 0.88)
      if (s.phase === 'ready') return
      s.timer++
      if (s.phase === 'end') {
        if (s.timer >= 82) g.finish(s.report.message)
        return
      }
      for (const d of s.pieces) {
        if (d.fuse && !--d.fuse) blast(d, false)
      }
      if (s.tick % 2) return
      world.step(1 / 60, 9, 5)
      let moving = false
      for (const d of s.pieces) {
        if (!d.body) continue
        const b = d.body,
          v = b.getLinearVelocity()
        d.x = b.getPosition().x * scale
        d.y = b.getPosition().y * scale
        d.angle = b.getAngle()
        const fell = d.y - d.start
        if (
          Math.abs(d.angle) > 1.18 ||
          fell > 48 ||
          d.y > platform + 6 ||
          d.x < -12 ||
          d.x > 372
        )
          topple(d)
        if (
          d.fuse ||
          Math.abs(v.y) + Math.abs(v.x) > 0.43 ||
          Math.abs(b.getAngularVelocity()) > 0.75
        )
          moving = true
      }
      s.settled = moving ? 0 : s.settled + 2
      s.indicator = s.left ? '残り' + s.left + '発　落下中も叩ける！' : '崩れろー！'
      const activeFuse = s.pieces.some((d) => d.fuse)
      if (
        !activeFuse &&
        (s.down === population || s.settled >= 32 || s.timer > 338)
      ) {
        if (!s.left || s.down === population) finish()
        else {
          s.indicator = 'あと' + s.left + '発　次はどこを叩く？'
          s.phase = 'ready'
        }
      }
    },
    highlight: () => s.report?.detail ?? s.down + '体撃破',
    fromPrint(bytes) {
      if (bytes.length !== 6) return
      const [down, king, fire, best, left, unused] = bytes
      if (
        !down ||
        down > population ||
        king > 1 ||
        fire > 5 ||
        king + fire > down ||
        best < 1 ||
        best > down ||
        left >= swings ||
        unused
      )
        return
      if (left && down !== population) return
      if (population - down < 6 - king - fire) return
      return receipt(left, down, king, fire, best)
    },
  }
}
