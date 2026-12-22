// Node 22+  /  Run from repository root with node _games/check.mjs
import assert from 'node:assert/strict'
import { existsSync, readFileSync as read } from 'node:fs'
import catalog from './catalog.mjs'
const calls = []
const ctx = new Proxy(
  {},
  { get: (obj, k) => obj[k] ?? ((...args) => calls.push([k, ...args])) },
)
globalThis.document = { querySelector: () => ({ getContext: () => ctx }) }
const { games } = await import('../games/games.js')
assert.deepEqual(
  Object.keys(games),
  catalog.map((a) => a[0]),
)
const play = (id, seed = 1) => {
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (n) => Math.floor(random() * n)
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const g = {
    score: 0,
    t: 0,
    int,
    random,
    shuffle,
    beep() {},
    finish() {
      this.done = true
    },
  }
  const r = games[id](g)
  const draw = () => {
    calls.length = 0
    r.draw()
    return calls
  }
  return { g, r, draw }
}
for (const [id] of catalog) {
  const html = read('games/' + id + '/index.html', 'utf8')
  assert(html.includes('data-game="' + id + '"'))
  for (const [, src] of html.matchAll(/(?:src|href)="(\/games\/[^"#?]*)/g))
    assert(existsSync('.' + src), src)
  const { g, r, draw } = play(id)
  for (let f = 0; f < 1200 && !g.done; f++) {
    g.t += 1 / 120
    r.tick?.(1 / 120)
    if (!(f % 60)) {
      draw()
      r.tap?.(180, 180)
    }
    if (f % 60 === 22) r.release?.()
    assert(Number.isFinite(g.score) && g.score >= 0, id)
  }
}
for (let seed = 1; seed <= 40; seed++) {
  const { r, g, draw } = play('coffee', seed)
  for (let n = 3; n <= 5; n++) {
    const cells = draw()
      .filter(([op, , , w]) => op === 'roundRect' && w === 295 / n - 5)
      .map(([, x, y, w]) => [x + w / 2, y + w / 2])
    const start = calls.find(([op, , , rad]) => op === 'ellipse' && rad === 19)
    const at = cells.findIndex(([x, y]) => x === start[1] && y === start[2])
    const cup = calls.find(([op, , , rad]) => op === 'ellipse' && rad === 15)
    const end = cells.findIndex(
      ([x, y]) => x === cup[1] && Math.abs(y - cup[2] - 9) < 0.01,
    )
    const star = calls.find(([op, t]) => op === 'fillText' && t === '★')
    const checkpoint = star
      ? cells.findIndex(([x, y]) => star[2] === x && star[3] === y)
      : -1
    const walk = (path) => {
      if (path.length === cells.length) return path
      const last = path.at(-1)
      for (const i of [last + 1, last - 1, last + n, last - n]) {
        if (
          i < 0 ||
          i >= n * n ||
          path.includes(i) ||
          (star &&
            (checkpoint === i) !== (path.length === Math.floor((n * n) / 2))) ||
          Math.abs((i % n) - (last % n)) +
            Math.abs(Math.floor(i / n) - Math.floor(last / n)) !==
            1 ||
          (i === end && path.length < n * n - 1)
        )
          continue
        const p = walk([...path, i])
        if (p) return p
      }
    }
    for (const i of walk([at]).slice(1)) r.tap(...cells[i])
    assert.equal(g.score, n - 2)
  }
  assert(g.done)
  const candy = play('candy', seed)
  for (let stage = 0; stage < 5; stage++) {
    const board = candy
      .draw()
      .filter(([op, , , w]) => op === 'ellipse' && w === 26)
      .reduce(
        (b, [, x, y]) => b | (1 << ((x - 69) / 74 + (4 * (y - 116)) / 74)),
        0,
      )
    assert(board)
    // Try a set of up to six toggles, including diagonal levels.
    const changes = Array.from({ length: 16 }, (_, i) => {
      let bits = 1 << i
      for (let j = 0; j < 16; j++) {
        const x = Math.abs((i % 4) - (j % 4)),
          y = Math.abs((i >> 2) - (j >> 2))
        if (stage % 2 ? x * y === 1 : x + y === 1) bits |= 1 << j
      }
      return bits
    })
    function solve(b, from, moves) {
      if (!b) return moves
      if (moves.length >= stage + 2) return
      for (let i = from; i < 16; i++) {
        const solution = solve(b ^ changes[i], i + 1, [...moves, i])
        if (solution) return solution
      }
    }
    for (const i of solve(board, 0, []))
      candy.r.tap(69 + (i % 4) * 74, 116 + (i >> 2) * 74)
    assert.equal(candy.g.score, stage + 1)
  }
  const pancake = play('pancake', seed)
  for (let n = 6; n > 1 && !pancake.g.done; n--) {
    const order = pancake
      .draw()
      .filter(([op, v]) => op === 'fillText' && typeof v === 'number')
      .map((x) => x[1])
    const i = order.indexOf(n)
    if (i === n - 1) continue
    if (i > 0) pancake.r.tap(180, 94 + i * 47)
    if (!pancake.g.done) pancake.r.tap(180, 94 + (n - 1) * 47)
  }
  assert(pancake.g.done)
  const bento = play('bento', seed)
  const price = bento
    .draw()
    .filter(([op, v]) => op === 'fillText' && String(v).includes('円'))
    .map(([, v]) => Number(v.match(/\d+/)[0]))
  const needed = Number(
    calls
      .find(([op, t]) => op === 'fillText' && t.includes?.('予算'))[1]
      .match(/(\d+)品/)[1],
  )
  const target = price.shift()
  price.shift()
  for (let mask = 1; mask < 512; mask++) {
    if (mask.toString(2).split('1').length - 1 !== needed) continue
    if (price.reduce((a, v, i) => a + ((mask >> i) & 1 ? v : 0), 0) !== target)
      continue
    for (let i = 0; i < 9; i++)
      if ((mask >> i) & 1)
        bento.r.tap(73 + (i % 3) * 107, 153 + Math.floor(i / 3) * 94)
    break
  }
  assert.equal(bento.g.score, 1)
  const dango = play('dango', seed)
  for (let i = 0; i < 100 && !dango.g.done; i++) {
    const n = dango
      .draw()
      .filter(([op, , , w]) => op === 'ellipse' && w === 21).length
    const count =
      (n -
        Number(
          calls.some(([op, t]) => op === 'fillText' && t === '最後で負け'),
        )) %
      4
    if (count > 0) dango.r.tap(70 + (count - 1) * 110, 365)
    dango.g.t += 2
    dango.r.tick()
  }
  assert.equal(dango.g.score, 5)
}
console.log('17 games and 40 seeds per puzzle passed')

const { createRun, verified, daySeed } = await import('../games/replay.js')
const day = '2026-12-22'
for (const [id] of catalog) {
  const run = createRun(id, daySeed(day, id))
  while (!run.end) {
    if (run.frame % 91 === 0) run.input(0, 70, 365)
    if (run.frame % 91 === 2) run.input(2)
    if (!run.end) run.step()
  }
  const record = { ...run.record(), day }
  assert(verified(id, record, day), id)
  for (const change of [
    { value: record.value + 1 },
    { value: -1 },
    { frame: record.frame - 1 },
    { frame: 1e10 },
    { seed: -1 },
    { seed: record.seed + 1 },
    { day: '2000-01-01' },
    { inputs: [[0, 0, -1, 10]] },
    { inputs: [[0, 2, 0, 0]] },
    {
      inputs: [
        [0, 0, 1, 1],
        [0, 2, 0, 0],
        [1, 0, 4, 5],
      ],
    },
    {
      inputs: [
        [0, 0, 50, 60],
        [1, 1, 800, 9],
      ],
    },
    { inputs: Array(8001).fill(null) },
  ]) {
    assert.equal(verified(id, { ...record, ...change }, day), null, id)
  }
}
console.log('17 replay checks and 204 invalid records passed')
const { placement } = await import('./ads.mjs')
const campaign = {
  name: 'テスト & テスト',
  url: 'https://example.org/',
  start: '2026-12-01',
  end: '2026-12-31',
}
assert.equal(placement({}), '')
assert.match(placement(campaign), /テスト &amp; テスト/)
assert.throws(() => placement({ ...campaign, end: '2026-12-00' }))
assert.throws(() => placement({ ...campaign, url: 'http://example.org/' }))
