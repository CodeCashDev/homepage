// Run from the repository root. These checks also run from check.mjs.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRun, verified, savedScore, daySeed } from '../games/replay.js'
import { breakdown, moment, replayFrames } from '../games/premiere/reel.js'
import { simCos, simSin } from '../games/premiere/angles.js'
import { waitingForPlayer } from '../games/opening.js'
import { challenge, invite } from '../games/challenge.js'
import { recordKey, rulesFor, isArcade, releases } from '../games/rules.js'
import catalog, { standalone } from './catalog.mjs'
const gallery = [...catalog, ...standalone]
const read = (name) => readFileSync(name, 'utf8')
const listing = read('games/index.html')
const home = read('index.html')
const archive = read('games/archive/index.html')
for (const [id] of gallery) {
  const attr = 'data-id="' + id + '"'
  assert.equal(listing.split(attr).length, isArcade(id) ? 2 : 1, id)
  assert.equal(archive.split(attr).length, 2, id)
  assert(read('sitemap.xml').includes('/games/' + id + '/</loc>'), id)
}
assert(home.includes('全' + gallery.length + '作品を見る'))
assert(home.includes('All ' + gallery.length + ' games'))
assert(archive.includes('id="count">' + (gallery.length - releases.length) + '</small>'))
assert(listing.includes('href="/games/archive/"'))
assert.equal(archive.match(/data-current hidden/g).length, releases.length)
assert(read('sitemap.xml').includes('/games/archive/</loc>'))
for (const id of releases) assert(home.includes('href="/games/' + id + '/"'))
for (const id of ['brake', 'haul', 'guard']) {
  assert(archive.includes('href="/games/' + id + '/"'))
  const html = read('games/' + id + '/index.html')
  assert.match(html, /height="1080"/)
  assert(html.includes('/games/social/' + id + '.jpg?v=7'))
  assert(readFileSync('games/social/' + id + '.jpg').length > 20000)
  assert(readFileSync('games/premiere/' + id + '.webp').length > 20000)
  assert(html.includes('href="/games/engine.js?v=11"'))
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
  assert(run.input(2))
}
function check(run) {
  const record = run.record()
  assert.equal(record.rules, rulesFor(record.id))
  assert(verified(record.id, record))
  const stored = savedScore(record.id, record)
  assert.equal(stored.value, record.value)
  assert.equal(savedScore(record.id, structuredClone(record)), stored)
  assert.equal(savedScore(record.id, { ...record, value: record.value + 1 }), null)
  assert.equal(savedScore(record.id, record, '2026-12-28'), null)
  for (const rules of [undefined, 5, 6, 9])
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
  assert.equal(breakdown(record.id, full.round.view).length, 3)
  const link = invite('https://example.org/games/' + record.id + '/', record)
  assert.equal(challenge(link.searchParams, 0, record.id).goal, record.value)
  link.searchParams.delete('r')
  assert.equal(challenge(link.searchParams, 0, record.id), null)
  assert.notEqual(recordKey(record.id), 'best2.' + record.id)
}
// A short tap is recoverable, and a pause cannot release the brakes or
// silently push the train forward. Precision beats a late release.
function railway(seed, delta) {
  const run = createRun('brake', seed, undefined, true)
  const s = run.round.view
  assert(waitingForPlayer('brake', run))
  tap(run, 34, 99)
  step(run, 16)
  assert(s.misfire && waitingForPlayer('brake', run))
  for (let i = 0; i < 3; i++) {
    assert(run.input(0, 100, 434))
    assert.equal(s.phase, 'run')
    step(run, 57)
    if (i === 0) {
      assert(run.input(3))
      assert.equal(s.phase, 'resume')
      assert(waitingForPlayer('brake', run))
      assert(run.input(0, 270, 431))
      assert.equal(s.ticks, 57)
    }
    step(run, s.station.target + delta - 57)
    assert(run.input(2))
    assert.equal(s.phase, 'braking')
    step(run, 165)
    assert.equal(s.stops.length, i + 1)
    if (i < 2) assert(waitingForPlayer('brake', run))
  }
  step(run, 120)
  assert(run.end)
  return run
}
for (const seed of [31, 0, 0xffffffff]) {
  const exact = railway(seed, 0)
  assert.equal(exact.g.score, 3000)
  assert(exact.round.view.stops.every((r) => r.good && r.cm === 0))
  check(exact)
  const late = railway(seed, 18)
  assert(late.g.score < exact.g.score && late.round.view.stops.every((r) => r.cm > 0))
  check(late)
  const early = railway(seed, -32)
  assert(early.g.score < late.g.score && early.round.view.stops.every((r) => r.cm < 0))
  check(early)
}
for (let i = -9000; i < 9000; i++) {
  const v = i / 100
  assert(Math.abs(simSin(v) - Math.sin(v)) < 2e-14)
  assert(Math.abs(simCos(v) - Math.cos(v)) < 2e-14)
}
// A tap in mid-air must not create a second falling piece. Perfect placement
// keeps the base locked even when the upper stack tips off the truck.
function stack(seed, goal) {
  const run = createRun('haul', seed, undefined, true)
  const s = run.round.view
  assert(waitingForPlayer('haul', run))
  tap(run, 170, 290)
  step(run, 10)
  tap(run, 184, 100)
  assert.equal(s.cargo.length, 1)
  while (!run.end) {
    if (
      s.phase === 'swing' &&
      (run.g.score < goal
        ? Math.abs(s.x - s.anchor) < 3
        : s.x < 70 || s.x > 264 || run.g.t - s.turn > 2.2)
    ) {
      tap(run, 170, 428)
    }
    run.step()
  }
  assert.equal(s.history.length, run.g.score)
  assert(s.loss)
  return run
}
for (const seed of [52, 73, 120]) {
  const careful = stack(seed, 10)
  const rushed = stack(seed, 1)
  assert(careful.g.score >= 10 && careful.g.score > rushed.g.score)
  assert(careful.round.view.locked >= 3)
  assert(careful.round.view.cargo.slice(0, 9).every((p) => p.locked))
  check(careful)
  check(rushed)
}
// A real swipe can begin and end in one sampled tick. A dot does not start
// an attack. At most two live strokes, no permanent barrier from a held line.
{
  const run = createRun('guard', 35, undefined, true)
  const s = run.round.view
  tap(run, 134, 266)
  step(run, 15)
  assert(waitingForPlayer('guard', run))
  assert.equal(s.stones[0].y, 128)
  assert(run.input(0, 53, 246))
  assert(run.input(5, 346, 246))
  assert.equal(s.phase, 'play')
  assert.equal(s.lines[0].ink, 224)
  step(run, 90)
  assert.equal(run.g.score, 1)
  step(run, 50)
  assert.equal(s.lines.length, 0)
  for (let i = 0; i < 4; i++) {
    assert(run.input(0, 18, 150))
    assert(run.input(5, 46, 151))
    step(run, 6)
  }
  assert.equal(s.lines.length, 2)
  step(run, 1500)
  assert.equal(s.hits, 3)
  assert(s.shattered)
  check(run)
}
{
  const run = createRun('guard', 35, undefined, true)
  const s = run.round.view
  for (let i = 0; i < 22 && !run.end; i++) {
    assert(run.input(0, 67, 275))
    step(run, 4)
    assert(run.input(1, 174, 250))
    assert(run.input(5, 291, 275))
    step(run, 72)
  }
  assert(s.bursts > 0)
  assert(s.bestStreak >= 5)
  step(run, 3000)
  assert(run.end && s.shattered)
  check(run)
}
// The old horizontal-only line was enough to survive the whole game.
// Compare the same ticks with and without a vertical response to the cue.
function guardWaves(rules, respond) {
  const run = createRun('guard', 3, undefined, false, rules)
  const s = run.round.view
  const stroke = (x, y, u, v) => run.input(0, x, y) && run.input(5, u, v)
  let seen = -1,
    count = 0
  while (!run.end) {
    const side = s.stones.find((b) => !b.away && b.side && b.id > seen)
    if (side) {
      assert(run.g.score >= 15)
      if (respond && run.g.t > side.launch - 0.04) {
        const left = side.px < 180
        if (stroke(left ? 87 : 273, 250, left ? 94 : 266, 383)) {
          seen = side.id
          count++
        }
      }
    }
    if (run.frame % 96 === 0) stroke(66, 316, 290, 316)
    run.step()
  }
  assert.equal(count > 0, respond)
  assert(verified('guard', run.record()))
  return run
}
{
  const old = guardWaves(7, false)
  const flat = guardWaves(8, false)
  const varied = guardWaves(8, true)
  assert.equal(old.frame, 180 * 120)
  assert.equal(old.record().rules, 7)
  assert(flat.g.score >= 15 && flat.g.score < 60 && flat.round.view.shattered)
  assert(varied.g.score > flat.g.score)
  assert.equal(verified('guard', { ...old.record(), rules: 8 }), null)
  assert.deepEqual(replayFrames(old.record())(old.frame).record(), old.record())
  const earlier = new URLSearchParams('seed=3&goal=13&r=7')
  assert.equal(challenge(earlier, 0, 'guard').goal, 13)
  assert.equal(recordKey('guard'), 'best7.guard')
  assert.equal(
    invite('https://example.org/games/guard/', varied.record()).searchParams.get('r'),
    '8',
  )
}
const day = '2026-12-22'
for (const id of ['brake', 'haul', 'guard']) {
  const run = createRun(id, daySeed(day, id))
  assert(!run.input(0, 14, 541))
  assert(!run.input(5, 10, 20))
  assert(run.input(0, 14, 540))
  assert(!run.input(5, 361, 50))
  assert(run.input(3))
  step(run, 21601)
  assert(run.end)
  const daily = { ...run.record(), day }
  assert.equal(savedScore(id, daily, day).value, run.g.score)
  assert.equal(savedScore(id, daily, '2026-12-23'), null)
}
for (const id of [
  'pudding',
  'neon',
  'popcorn',
  'taiyaki',
  'soda',
  'toast',
  'cake',
  'candy',
  'coffee',
  'bento',
  'dango',
  'pancake',
  'yoidama',
]) {
  const r = createRun(id, 1)
  while (!waitingForPlayer(id, r) && r.frame < 200) r.step()
  assert(!r.end && waitingForPlayer(id, r), id)
  tap(r, 150, 198)
  assert(!waitingForPlayer(id, r), id)
  step(r, 100)
  assert(!r.end, id)
}
console.log(
  'Premiere controls, three-stop runs, physical stacks, deflections, openings and challenge links passed',
)
