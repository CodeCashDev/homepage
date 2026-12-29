import { finished, pitchFor, plate, unit, clamp, mix } from './league.js'
import { swing, take } from './batting.js'
import { bank } from './career.js'

export const swingTime = 92
export const impactStop = 57
export const active = (s) => !['ready', 'result'].includes(s.phase)

export function session(profile) {
  const over = finished(profile.round)
  return {
    phase: over ? 'result' : 'ready',
    clock: 0,
    start: 0,
    elapsed: 0,
    profile,
    pitch: null,
    aim: { x: plate.x, y: plate.y },
    last: null,
    previous: null,
    gain: 0,
    events: [],
    nextCue: false,
    wait: false,
    serial: 0,
    log: [],
  }
}
const signal = (s, type) => s.events.push({ type, at: s.clock })
function transition(s, phase) {
  s.start = s.clock
  s.elapsed = 0
  s.phase = phase
  s.serial++
}
export function pointAt(s, x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return
  s.aim = {
    x: clamp(x, plate.x - plate.w / 2, plate.x + plate.w / 2),
    y: clamp(y, plate.y - plate.h / 2, plate.y + plate.h / 2),
  }
  if (s.phase !== 'pitch' && s.phase !== 'windup') return
  // Coalesce pointer events within a frame, keeping only this pitch in memory.
  const time = s.phase === 'windup' ? s.elapsed - s.pitch.windup : s.elapsed
  const last = s.trail.at(-1)
  if (time - last.time < 16) last.point = s.aim
  else s.trail.push({ time, point: s.aim })
}

export function pitch(s) {
  const { profile } = s
  if (finished(profile.round)) return false
  s.pitch = pitchFor(profile.round, profile.levels)
  s.nextCue = false
  s.trail = [{ time: -s.pitch.windup, point: s.aim }]
  s.wait = false
  transition(s, 'windup')
  signal(s, 'windup')
  return true
}

function resolve(s, hit) {
  s.last = hit
  s.previous = s.profile.round
  s.gain = bank(s.profile, hit)
  s.log.push({
    hit,
    pitch: s.pitch,
    aim: s.aim,
    trail: s.trail,
    levels: { ...s.profile.levels },
    gain: s.gain,
    round: s.profile.round,
    number: s.profile.round.index,
  })
  if (s.log.length > 12) s.log.shift()
  signal(s, 'bank')
  s.atSwing = s.clock
  s.missed = hit.result === 'miss' || hit.result === 'take'
  if (hit.result !== 'take') signal(s, 'swish')
  if (hit.result === 'take') {
    transition(s, 'reaction')
    signal(s, 'miss')
  } else transition(s, 'swing')
}
export function hit(s) {
  if (s.phase !== 'pitch') return false
  resolve(s, swing(s.pitch, s.aim, s.elapsed - s.pitch.duration))
  return true
}

export function travelTime(last) {
  return clamp(775 + last.distance * 4.5, 815, 1570)
}
function complete(s) {
  if (finished(s.profile.round)) {
    transition(s, 'result')
    signal(s, 'result')
    return
  }
  // A player who stepped away should not lose a whole match to timeouts.
  if (s.profile.round.noSwing >= 2) {
    s.wait = true
    transition(s, 'ready')
    return
  }
  pitch(s)
}
export function skip(s) {
  if (
    (s.phase === 'reaction' && s.elapsed > 145) ||
    (s.phase === 'travel' && s.elapsed > 325)
  ) {
    complete(s)
    return true
  }
  return false
}
export function tick(s, ms) {
  if (!Number.isFinite(ms) || ms < 0) return
  s.clock += ms
  s.elapsed = s.clock - s.start
  const { elapsed: t, pitch: p } = s
  switch (s.phase) {
    case 'windup':
      if (t >= p.windup) {
        transition(s, 'pitch')
        signal(s, 'release')
      }
      break
    case 'pitch':
      if (t >= p.duration - 170 && !s.nextCue) {
        s.nextCue = true
        signal(s, 'cue')
      }
      if (t > p.duration + p.ability.time) resolve(s, take(p))
      break
    case 'swing':
      if (t < swingTime) return
      if (s.missed) {
        transition(s, 'reaction')
        signal(s, 'miss')
      } else {
        transition(s, 'impact')
        signal(s, 'crack')
      }
      break
    case 'impact':
      if (t >= impactStop) {
        transition(s, 'travel')
        signal(s, 'launch')
      }
      break
    case 'travel':
      if (t >= travelTime(s.last)) {
        transition(s, 'reaction')
        signal(s, s.last.result)
      }
      break
    case 'reaction': {
      const hold = s.last.result === 'hr' ? 1090 : s.last.result === 'fair' ? 975 : 885
      if (t >= hold) complete(s)
    }
  }
}

// Flight is evaluated at real input time rather than polling the last
// painted frame. Near contact the depth projection eases into the plate.
export function ballTime(s) {
  const p = s.pitch
  let delta = s.elapsed - p.duration
  if (s.phase === 'swing') {
    const weight = unit(s.elapsed / swingTime)
    delta = s.missed ? s.last.delta + s.elapsed : mix(s.last.delta, 0, weight)
  }
  if (s.phase === 'reaction' && s.missed)
    delta = (s.last.delta ?? p.ability.time) + s.clock - s.atSwing
  if (s.phase === 'impact') delta = 0
  if (delta > 0) delta = delta < 135 ? delta * 0.22 : 29.7 + (delta - 135) * 2.5
  return 1 + delta / p.duration
}

export function feedback(s) {
  if (!s.last) return ''
  const r = s.profile.round
  if (s.last.result === 'hr') return r.streak >= 2 ? r.streak + '連発！' : ''
  if (s.last.result === 'foul') return s.last.direction < 0 ? '左に切れた' : '右に切れた'
  if (s.last.result === 'take') return '見送り'
  if (s.last.reason === 'early' || s.last.reason === 'late')
    return (Math.abs(s.last.delta) / 1000).toFixed(2) + ' 秒'
  return ''
}
