export const parts = ['左の目', '右の目', '鼻', '口', 'ほくろ']
export const memory = 360
export const limits = { left: 42, top: 128, right: 318, bottom: 396 }
// The print stores placements on a two-pixel grid, independent of screen size.
export function place(x, y) {
  return [
    Math.max(limits.left, Math.min(limits.right, 2 * Math.round(x / 2))),
    Math.max(limits.top, Math.min(limits.bottom, 2 * Math.round(y / 2))),
  ]
}
function report(face, dots) {
  if (dots.length !== parts.length) return
  const misses = face.goal.map(([x, y], i) => {
    const [u, v] = dots[i]
    return Math.round(Math.sqrt((x - u) ** 2 + (y - v) ** 2))
  })
  const score = misses.reduce(
    (sum, d) => sum + Math.max(0, 20 - Math.round(Math.max(d - 6, 0) / 3)),
    0,
  )
  const far = misses.indexOf(Math.max(...misses))
  const near = misses.indexOf(Math.min(...misses))
  const message =
    score === 100
      ? 'ご本人、登場！'
      : score >= 87
        ? 'ほとんど本人です'
        : dots[3][1] < dots[2][1]
          ? '口が鼻を追い越した'
          : dots[0][0] >= dots[1][0]
            ? '左右の目が入れ替わった'
            : score < 30
              ? 'どちらさまですか？'
              : misses[far] >= 47
                ? parts[far] + 'が旅に出ました'
                : score >= 73
                  ? '親戚にはいそう'
                  : '雰囲気だけはそっくり'
  return {
    score,
    face,
    dots,
    message,
    caption: message,
    intro: '3秒で顔を覚えられる？',
    detail:
      score === 100
        ? '5つともぴったり！'
        : '一番似てるのは' + parts[near] + '。最大のずれは' + misses[far] + 'px。',
    rows: [
      ['お手本', face.name],
      ['一番近い', parts[near]],
      ['最大のズレ', misses[far] + 'px'],
    ],
    print: dots.flat().map((n) => n / 2),
  }
}
export function nigaoe(g) {
  const style = g.int(4)
  const spread = 34 + g.int(33)
  const eyes = 193 + g.int(48)
  const flip = g.int(2) ? 1 : -1
  const face = {
    style,
    eyes: g.int(4),
    lips: g.int(4),
    nose: g.int(3),
    name: ['マダム花子', '伯爵ポール', 'ロックの哲', '喫茶店のママ'][style],
    goal: [
      place(180 - spread, eyes - 10 + g.int(21)),
      place(180 + spread, eyes - 10 + g.int(21)),
      place(157 + g.int(47), eyes + 29 + g.int(25)),
      place(147 + g.int(67), 305 + g.int(34)),
      place(180 + flip * (68 + g.int(26)), 251 + g.int(65)),
    ],
  }
  // Keep the reference legible. Only the player's portrait can have a
  // mouth on top of the nose or an eye underneath it.
  const [left, right, nose, mouth] = face.goal
  nose[1] = Math.max(nose[1], left[1] + 36, right[1] + 36)
  mouth[1] = Math.max(mouth[1], nose[1] + 44)
  const s = { face, dots: [], phase: 'look', ticks: 0, cursor: [180, 256] }
  function start() {
    s.phase = 'place'
    s.ticks = 0
    g.effect?.('paper')
  }
  function move(x, y) {
    if (!s.grab) return
    s.onPaper = y <= 416
    s.cursor = place(x, y - s.offset)
  }
  return {
    view: s,
    releaseAt: true,
    aimOnly: true,
    place,
    waiting: () => s.phase === 'place' && s.ticks >= 18,
    tap(x, y) {
      if (s.phase !== 'place' || y < 78) return
      s.grab = true
      s.offset = y > 412 ? 65 : 0
      move(x, y)
    },
    move,
    cancel() {
      s.grab = false
    },
    release() {
      if (!s.grab) return
      s.grab = false
      if (!s.onPaper) return
      s.dots.push(s.cursor)
      s.cursor = [180, 256]
      s.ticks = 0
      g.effect?.('stamp')
      if (s.dots.length === parts.length) {
        s.phase = 'reveal'
        s.report = { ...report(face, s.dots), focus: g.t + 0.95 }
        g.score = s.report.score
      }
    },
    tick() {
      s.ticks++
      if (s.phase === 'look' && s.ticks === memory) start()
      if (s.phase === 'reveal') {
        if (s.ticks % 18 === 0 && s.ticks <= 90) g.effect?.('stamp')
        if (s.ticks === 108) g.effect?.('paper')
        if (s.ticks === 282) g.finish(s.report.message)
      }
    },
    highlight: () => s.report?.detail ?? s.dots.length + 'か所を配置',
    fromPrint(bytes) {
      if (bytes.length !== 2 * parts.length) return
      const dots = parts.map((_, i) => [bytes[2 * i] * 2, bytes[2 * i + 1] * 2])
      if (
        dots.some(
          ([x, y]) =>
            x < limits.left ||
            x > limits.right ||
            y < limits.top ||
            y > limits.bottom,
        )
      )
        return
      return report(face, dots)
    },
  }
}
