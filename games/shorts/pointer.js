// The same release coordinate is used for a click, a slow drag, a tap or
// keyboard confirmation. Pointer speed and host display rate never enter the score.
export const fieldHeight = 384
export const constrain = (value, min, max) => Math.max(min, Math.min(max, value))
export function aim(s, action, press) {
  return {
    immediate: true,
    releaseAt: true,
    aimOnly: true,
    tap(x, y) {
      // Mid-flight jumps and fast-forward are timing inputs. Consume them
      // on press so a late release cannot affect the next turn.
      s.pressed = press?.() ? null : [x, y]
    },
    move(x, y) {
      if (s.pressed) s.pressed = [x, y]
    },
    cancel() {
      s.pressed = null
    },
    release() {
      const point = s.pressed
      s.pressed = null
      if (point) action(...point)
    },
  }
}
export function pulse(s, time, kind, x, y, value, tone) {
  s.effects.push({ time, kind, x, y, value, tone })
  if (s.effects.length > 75) s.effects.splice(0, s.effects.length - 75)
}
