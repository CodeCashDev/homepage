export const releases = ['duck', 'daruma', 'gummy']
export const photoGames = ['neko', 'ojigi', 'nigaoe']
export const isArcade = (id) => releases.includes(id)
export const isShort = (id) => isArcade(id) || photoGames.includes(id)
// Some archive games changed scoring units. Preserve earlier records without
// ever comparing yen with an item count.
export const premiere = (id) => isShort(id) || ['brake', 'haul', 'guard'].includes(id)
export const rulesFor = (id) =>
  isShort(id) ? 1 : id === 'guard' ? 8 : premiere(id) ? 7 : 5
// Guard 7 and 8 count stones. Replay earlier records with the original
// trajectories while keeping the same score history and challenge goals.
export const acceptsRules = (id, rules) =>
  rules === rulesFor(id) || (id === 'guard' && rules === 7)
export function recordKey(id, mode = 'free') {
  const prefix = mode === 'duel' ? 'duel' : mode === 'daily' ? 'daily' : 'best'
  const version = isShort(id) ? 1 : premiere(id) ? 7 : mode === 'duel' ? '' : 2
  return prefix + version + '.' + id
}
