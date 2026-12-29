// Play the same boards with a click, slow trackpad drag and touch release.
// Only the simulation clock advances. Idle time contributes no ticks.
import assert from 'node:assert/strict'
import { readFileSync as read } from 'node:fs'
import { releases } from '../games/rules.js'
import { createRun, verified, daySeed } from '../games/replay.js'
import { challenge, invite } from '../games/challenge.js'
import { waitingForPlayer } from '../games/opening.js'
import { moment, replayFrames } from '../games/premiere/reel.js'
import { readPrint, attachPrint } from '../games/shorts/prints.js'
import { group, preview, center, tileAt, moves } from '../games/shorts/gummy.js'
import { reach, population, targetAt } from '../games/shorts/daruma.js'
import { trajectory } from '../games/shorts/duck.js'

const day = '2026-12-29'
function until(run, predicate) {
  const start = run.frame
  while (!run.end && !predicate()) {
    run.step()
    assert(run.frame - start < 4300, run.record().id + ' got stuck')
  }
}
function choose(run, location, drag = false) {
  const point = location.map(Math.round)
  if (drag) {
    assert(run.input(0, 353, 43))
    for (let x = 345; x > 6; x -= 3) assert(run.input(1, x, 335))
    assert(run.input(5, ...point))
  } else {
    assert(run.input(0, ...point))
    assert(run.input(2))
  }
}
function play(id, seed, drag) {
  const run = createRun(id, seed)
  const s = run.round.view
  assert(waitingForPlayer(id, run))
  assert(!run.input(0, 180, 385))
  assert(run.input(0, 175, 157))
  assert(run.input(3))
  assert(!s.pressed)
  assert(waitingForPlayer(id, run))
  assert.equal(run.g.score, 0)
  if (id === 'duck') {
    const points = trajectory(...s.home)
    assert(
      points.some(
        ([x, y]) => Math.abs(x - s.home[0]) < 7 && Math.abs(y - s.home[1]) < 8,
      ),
    )
    choose(run, drag ? [s.home[0] - 1, s.home[1] + 1] : s.home, drag)
    until(run, () => s.rings > 0)
    assert.equal(s.rings, 1)
    for (let n = 0; n < 4 && !run.end; n++) {
      until(run, () => s.y >= 278 && s.vy > 0)
      if (!run.end) choose(run, [10, 10], drag)
    }
  } else if (id === 'daruma') {
    choose(run, [3, 9], drag)
    assert.equal(s.left, 3)
    assert.equal(run.g.score, 0)
    assert.equal(targetAt(s, ...s.home).kind, 'fire')
    assert(reach({ kind: 'fire' }) > reach({ kind: 'red' }))
    while (s.left && s.down < population) {
      const d =
        s.pieces.find((d) => d.body && d.kind === 'fire') ??
        s.pieces.find((d) => d.body)
      choose(run, [d.x, d.y], drag)
      until(run, () => s.phase !== 'fall')
    }
    assert(s.down > 0 && s.down <= population)
  } else {
    choose(run, [0, 0], drag)
    assert.equal(s.left, moves)
    const selection = preview(s.board, ...s.home)
    assert(selection.batch.length)
    for (let n = 0; n < moves; n++) {
      for (let i = 0; i < s.board.length; i++) {
        assert(group(s.board, i).length < 4)
        assert.equal(tileAt(...center(i)), i)
      }
      const point = n ? center((seed + n * 13) % 49) : s.home
      const { second } = preview(s.board, ...point)
      choose(run, point, drag)
      assert.equal(s.phase, 'drop')
      // Speed-up clicks are accepted on the same tick as a drop.
      assert(run.input(0, 120, 180))
      assert(s.fast)
      until(run, () => s.phase !== 'drop')
      assert(run.input(5, 120, 180))
      assert.equal(s.left, moves - 1 - n)
      if (second.length) assert(s.chain >= 2)
    }
  }
  until(run, () => false)
  const record = run.record()
  assert(s.report && run.g.score > 0)
  assert.equal(s.report.score, run.g.score)
  assert.equal(s.report.message, run.end)
  assert(verified(id, record))
  if (seed === daySeed(day, id)) assert(verified(id, { ...record, day }, day))
  assert(!verified(id, { ...record, value: record.value + 1 }))
  const link = invite('https://www.codetas.com/games/' + id + '/', record)
  attachPrint(link, s.report)
  const duel = challenge(link.searchParams, 0, id)
  assert(duel)
  const received = readPrint(id, duel, link.hash)
  assert.deepEqual(received.print, s.report.print)
  assert.equal(received.message, s.report.message)
  assert.equal(received.detail, s.report.detail)
  assert.equal(readPrint(id, { ...duel, goal: duel.goal + 1 }, link.hash), undefined)
  for (const value of [
    '#p=1234',
    '#p=' + 'ff'.repeat(6),
    '#p=' + 'ff'.repeat(10),
    '#p=' + '00'.repeat(10),
  ])
    assert.equal(readPrint(id, duel, value), undefined)
  const focus = moment(id, s, record)
  assert(
    focus.start >= 0 && focus.finish <= run.g.t && focus.finish - focus.start <= 7.21,
  )
  assert.deepEqual(replayFrames(record)(record.frame).round.view.report, s.report)
  return s.report
}
for (const id of releases) {
  const seed = daySeed(day, id)
  assert.deepEqual(play(id, seed, false), play(id, seed, true))
  for (const n of [0, 1, 42, 25252525, 0xffffffff]) play(id, n, false)
  for (const src of [
    'games/covers/' + id + '.webp',
    'games/shorts/' + id + '.webp',
    'games/shorts/' + id + '-wide.webp',
    'assets/' + id + '.webp',
    'games/social/' + id + '.jpg',
  ])
    assert(read(src).length > 10000)
  const html = read('_games/retired/' + id + '/index.html', 'utf8')
  assert(html.includes('height="768"') && html.includes('id="restart"'))
}
// The first click waits for the final aim. The next jump must fire on
// mouse-down, even when a trackpad contact is held through its apex.
{
  const run = createRun('duck', 82)
  choose(run, run.round.view.home)
  until(run, () => run.round.view.vy > 0)
  assert(run.input(0, 175, 123))
  const jump = run.round.view.jump
  assert.equal(jump, run.g.t)
  assert(run.round.view.vy < 0)
  for (let i = 0; i < 80; i++) run.step()
  assert(run.input(5, 177, 122))
  assert.equal(run.round.view.jump, jump)
}
// Rapid tapping must not let the duck stick to the ceiling.
{
  const run = createRun('duck', 97)
  until(run, () => {
    if (!(run.frame % 8)) choose(run, [125, 112])
    return false
  })
  assert(run.g.t < 5)
  assert(run.round.view.bonks >= 2)
}
console.log(
  'Arcade click/drag equality, previews, chain speed-up, physics, replays, result links and daily seeds passed',
)
