// Run from the repository root. These checks also run from check.mjs.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRun, verified, savedScore, daySeed } from '../games/replay.js'
import { breakdown, moment, replayFrames } from '../games/premiere/reel.js'
import { simCos, simSin } from '../games/premiere/angles.js'
import catalog, { standalone } from './catalog.mjs'
const gallery = [...catalog, ...standalone]
const read = (name) => readFileSync(name, 'utf8')
const listing = read('games/index.html')
const home = read('index.html')
for (const [id] of gallery) {
  assert.equal(listing.split('data-id="' + id + '"').length, 2, id)
  assert(read('sitemap.xml').includes('/games/' + id + '/</loc>'), id)
}
assert(home.includes('全' + gallery.length + '作品を見る'))
assert(home.includes('All ' + gallery.length + ' games'))
assert(listing.includes('id="count">' + gallery.length + '</small>'))
for (const id of ['brake', 'haul', 'guard']) {
  assert(home.includes('href="/games/' + id + '/"'))
  const html = read('games/' + id + '/index.html')
  assert.match(html, /height="1080"/)
  assert(html.includes('/games/social/' + id + '.jpg?v=6'))
  assert(readFileSync('games/social/' + id + '.jpg').length > 20000)
  assert(readFileSync('games/premiere/' + id + '.webp').length > 20000)
  assert(html.includes('href="/games/engine.js?v=6"'))
  for (const ctrl of [
    'clipOpen',
    'clipScreen',
    'saveClip',
    'shareClip',
    'breakdown',
    'start',
    'chime',
    'share',
    'picture',
  ])
    assert(html.includes('id="' + ctrl + '"'), ctrl)
}
const step = (run, n) => {
  for (let k = 0; k < n && !run.end; k++) run.step()
}
const tap = (run, x, y) => {
  assert(run.input(0, x, y))
  assert(run.input(5, x, y))
}
function check(run) {
  const record = run.record()
  assert.equal(record.rules, 6)
  assert(verified(record.id, record))
  const stored = savedScore(record.id, record)
  assert.equal(stored.value, record.value)
  assert.equal(savedScore(record.id, structuredClone(record)), stored)
  assert.equal(savedScore(record.id, { ...record, value: record.value + 1 }), null)
  assert.equal(savedScore(record.id, record, '2026-12-28'), null)
  for (const rules of [undefined, 5, 7])
    assert.equal(verified(record.id, { ...record, rules }), null)
  const seek = replayFrames(record)
  const focus = moment(record.id, run.round.view, record)
  assert(focus.photo >= 0 && focus.photo <= run.g.t)
  assert(focus.start >= 0 && focus.start < focus.finish && focus.finish <= run.g.t)
  const half = seek(Math.floor(record.frame / 2))
  assert(!half.end)
  const full = seek(record.frame)
  assert.deepEqual(full.record(), record)
  assert.equal(run.round.highlight(), full.round.highlight())
  assert.equal(full.end, run.end)
  assert(breakdown(record.id, full.round.view).length >= 3)
}
// A constant emergency application costs coffee, gradual pressure can stop on
// target. The brake setting is persistent after the finger is lifted.
{
  const panic = createRun('brake', 31)
  tap(panic, 345, 488)
  step(panic, 200)
  assert.equal(panic.round.view.target, 1)
  step(panic, 12000)
  assert.equal(panic.round.view.stops[0].coffee, 0)
  check(panic)
  const run = createRun('brake', 31, undefined, true)
  const state = run.round.view
  let station = -1,
    f = 0,
    seenBlind = false
  while (!run.end) {
    if (state.n !== station) {
      station = state.n
      f = 0
    }
    if (state.blind) seenBlind = true
    if (
      state.phase === 'approach' &&
      run.frame % 15 === 0 &&
      run.g.t - state.start > 1.62
    ) {
      const a = state.suggest * (state.speed > 2.2 ? 1.08 : 0.93)
      f = Math.max(f - 0.058, Math.min(f + 0.058, Math.max(0, Math.min(1, a))))
      tap(run, Math.round(28 + f * 304), 488)
    }
    run.step()
  }
  assert(seenBlind)
  assert.equal(state.stops.length, 3)
  assert(state.stops.every((s) => s.coffee > 90))
  assert(state.stops.some((s) => Math.abs(s.cm) === 0))
  assert(run.g.score > 2900 && run.g.score <= 3000)
  check(run)
}
// This route tests the entire physics stack and each of the four bumps.
function packed(brake) {
  const run = createRun('haul', 52, undefined, true)
  const s = run.round.view
  for (const [index, x] of [89, 189, 97, 227, 220, 210, 64, 110, 159].entries()) {
    if (index === 2 || index === 5) {
      tap(run, 53, 486)
      step(run, 8)
    }
    tap(run, x, 206)
    step(run, 121)
  }
  assert.equal(s.serial, 9)
  let held = false
  while (!run.end) {
    const near = s.bumps.find((b) => b.x > s.distance - 11)
    const wait = brake && near && near.x - s.distance < 37 && s.phase === 'drive'
    if (wait && !held) held = run.input(0, 180, 483)
    else if (!wait && held) {
      held = false
      run.input(5, 180, 483)
    }
    run.step()
  }
  return run
}
{
  for (let i = -9000; i < 9000; i++) {
    const v = i / 100
    assert(Math.abs(simSin(v) - Math.sin(v)) < 2e-14)
    assert(Math.abs(simCos(v) - Math.cos(v)) < 2e-14)
  }
  const careful = packed(true)
  assert.equal(careful.round.view.delivered.length, 9)
  assert.equal(careful.g.score, 90900)
  assert.equal(careful.round.view.bumps.filter((b) => b.soft).length, 4)
  check(careful)
  const rough = packed(false)
  assert(rough.g.score < careful.g.score)
  check(rough)
  const run = createRun('haul', 1)
  assert(run.input(0, 110, 190))
  assert(run.input(3))
  step(run, 25)
  assert.equal(run.round.view.cargo.length, 0)
  tap(run, 172, 500)
  step(run, 12)
  tap(run, 172, 500)
  assert.equal(run.round.view.index, 1)
}
// Keep a drag that starts while the last item settles. An early tap must
// not drop two pieces at once, but a held drag must work as soon as ready.
{
  const run = createRun('haul', 52)
  tap(run, 89, 206)
  step(run, 12)
  tap(run, 126, 206)
  assert.equal(run.round.view.serial, 1)
  step(run, 20)
  assert(run.input(0, 130, 187))
  step(run, 70)
  assert(run.input(5, 189, 187))
  assert.equal(run.round.view.serial, 2)
  assert.equal(run.round.view.cargo[1].x, 189)
}
// A short gesture may fit inside one tick. Cancelling a replacement must
// restore the original stroke, and a stroke must not pass through the vase.
{
  const run = createRun('guard', 35, undefined, true)
  const s = run.round.view
  assert(run.input(0, 145, 260))
  assert(run.input(5, 197, 283))
  assert(s.ink > 52)
  const original = structuredClone(s.stroke)
  step(run, 12)
  assert(run.input(0, 100, 310))
  step(run, 10)
  assert(run.input(1, 120, 310))
  assert(run.input(3))
  assert.deepEqual(s.stroke, original)
  step(run, 12)
  tap(run, 55, 487)
  step(run, 10)
  assert(run.input(0, 12, 375))
  assert(run.input(5, 345, 375))
  assert(s.ink < 1)
  step(run, 10)
  assert(run.input(0, 10, 187))
  assert(run.input(5, 357, 187))
  assert.equal(s.ink, s.length)
  step(run, 12)
  tap(run, 280, 493)
  step(run, 13000)
  assert.equal(s.hits, 3)
  assert(s.shattered)
  check(run)
}
{
  const run = createRun('guard', 35, undefined, true)
  const s = run.round.view
  const plans = [
    [
      [-37, 292],
      [21, 269],
    ],
    [
      [-83, 306],
      [0, 251],
      [73, 306],
    ],
    [
      [-67, 301],
      [0, 265],
      [67, 301],
    ],
    [
      [-72, 369],
      [-50, 305],
      [48, 305],
      [72, 369],
    ],
    [
      [-76, 331],
      [-50, 292],
      [52, 292],
      [79, 368],
    ],
  ]
  for (const [room, line] of plans.entries()) {
    assert.equal(s.room, room)
    step(run, 150)
    for (const [j, [x, y]] of line.entries()) {
      assert(run.input(j ? 1 : 0, s.x + x, y))
      step(run, 6)
    }
    assert(run.input(2))
    step(run, 12)
    tap(run, 240, 488)
    while (!run.end && s.phase !== 'plan') run.step()
  }
  assert.equal(s.defended, 14)
  assert.equal(s.hits, 0)
  assert.equal(s.bells, 4)
  assert.equal(run.g.score, 8930)
  check(run)
}
for (const id of ['brake', 'haul', 'guard']) {
  const run = createRun(id, daySeed('2026-12-22', id))
  assert(!run.input(0, 14, 541))
  assert(!run.input(5, 10, 20))
  assert(run.input(0, 14, 540))
  assert(!run.input(5, 361, 50))
  assert(run.input(3))
  step(run, 21601)
  assert(run.end)
  check(run)
  const daily = { ...run.record(), day: '2026-12-22' }
  assert.equal(savedScore(id, daily, daily.day).value, run.g.score)
  assert.equal(savedScore(id, daily, '2026-12-23'), null)
}
console.log(
  'Premiere tests passed: precision stops, intact haul, brush defence, gestures and replays',
)
