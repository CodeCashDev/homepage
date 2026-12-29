import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  WIDTH,
  HEIGHT,
  plate,
  stats,
  statLimit,
  price,
  attributes,
  baseStats,
  newRound,
  pitchFor,
  pitcher,
  rivals,
  names,
  allStars,
  ballAt,
  aimAt,
  cleared,
  finished,
} from '../../games/shiokaze/league.js'
import { swing, take, score } from '../../games/shiokaze/batting.js'
import {
  fresh,
  bank,
  wallet,
  spent,
  begin,
  buy,
  unlocked,
  decode,
  load,
  persist,
  SAVE_KEY,
} from '../../games/shiokaze/career.js'
import {
  session,
  tick,
  pointAt,
  pitch,
  hit,
  skip,
  swingTime,
  impactStop,
  travelTime,
} from '../../games/shiokaze/match.js'
import { flightView } from '../../games/shiokaze/flight.js'
const zero = baseStats()
const max = Object.fromEntries(stats.map(({ key }) => [key, statLimit]))

test('pitch variety, preview and repeatability', () => {
  const kinds = new Set()
  for (const [id, rival] of rivals.entries()) {
    let r = newRound(id, 123)
    while (!finished(r)) {
      const ball = pitchFor(r, zero)
      kinds.add(ball.kind)
      assert.deepEqual(pitchFor({ ...r }, { ...zero }), ball)
      assert.equal(ball.assist > 0, id < 3)
      assert.ok(Math.abs(plate.x - ball.x) < plate.w / 2)
      assert.ok(Math.abs(plate.y - ball.y) < plate.h / 2)
      const final = ballAt(ball, 1)
      assert.ok(Math.hypot(final.x - ball.x, final.y - ball.y) < 1e-6)
      assert.ok(final.visible)
      const trained = pitchFor(r, max)
      assert.deepEqual([ball.x, ball.y, ball.kind], [trained.x, trained.y, trained.kind])
      assert.ok(trained.preview >= ball.preview && trained.duration > ball.duration)
      if (ball.kind === 'hide') {
        assert.equal(ballAt(ball, 0.66).visible, false)
        assert.ok(trained.vanish < ball.vanish)
      }
      r = score(r, take(ball))
    }
    assert.equal(r.index, rival.count)
  }
  assert.deepEqual(kinds, new Set(Object.keys(names)))
  const p = pitchFor(newRound(0, 9), zero)
  assert.equal(p.x, plate.x)
  assert.equal(p.y, plate.y)
  assert.equal(p.preview, p.duration)
  const aim = aimAt(p, { x: plate.x + 50, y: plate.y })
  assert.ok(aim.x > plate.x && aim.x < plate.x + 25)
})

test('distance, timing, loft, foul, aim and duration are deterministic', () => {
  const first = newRound(0, 5)
  const p = pitchFor(first, zero)
  const bomb = swing(p, p, 0)
  assert.equal(bomb.result, 'hr')
  assert.equal(bomb.distance, 107)
  assert.equal(bomb.perfect, true)
  assert.deepEqual(swing(p, p, 0), bomb)
  const lifted = swing(p, { x: p.x, y: p.y + 15 }, 0)
  assert.ok(lifted.distance > bomb.distance)
  assert.equal(swing(p, p, -260).reason, 'early')
  assert.equal(swing(p, p, 190).reason, 'late')
  assert.equal(swing(p, p, 150).result, 'foul')
  assert.equal(swing(p, p, -150).result, 'foul')
  assert.equal(swing(p, { x: p.x + 156, y: p.y }, 0).result, 'miss')
  const harder = pitchFor(newRound(7, 17), zero)
  assert.equal(swing(harder, harder, 0).result, 'fair')
  const trained = pitchFor(newRound(7, 17), { ...zero, power: 2 })
  assert.equal(swing(trained, trained, 0).result, 'hr')
  const wide = pitchFor(first, { ...zero, meet: 12 })
  assert.ok(wide.ability.time > p.ability.time)
  assert.ok(wide.ability.radius > p.ability.radius)
  assert.notEqual(swing(wide, wide, 182).result, 'miss')
  assert.ok(attributes(max).vision > 1)
})

test('a full loss funds a permanent choice of any stat, including six takes', () => {
  for (const miss of [true, false])
    for (const { key } of stats) {
      const profile = fresh()
      while (!finished(profile.round)) {
        const p = pitchFor(profile.round, profile.levels)
        const snapshot = profile.round
        bank(profile, miss ? swing(p, p, -250) : take(p))
        assert.equal(snapshot.index + 1, profile.round.index)
        assert.deepEqual(decode(JSON.stringify(profile)), profile)
      }
      assert.equal(unlocked(profile), 0)
      assert.equal(profile.earned, miss ? 36 : 30)
      assert.equal(buy(profile, 'fake'), false)
      assert.equal(buy(profile, key), true)
      assert.equal(buy(profile, key), false)
      assert.equal(wallet(profile), profile.earned - price(0))
      assert.ok(begin(profile, 0, 32))
      assert.equal(profile.levels[key], 1)
      assert.equal(profile.round.earned, 0)
      assert.deepEqual(decode(JSON.stringify(profile)), profile)
    }
  const profile = fresh()
  profile.earned = spent(max)
  for (const { key } of stats) {
    for (let i = 0; i < statLimit; i++) assert.ok(buy(profile, key))
    assert.equal(buy(profile, key), false)
  }
  assert.equal(wallet(profile), 0)
  assert.deepEqual(profile.levels, max)
})

test('flow is one action per pitch, no scoring twice when pausing or skipping', () => {
  const s = session(fresh(9))
  assert.ok(pitch(s))
  const first = s.pitch
  pointAt(s, NaN, 0)
  assert.deepEqual(s.aim, { x: plate.x, y: plate.y })
  tick(s, first.windup)
  tick(s, first.duration - 300)
  assert.ok(pitch(s))
  assert.deepEqual(s.pitch, first)
  assert.equal(hit(s), false)
  tick(s, first.windup)
  tick(s, first.duration)
  assert.ok(hit(s))
  assert.equal(hit(s), false)
  assert.equal(s.profile.balls, 1)
  assert.equal(s.profile.earned, 23)
  assert.equal(s.last.distance, 107)
  assert.equal(skip(s), false)
  tick(s, swingTime)
  assert.equal(s.phase, 'impact')
  tick(s, impactStop)
  assert.equal(s.phase, 'travel')
  tick(s, 330)
  assert.ok(skip(s))
  assert.equal(s.phase, 'windup')
  assert.equal(skip(s), false)
  assert.equal(s.profile.balls, 1)
  assert.equal(s.events.filter((e) => e.type === 'bank').length, 1)
  assert.deepEqual(s.pitch, pitchFor(s.profile.round, s.profile.levels))
  for (let i = 0; i < 2; i++) {
    tick(s, s.pitch.windup)
    tick(s, s.pitch.duration + s.pitch.ability.time + 10)
    assert.equal(s.phase, 'reaction')
    tick(s, 900)
  }
  assert.equal(s.phase, 'ready')
  assert.equal(s.wait, true)
  assert.equal(s.profile.balls, 3)
  tick(s, 20000)
  assert.equal(s.profile.balls, 3)
  assert.equal(session(decode(JSON.stringify(s.profile))).phase, 'ready')
})

test('first wins unlock each opponent once and lead to a three-out all-star game', () => {
  const p = fresh()
  assert.equal(begin(p, -1, 12), false)
  assert.equal(begin(p, 0.5, 12), false)
  for (const [id, rival] of rivals.entries()) {
    assert.equal(unlocked(p), id)
    assert.equal(begin(p, id + 1, 1), false)
    for (let pass = 0; pass < 2; pass++) {
      assert.ok(begin(p, id, 78))
      while (!finished(p.round)) {
        const ball = pitchFor(p.round, p.levels)
        bank(p, swing(ball, ball, 0))
        if (p.round.index < rival.count && pass === 0) assert.equal(unlocked(p), id)
      }
      assert.ok(cleared(p.round))
      assert.equal(p.round.homers, rival.count)
      assert.equal(p.records[id].clears, pass + 1)
      assert.equal(p.round.bonus, pass ? 0 : 25 + 5 * id)
      assert.equal(session(decode(JSON.stringify(p))).phase, 'result')
      assert.throws(() => score(p.round, take(pitchFor(p.round, zero))))
      for (const { key } of stats) buy(p, key)
    }
  }
  assert.equal(unlocked(p), allStars)
  assert.ok(begin(p, allStars, 860))
  const set = new Set()
  for (let i = 0; i < 16; i++) {
    if (i < 8) set.add(pitcher(p.round))
    const q = pitchFor(p.round, p.levels)
    bank(p, swing(q, q, 0))
  }
  assert.equal(set.size, rivals.length)
  assert.equal(p.round.homers, 16)
  for (let i = 0; i < 3; i++) {
    assert.equal(finished(p.round), false)
    bank(p, take(pitchFor(p.round, p.levels)))
  }
  assert.equal(finished(p.round), true)
  assert.equal(p.round.history.length, 12)
  assert.deepEqual(decode(JSON.stringify(p)), p)
})

test('damaged or missing data is handled without replacing a prior save', () => {
  for (const bad of ['', null, '{', 'x'.repeat(33000), 'null', '[]', '{}'])
    assert.equal(decode(bad), null)
  const p = fresh(12)
  for (const f of [
    (q) => (q.levels.eye = -2),
    (q) => (q.levels.power = 10000),
    (q) => (q.levels.meet = 0.2),
    (q) => (q.round.stage = 2),
    (q) => (q.round.index = 1),
    (q) => (q.levels.power = 1),
    (q) => (q.round.history = ['<script>']),
    (q) => (q.balls = Infinity),
    (q) => (q.records[3].clears = 5),
    (q) => (q.records[0].longest = 400),
    (q) => (q.records = []),
    (q) => (q.round.seed = -1),
  ]) {
    const clone = structuredClone(p)
    f(clone)
    assert.equal(decode(JSON.stringify(clone)), null)
  }
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const local = new Map()
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      value: { getItem: (k) => local.get(k) ?? null, setItem: (k, v) => local.set(k, v) },
      configurable: true,
    })
    const state = load(12)
    assert.equal(state.mode, 'local')
    assert.deepEqual(state.profile, p)
    assert.ok(persist(state))
    assert.deepEqual(load(8), state)
    local.set(SAVE_KEY, 'broken')
    const invalid = load(8)
    assert.equal(invalid.mode, 'invalid')
    assert.equal(persist(invalid), false)
    assert.equal(local.get(SAVE_KEY), 'broken')
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw Error('Storage not available')
      },
    })
    assert.equal(load(8).mode, 'memory')
    assert.equal(persist(state), false)
  } finally {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else delete globalThis.localStorage
  }
})

test('the camera follows short grounders and maximum-power shots within the park', () => {
  for (const lv of [zero, max])
    for (const id of [0, 3, 5, 7])
      for (let i = 0; i < 8; i++) {
        const pitch = pitchFor({ ...newRound(id, i + 1), index: i }, lv)
        for (const x of [-0.69, 0, 0.69])
          for (const y of [-0.9, -0.3, 0.2, 0.56, 0.83])
            for (const t of [-0.9, 0, 0.7]) {
              const last = swing(
                pitch,
                {
                  x: pitch.x + pitch.ability.radius * x,
                  y: pitch.y + pitch.ability.radius * y,
                },
                pitch.ability.time * t,
              )
              if (!last.distance) continue
              for (const reduced of [false, true])
                for (let j = 0; j <= 25; j++) {
                  const { cx, cy, zoom, now } = flightView(
                    { pitch, last, phase: 'travel', elapsed: (travelTime(last) * j) / 25 },
                    reduced,
                  )
                  assert.ok(
                    cx - WIDTH / (2 * zoom) >= -460 && cx + WIDTH / (2 * zoom) <= 1640,
                  )
                  assert.ok(
                    cy - HEIGHT / (2 * zoom) >= -530 && cy + HEIGHT / (2 * zoom) <= 670,
                  )
                  assert.ok(Math.abs(now.x - cx) * zoom < 410)
                  assert.ok(Math.abs(now.y - cy) * zoom < 320)
                }
            }
      }
})

test('the saved highlight follows the real aim and does not grant points again', async () => {
  const { replay, highlight } = await import('../../games/shiokaze/save.js')
  const p = fresh(32),
    s = session(p)
  pitch(s)
  tick(s, s.pitch.windup)
  tick(s, 200)
  pointAt(s, 490, 430)
  tick(s, 150)
  pointAt(s, plate.x, plate.y)
  tick(s, s.pitch.duration - 350)
  hit(s)
  const before = JSON.stringify(p)
  const entry = highlight(s.log)
  const { frame, atSwing, impact, reaction } = replay(entry)
  assert.equal(frame(220).aim.x, 490)
  assert.equal(frame(400).aim.x, plate.x)
  assert.equal(frame(atSwing).phase, 'swing')
  assert.equal(frame(impact).phase, 'impact')
  assert.equal(frame(impact + impactStop).phase, 'travel')
  assert.equal(frame(reaction).phase, 'reaction')
  assert.equal(frame(reaction).last.distance, 107)
  assert.equal(JSON.stringify(p), before)
})
