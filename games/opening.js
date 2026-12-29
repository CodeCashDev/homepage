// A hands-on first move. Freeze at a playable moment, then feed the original
// input to the normal simulation. No synthetic tap, extra life or free move.
const pauseAt = {
  neon: 131,
  pudding: 155,
  taiyaki: 125,
  popcorn: 54,
  yoidama: 0,
  soda: 0,
  toast: 0,
  dango: 0,
  coffee: 0,
  pancake: 0,
  bento: 0,
  candy: 0,
  cake: 0,
}
export function waitingForPlayer(id, run) {
  // Never freeze within the tap debounce window after a cancelled gesture.
  if (run.round.waiting) return run.canPress && run.round.waiting()
  return !run.hasInput && run.frame >= pauseAt[id]
}
export function firstAction(id, c, g) {
  if (!g.prompt) return
  const pulse = g.reduced ? 0.5 : (g.uiTime * 1.4) % 1
  const arrow = (x, y, angle) => {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.strokeStyle = '#152437'
    c.lineWidth = 9
    c.beginPath()
    c.moveTo(-13, 12)
    c.lineTo(0, 0)
    c.lineTo(13, 12)
    c.stroke()
    c.strokeStyle = '#ffed9f'
    c.lineWidth = 5
    c.stroke()
    c.restore()
  }
  const callout = (message, y) => {
    c.fillStyle = '#0d1824ed'
    const w = message.length * 16 + 48
    c.beginPath()
    c.roundRect(180 - w / 2, y - 21, w, 42, 7)
    c.fill()
    c.font = '750 16px jp,sans-serif'
    c.fillStyle = '#fff9ec'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(message, 180, y)
  }
  if (id === 'pudding') {
    callout('今タップでジャンプ！', 112)
    c.save()
    c.beginPath()
    c.setLineDash([4, 7])
    c.moveTo(95, 278)
    c.quadraticCurveTo(167, 106, 251, 268)
    c.strokeStyle = '#fffad6dd'
    c.lineWidth = 2.6
    c.stroke()
    c.restore()
    arrow(118, 221 - 6 * pulse, 0.42)
  } else if (id === 'neon') {
    callout('タップで上に逃げよう', 90)
    for (let i = 0; i < 3; i++) arrow(79, 211 + 22 * i - 8 * pulse, 0)
  } else if (id === 'popcorn' || id === 'taiyaki') {
    const y = id === 'taiyaki' ? 338 : 376
    for (let i = 0; i < 2; i++)
      arrow(180 + (2 * i - 1) * (65 + pulse * 11), y, i ? Math.PI / 2 : -Math.PI / 2)
    callout(
      id === 'taiyaki' ? '指を左右に動かそう' : '左右に動かしてスタート',
      id === 'taiyaki' ? 47 : 254,
    )
  }
}
