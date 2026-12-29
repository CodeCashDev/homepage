import { aim, pulse } from './pointer.js'

export const cols = 7
export const spacing = 45
export const flavours = 4
export const moves = 5
const cells = cols * cols
const jackpot = 15
const maxScore = (cells * moves * 10 * jackpot * (jackpot + 1)) / 2
export const center = (i) => [
  45 + (i % cols) * spacing,
  74 + Math.floor(i / cols) * spacing,
]
export function tileAt(x, y) {
  const col = Math.round((x - 45) / spacing),
    row = Math.round((y - 74) / spacing)
  if (col < 0 || col >= cols || row < 0 || row >= cols) return -1
  return row * cols + col
}
const neighbors = Array.from({ length: cells }, (_, i) =>
  [
    i - cols,
    i + cols,
    i % cols ? i - 1 : -1,
    i % cols === cols - 1 ? -1 : i + 1,
  ].filter((v) => v >= 0 && v < cells),
)

export function group(board, index, seen = new Set()) {
  const colour = board[index]
  if (colour == null) return []
  const connected = [index]
  seen.add(index)
  for (const i of connected) {
    for (const j of neighbors[i]) {
      if (board[j] !== colour || seen.has(j)) continue
      connected.push(j)
      seen.add(j)
    }
  }
  return connected
}
function cascade(board) {
  const seen = new Set(),
    clear = []
  for (let i = 0; i < cells; i++) {
    if (seen.has(i) || board[i] == null) continue
    const batch = group(board, i, seen)
    if (batch.length >= 4) clear.push(...batch)
  }
  return clear
}
// Simulate gravity with no new pieces to show an honest chain preview. A
// surprise from above may add more, but a predicted match always happens.
function drop(board, batch, refill) {
  const next = Array(cells).fill(null),
    distance = Array(cells).fill(0)
  const removed = new Set(batch)
  for (let col = 0; col < cols; col++) {
    let fall = 0
    for (let i = cells - cols + col; i >= 0; i -= cols) {
      if (removed.has(i)) {
        fall++
        continue
      }
      next[i + fall * cols] = board[i]
      distance[i + fall * cols] = fall
    }
    if (refill) {
      for (let i = 0; i < fall; i++) {
        const index = col + i * cols
        next[index] = refill(next, index)
        distance[index] = fall
      }
    }
  }
  return { next, distance }
}
export function preview(board, x, y) {
  const batch = group(board, tileAt(x, y))
  const second = batch.length ? cascade(drop(board, batch).next) : []
  return { batch, second }
}
function deal(g) {
  const board = []
  // Avoid clearing the new board without a move. There are at most two
  // colours next to a new cell, so this always has a legal choice.
  for (let i = 0; i < cells; i++) {
    let candidate = g.int(flavours)
    for (let k = 0; k < flavours; k++) {
      board[i] = candidate
      if (group(board, i).length < 4) break
      candidate = (candidate + 1) % flavours
    }
  }
  return board
}
function opening(g) {
  let board, home
  for (let attempt = 0; attempt < 8; attempt++) {
    board = deal(g)
    let best = 0
    const seen = new Set()
    for (let i = cells - 1; i >= cols; i--) {
      if (seen.has(i)) continue
      const batch = group(board, i, seen)
      const bonus = cascade(drop(board, batch).next).length
      if (bonus + batch.length <= best) continue
      best = bonus + batch.length
      home = center(i)
    }
    if (best > 3) break
  }
  return { board, home }
}
function receipt(score, popped, best, biggest, colour) {
  const message =
    best >= jackpot
      ? '店じまい！ 全部売れた！'
      : best >= 9
        ? 'グミの大洪水'
        : best >= 6
          ? 'おやつが止まらない！'
          : best >= 4
            ? 'ひとくちで一袋。'
            : best >= 2
              ? 'こっそり、つまみ食い'
              : 'ひと粒ずつ大事に食べた'
  return {
    score,
    popped,
    best,
    biggest,
    colour,
    message,
    caption: message,
    intro: '5手でどこまで連鎖する？',
    detail: popped + '粒　最大' + best + '連鎖　一度に' + biggest + '粒',
    rows: [
      ['食べた数', popped + '粒'],
      ['最大連鎖', best + '連鎖'],
      ['ひとくち', biggest + '粒'],
    ],
    print: [
      score >> 16,
      (score >> 8) & 255,
      score & 255,
      popped >> 8,
      popped & 255,
      best,
      biggest,
      colour,
      0,
      0,
    ],
  }
}
export function gummy(g) {
  const s = {
    ...opening(g),
    phase: 'ready',
    effects: [],
    distance: [],
    left: moves,
    best: 0,
    chain: 0,
    biggest: 0,
    popped: 0,
    colour: 0,
    timer: 0,
    indicator: '4つつながると連鎖！',
  }
  function pop(batch) {
    s.chain++
    if (s.chain === jackpot) batch = Array.from({ length: cells }, (_, i) => i)
    if (s.chain > s.best) {
      s.best = s.chain
      s.focus = g.t
      s.colour = s.board[batch[0]]
    }
    s.popped += batch.length
    s.biggest = Math.max(s.biggest, batch.length)
    const gain = batch.length * s.chain * 10
    g.score += gain
    let x = 0,
      y = 0
    for (const index of batch) {
      const [u, v] = center(index)
      x += u
      y += v
      pulse(s, g.t, 'juice', u, v, s.chain, s.board[index])
    }
    pulse(s, g.t, 'chain', x / batch.length, y / batch.length, gain, s.chain)
    g.effect?.('gummy', Math.min(1, 0.58 + s.chain * 0.085))
    s.indicator = s.chain === 1 ? 'ぷちっ！' : s.chain + '連鎖！'
    const { next, distance } = drop(s.board, batch, (board, index) => {
      const candidate = g.int(flavours)
      // Let the opening cascades run freely. Later refills are less likely
      // to auto-clear, so the next hand depends on the player's setup.
      if (s.chain < 3 || !neighbors[index].some((i) => board[i] === candidate))
        return candidate
      return (candidate + 1 + g.int(flavours - 1)) % flavours
    })
    s.board = s.chain === jackpot ? deal(g) : next
    s.distance = distance
    s.timer = 0
    s.duration = 23 + Math.max(...distance) * 3
    s.phase = 'drop'
  }
  function settle() {
    const more = cascade(s.board)
    if (more.length) {
      pop(more)
      return
    }
    s.timer = 0
    s.distance = []
    if (s.left) {
      s.phase = 'ready'
      s.indicator = 'あと' + s.left + '手'
      return
    }
    s.phase = 'end'
    s.report = {
      ...receipt(g.score, s.popped, s.best, s.biggest, s.colour),
      focus: s.focus,
    }
    s.indicator = s.report.message
  }
  function choose(x, y) {
    if (s.phase !== 'ready') return
    const batch = group(s.board, tileAt(x, y))
    if (!batch.length) {
      pulse(s, g.t, 'miss', 180, 193)
      return
    }
    s.fast = false
    s.chain = 0
    s.left--
    pop(batch)
  }
  return {
    view: s,
    ...aim(s, choose, () => {
      if (s.phase === 'drop') s.fast = true
      return s.phase !== 'ready'
    }),
    waiting: () => s.phase === 'ready' && !s.effects.length,
    tick() {
      s.effects = s.effects.filter((e) => g.t - e.time < 0.52)
      if (s.phase === 'drop') {
        s.timer += s.fast ? 4 : 1
        if (s.timer >= s.duration) settle()
      } else if (s.phase === 'end' && ++s.timer >= 68) g.finish(s.report.message)
    },
    highlight: () => s.report?.detail ?? s.best + '連鎖',
    fromPrint(bytes) {
      if (bytes.length !== 10) return
      const [h, m, l, a, b, best, biggest, colour, c, d] = bytes
      const score = h * 65536 + m * 256 + l,
        popped = a * 256 + b
      if (
        best < 1 ||
        best > jackpot ||
        !biggest ||
        biggest > cells ||
        colour >= flavours ||
        c ||
        d
      )
        return
      if (
        popped < moves + (best - 1) * 4 ||
        popped < biggest ||
        popped > biggest * best * moves
      )
        return
      if (
        score % 10 ||
        score < popped * 10 ||
        score > popped * best * 10 ||
        score > maxScore
      )
        return
      return receipt(score, popped, best, biggest, colour)
    },
  }
}
