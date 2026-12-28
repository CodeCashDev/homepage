// Scoring changed units for the 3 new games. Retain the original records
// without ever comparing yen with an item count.
export const premiere = (id) => ['brake', 'haul', 'guard'].includes(id)
export const rulesFor = (id) => (id === 'guard' ? 8 : premiere(id) ? 7 : 5)
// Guard 7 and 8 count stones. Replay earlier records with the original
// trajectories while keeping the same score history and challenge goals.
export const acceptsRules = (id, rules) =>
  rules === rulesFor(id) || (id === 'guard' && rules === 7)
export function recordKey(id, mode = 'free') {
  const prefix = mode === 'duel' ? 'duel' : mode === 'daily' ? 'daily' : 'best'
  const version = premiere(id) ? 7 : mode === 'duel' ? '' : 2
  return prefix + version + '.' + id
}
