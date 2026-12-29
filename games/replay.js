// Replay exactly the same ticks and integer inputs for play and record verification.
import { games } from './games.js?v=11'
import { fieldHeight } from './shorts/pointer.js'
import { premiere, rulesFor, acceptsRules, isArcade } from './rules.js?v=11'
export { premiere }
export const hz = 120
const maxTicks = (id) => hz * (id === 'yoidama' ? 900 : 180),
  maxInputs = 8000
const uint = (v, max) => Number.isInteger(v) && v >= 0 && v <= max
export const daySeed = (day, id) =>
  [...(day + id)].reduce((s, l) => (s * 31 + l.charCodeAt(0)) >>> 0, 1)
export function createRun(
  id,
  seed,
  beep = () => {},
  watch = false,
  rules = rulesFor(id),
) {
  const height = isArcade(id)
    ? fieldHeight
    : id === 'yoidama' || premiere(id)
      ? 540
      : 420
  const legacy = rules === null
  let s = seed,
    frame = 0,
    held = false,
    last = -10,
    moved = -1,
    end = null
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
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
    watch,
    legacy,
    rules,
    finish: (message = 'タイムアップ！') => {
      end ??= message
    },
  }
  const round = games[id](g)
  const limit = Math.min(maxTicks(id), (round.limit ?? 900) * hz)
  const inputs = []
  function step() {
    if (end) return
    g.t = ++frame / hz
    round.tick?.(1 / hz)
    if (frame >= limit) g.finish()
  }
  function input(type, x = 0, y = 0) {
    if (end || !uint(x, 360) || !uint(y, height) || inputs.length >= maxInputs)
      return false
    if (type === 0 && !held && (round.immediate || frame - last >= 5)) {
      last = frame
      held = true
      round.tap?.(x, y)
    } else if (
      type === 1 &&
      held &&
      round.move &&
      (id === 'yoidama' || round.aimOnly || frame - moved >= 3)
    ) {
      // Only the final aiming position affects a drop. Keep the release pixel
      // even when the last pointermove happened on this same simulation tick.
      if ((id === 'yoidama' || round.aimOnly) && inputs.at(-1)?.[1] === 1)
        inputs.pop()
      moved = frame
      round.move(x, y)
    } else if (
      type === 4 &&
      !held &&
      round.bank &&
      x === 0 &&
      y === 0 &&
      !round.view.stop &&
      round.view.turn > 0
    ) {
      round.bank()
    } else if (type === 3 && held && round.cancel && x === 0 && y === 0) {
      held = false
      round.cancel()
    } else if (
      type === 5 &&
      held &&
      (round.releaseAt || id === 'guard' || id === 'coffee')
    ) {
      // Capture the final contact point without dropping short swipes that
      // begin and end between two sampled moves.
      held = false
      round.move(x, y)
      round.release()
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
    get canPress() {
      return !!round.immediate || frame - last >= 5
    },
    get hasInput() {
      return inputs.length > 0
    },
    get end() {
      return end
    },
    record: () => ({
      id,
      seed,
      frame,
      inputs,
      value: g.score,
      ...(legacy ? {} : { rules }),
    }),
  }
}
function playback(id, record, day) {
  if (
    !record ||
    id !== record.id ||
    !Object.hasOwn(games, id) ||
    !uint(record.frame, maxTicks(id)) ||
    !uint(record.seed, 0xffffffff) ||
    !uint(record.value, 1e7) ||
    !Array.isArray(record.inputs) ||
    record.inputs.length > maxInputs ||
    (day && (record.day !== day || record.seed !== daySeed(day, id)))
  )
    return null
  if (!acceptsRules(id, record.rules) && (premiere(id) || record.rules !== undefined))
    return null
  const run = createRun(id, record.seed, undefined, false, record.rules ?? null)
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
  if (!advance(record.frame) || run.g.score !== record.value) return null
  return run
}
export function verified(id, record, day) {
  return playback(id, record, day)?.end ? record : null
}
// The catalog, game intro and retry button often ask for the same record.
// Cache only a verified number. A changed input or new day requires a full replay.
const scores = new Map()
export function savedScore(id, record, day = null) {
  if (!record) return null
  const key = id + (day ? '#daily' : '#free')
  const raw = JSON.stringify(record)
  const prev = scores.get(key)
  if (prev?.raw === raw && prev.day === day) return prev.result
  const result = verified(id, record, day)
    ? Object.freeze({ value: record.value })
    : null
  scores.set(key, { raw, day, result })
  return result
}
export function continueRun(record, day) {
  const run = playback('yoidama', record, day)
  if (!run || run.end || run.round.view.stop || !run.round.view.turn) return null
  run.input(3)
  run.g.watch = true
  return run
}
