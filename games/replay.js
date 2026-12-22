// Replay exactly the same ticks and integer inputs for play and record verification.
import { games } from './games.js?v=2'
export const hz = 120
const maxTicks = hz * 180,
  maxInputs = 8000
const uint = (v, max) => Number.isInteger(v) && v >= 0 && v <= max
export const daySeed = (day, id) =>
  [...(day + id)].reduce((s, l) => (s * 31 + l.charCodeAt(0)) >>> 0, 1)
export function createRun(id, seed, beep = () => {}) {
  let s = seed,
    frame = 0,
    held = false,
    last = -10,
    moved = -1,
    end = null
  const random = () =>
    (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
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
    random,
    int,
    shuffle,
    beep,
    finish: (message = 'タイムアップ！') => {
      end ??= message
    },
  }
  const round = games[id](g)
  const limit = Math.min(maxTicks, (round.limit ?? 180) * hz)
  const inputs = []
  function step() {
    if (end) return
    g.t = ++frame / hz
    round.tick?.(1 / hz)
    if (frame >= limit) g.finish()
  }
  function input(type, x = 0, y = 0) {
    if (end || !uint(x, 360) || !uint(y, 420) || inputs.length >= maxInputs)
      return false
    if (type === 0 && !held && frame - last >= 5) {
      last = frame
      held = true
      round.tap?.(x, y)
    } else if (type === 1 && held && round.move && frame - moved >= 3) {
      moved = frame
      round.move(x, y)
    } else if (type === 2 && held && x === 0 && y === 0) {
      held = false
      round.release?.()
    } else return false
    inputs.push([frame, type, x, y])
    return true
  }
  return {
    g,
    round,
    step,
    input,
    get frame() {
      return frame
    },
    get end() {
      return end
    },
    record: () => ({ id, seed, frame, inputs, value: g.score }),
  }
}
export function verified(id, record, day) {
  if (
    !record ||
    id !== record.id ||
    !Object.hasOwn(games, id) ||
    !uint(record.frame, maxTicks) ||
    !uint(record.seed, 0xffffffff) ||
    !uint(record.value, 1e7) ||
    !Array.isArray(record.inputs) ||
    record.inputs.length > maxInputs ||
    (day && (record.day !== day || record.seed !== daySeed(day, id)))
  )
    return null
  const run = createRun(id, record.seed)
  const advance = (f) => {
    while (run.frame < f && !run.end) run.step()
    return run.frame === f
  }
  for (const e of record.inputs) {
    if (
      !Array.isArray(e) ||
      e.length !== 4 ||
      !uint(e[0], record.frame) ||
      !advance(e[0]) ||
      !run.input(e[1], e[2], e[3])
    )
      return null
  }
  if (!advance(record.frame) || !run.end || run.g.score !== record.value)
    return null
  return record
}
