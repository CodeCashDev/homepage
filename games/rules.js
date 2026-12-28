// Scoring changed units for the 3 new games. Retain the original records
// without ever comparing yen with an item count.
export const premiere = (id) => ['brake', 'haul', 'guard'].includes(id)
export const rulesFor = (id) => (premiere(id) ? 7 : 5)
export function recordKey(id, mode = 'free') {
  const prefix = mode === 'duel' ? 'duel' : mode === 'daily' ? 'daily' : 'best'
  const version = premiere(id) ? rulesFor(id) : mode === 'duel' ? '' : 2
  return prefix + version + '.' + id
}
