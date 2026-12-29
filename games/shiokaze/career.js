import {
  allStars,
  baseStats,
  cleared,
  finished,
  newRound,
  price,
  rivals,
  statLimit,
  stats,
} from './league.js'
import { score } from './batting.js'
export const SAVE_KEY = 'codetas.shiokaze.v1'
const cap = 999999999
const emptyRecord = () => ({ homers: 0, longest: 0, played: 0, clears: 0 })
export function fresh(seed = 1) {
  return {
    version: 1,
    levels: baseStats(),
    earned: 0,
    balls: 0,
    homers: 0,
    longest: 0,
    sound: true,
    records: Array.from({ length: allStars + 1 }, emptyRecord),
    round: newRound(0, seed),
  }
}
export function unlocked(profile) {
  const i = profile.records.slice(0, allStars).findIndex((r) => !r.clears)
  return i < 0 ? allStars : i
}
export function spent(levels) {
  let amount = 0
  for (const { key } of stats) for (let n = 0; n < levels[key]; n++) amount += price(n)
  return amount
}
export const wallet = (p) => p.earned - spent(p.levels)
export function buy(p, key) {
  if (!stats.some((s) => s.key === key)) return false
  const n = p.levels[key]
  if (n >= statLimit || wallet(p) < price(n)) return false
  p.levels[key]++
  return true
}
export function begin(p, stage, seed) {
  if (!Number.isInteger(stage) || stage < 0 || stage > unlocked(p)) return false
  p.round = newRound(stage, seed)
  return true
}

// Award points as soon as a pitch is decided. Reloading, replaying the
// animation or leaving a match must never duplicate or erase that pitch.
export function bank(profile, hit) {
  const prior = profile.round
  const record = profile.records[prior.stage]
  const r = score(prior, hit, record.clears === 0)
  const gain = r.earned - prior.earned
  profile.round = r
  profile.earned = Math.min(cap, profile.earned + gain)
  profile.balls++
  profile.homers += Number(hit.result === 'hr')
  profile.longest = Math.max(profile.longest, r.longest)
  record.longest = Math.max(record.longest, r.longest)
  record.homers = Math.max(record.homers, r.homers)
  if (finished(r)) {
    record.played++
    if (cleared(r)) record.clears++
  }
  return gain
}

const integer = (x, max = cap) => Number.isSafeInteger(x) && x >= 0 && x <= max
const validRecord = (v, i) =>
  v &&
  integer(v.played) &&
  integer(v.clears, v.played) &&
  integer(v.homers, rivals[i]?.count ?? cap) &&
  integer(v.longest, 300)
function validRound(r, stage, balls) {
  if (!r || !integer(r.stage, stage) || !integer(r.seed, 0xffffffff)) return false
  const normal = r.stage < allStars
  const fields = [
    'index',
    'homers',
    'hits',
    'longest',
    'outs',
    'combo',
    'streak',
    'short',
    'early',
    'late',
    'missed',
    'noSwing',
    'earned',
    'bonus',
  ]
  if (fields.some((k) => !integer(r[k]))) return false
  if (
    r.index > balls ||
    r.homers + r.outs !== r.index ||
    r.hits > r.index ||
    r.homers > r.hits ||
    r.longest > 300 ||
    r.noSwing > r.outs ||
    r.streak > r.combo ||
    r.combo > r.homers ||
    r.short + r.early + r.late + r.missed !== r.outs
  )
    return false
  if (normal ? r.index > rivals[r.stage].count : r.outs > 3) return false
  return (
    Array.isArray(r.history) &&
    r.history.length === Math.min(12, r.index) &&
    r.history.every((v) => ['take', 'miss', 'foul', 'fair', 'hr'].includes(v))
  )
}

export function decode(text) {
  if (typeof text !== 'string' || text.length > 32768) return null
  try {
    const p = JSON.parse(text)
    if (
      !p ||
      p.version !== 1 ||
      typeof p.sound !== 'boolean' ||
      !integer(p.earned) ||
      !integer(p.balls) ||
      !integer(p.homers, p.balls) ||
      !integer(p.longest, 300) ||
      !p.levels ||
      !stats.every(({ key }) => integer(p.levels[key], statLimit)) ||
      wallet(p) < 0 ||
      !Array.isArray(p.records) ||
      p.records.length !== allStars + 1 ||
      !p.records.every(validRecord) ||
      !validRound(p.round, unlocked(p), p.balls)
    )
      return null
    return p
  } catch {
    return null
  }
}

export function load(seed) {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (raw === null) return { profile: fresh(seed), mode: 'local' }
    const profile = decode(raw)
    if (profile) return { profile, mode: 'local' }
    // Do not overwrite a damaged save before the player can restore it.
    return { profile: fresh(seed), mode: 'invalid' }
  } catch {
    return { profile: fresh(seed), mode: 'memory' }
  }
}
export function persist(state) {
  if (state.mode === 'invalid') return false
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state.profile))
    state.mode = 'local'
    return true
  } catch {
    state.mode = 'memory'
    return false
  }
}
