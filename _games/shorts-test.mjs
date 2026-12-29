import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRun, verified, daySeed } from '../games/replay.js'
import { challenge, invite } from '../games/challenge.js'
import { waitingForPlayer } from '../games/opening.js'
import { photoGames as releases, recordKey } from '../games/rules.js'
import { replayFrames, moment, breakdown } from '../games/premiere/reel.js'
import { attachPrint, readPrint } from '../games/shorts/prints.js'
import { duration } from '../games/shorts/ojigi.js'
import { memory } from '../games/shorts/nigaoe.js'

const step = (run, n) => {
  for (let i = 0; i < n; i++) run.step()
}
function tap(run, x = 180, y = 320) {
  assert(run.input(0, x, y))
  assert(run.input(2))
}
const summary = (report) => ({
  score: report.score,
  print: report.print,
  message: report.message,
  caption: report.caption,
  detail: report.detail,
  rows: report.rows,
})
function check(run) {
  const record = run.record()
  const { id, seed, value, frame } = record
  const { report } = run.round.view
  assert.equal(run.end, report.message)
  assert.equal(value, report.score)
  assert(verified(id, record))
  assert.equal(verified(id, { ...record, rules: 5 }), null)
  assert.equal(verified(id, { ...record, frame: frame - 1 }), null)
  assert.equal(verified(id, { ...record, value: value + 1 }), null)
  const replay = replayFrames(record)
  const focus = moment(id, run.round.view, record)
  assert(focus.start >= 0 && focus.start < focus.finish)
  assert(focus.finish <= run.g.t && focus.photo <= focus.finish)
  assert(focus.caption && focus.intro)
  if (id === 'ojigi') {
    assert(focus.finish - focus.start <= 4.11)
    assert.equal(focus.photo, report.worst.time)
  } else {
    assert.equal(focus.start, 0)
    assert.equal(focus.finish, run.g.t)
  }
  assert.equal(breakdown(id, run.round.view).length, 3)
  assert(!replay(Math.floor(frame / 2)).end)
  const end = replay(frame)
  assert.deepEqual(end.record(), record)
  assert.deepEqual(end.round.view.report, report)
  assert.equal(recordKey(id), 'best1.' + id)
  assert.equal(
    new Set(['daily', 'duel', 'free'].map((m) => recordKey(id, m))).size,
    3,
  )
  const url = invite('https://www.codetas.com/games/' + id + '/', record)
  const query = url.search
  attachPrint(url, report)
  assert.equal(url.search, query)
  const duel = challenge(url.searchParams, 10, id)
  assert.deepEqual(duel, { seed, goal: value, daily: false })
  const restored = readPrint(id, duel, url.hash)
  assert.deepEqual(summary(restored), summary(report))
  assert.equal(readPrint(id, { ...duel, goal: value + 1 }, url.hash), undefined)
  for (const hash of [
    '',
    '#p=xxxx',
    '#p=' + 'ff'.repeat(6),
    '#p=' + 'ff'.repeat(10),
    '#p=' + '00'.repeat(65),
  ])
    assert.equal(readPrint(id, duel, hash), undefined)
  url.searchParams.set('goal', '301')
  assert.equal(challenge(url.searchParams, 0, id), null)
  url.searchParams.set('goal', '0')
  url.searchParams.delete('r')
  assert.equal(challenge(url.searchParams, 0, id), null)
}
function shoot(seed, late) {
  const run = createRun('neko', seed)
  const s = run.round.view
  // A cancelled tap should not consume one of the three photos, nor
  // leave the opener permanently frozen during the debounce window.
  assert(run.input(0, 100, 470))
  assert(run.input(3))
  assert(!waitingForPlayer('neko', run))
  step(run, 5)
  assert.equal(s.shots.length, 0)
  for (const [index, cat] of s.cats.entries()) {
    assert(waitingForPlayer('neko', run))
    assert(run.input(0, 180, 458))
    step(run, cat.beat * (late ? 2 : 1))
    const x = 180 - Math.round((cat.side * cat.drift) / 0.65)
    assert(run.input(5, x, 470))
    assert.equal(s.shots.length, index + 1)
    assert.equal(s.shots[index].score === 100, !late)
    step(run, 120)
  }
  if (!late) assert.equal(run.g.score, 300)
  else assert(run.g.score < 130)
  check(run)
}
function bow(seed, excessive) {
  const run = createRun('ojigi', seed)
  const s = run.round.view
  for (let i = 0; i < 3; i++) {
    assert(waitingForPlayer('ojigi', run))
    const spacing = excessive
      ? 12
      : { 30: 66, 55: 35, 60: 30, 65: 31, 90: 22 }[s.event.target]
    for (let frame = 0; frame < duration; frame++) {
      if (!(frame % spacing)) tap(run)
      run.step()
    }
    assert.equal(s.phase, 'photo')
    assert.equal(s.flips > 0, excessive)
    step(run, 133)
  }
  if (excessive) assert.equal(run.g.score, 0)
  else
    assert(
      run.g.score > 250,
      'Normal rhythms should be enough for all three apologies',
    )
  check(run)
}
function sketch(seed, wrong) {
  const run = createRun('nigaoe', seed)
  const s = run.round.view
  step(run, 120)
  tap(run)
  step(run, memory - 121)
  assert.equal(s.phase, 'look')
  step(run, 19)
  assert(waitingForPlayer('nigaoe', run))
  tap(run, 80, 454)
  assert.equal(s.dots.length, 0)
  step(run, 6)
  assert(run.input(0, 50, 327))
  assert(run.input(3))
  step(run, 6)
  assert.equal(s.dots.length, 0)
  for (const [x, y] of s.face.goal) {
    assert(run.input(0, 111, 181))
    for (let i = 0; i < 30; i++) assert(run.input(1, 40 + i, 169))
    assert(run.input(5, wrong ? 0 : x, wrong ? 0 : y))
    step(run, 18)
  }
  assert.equal(s.phase, 'reveal')
  step(run, 282 - 18)
  assert.equal(run.g.score, wrong ? 0 : 100)
  assert(run.record().inputs.length < 30)
  check(run)
}
for (const seed of [0, 0xffffffff, 32, 1010, 17324, 65536, 0x81a00000, 0x750b0000]) {
  for (const miss of [false, true]) {
    shoot(seed, miss)
    bow(seed, miss)
    sketch(seed, miss)
  }
}
for (const id of releases) {
  const day = '2026-12-29'
  const run = createRun(id, daySeed(day, id))
  while (!run.end) {
    if (!(run.frame % 37)) tap(run, 180, 215)
    run.step()
  }
  const daily = { ...run.record(), day }
  assert(verified(id, daily, day))
  assert(!verified(id, daily, '2026-12-30'))
  const html = readFileSync('_games/retired/' + id + '/index.html', 'utf8')
  for (const file of [
    'games/shorts/' + id + '.webp',
    'games/shorts/' + id + '-wide.webp',
    'games/covers/' + id + '.webp',
    'assets/' + id + '.webp',
    'games/social/' + id + '.jpg',
  ])
    assert(readFileSync(file).length > 10000, file)
  assert(html.includes('id="received"'))
  assert(html.includes('id="preview"'))
  assert(html.includes('/games/social/' + id + '.jpg'))
}
console.log(
  'Short games: 48 runs, print links, replays, recovery, daily scores and covers passed',
)
