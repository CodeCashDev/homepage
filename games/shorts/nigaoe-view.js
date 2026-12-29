import { bound, ink, paper, sceneFactory } from './ink.js'
import { parts, memory } from './nigaoe.js'
import { head, part, pencil, sheet, tape, mint, portrait } from './nigaoe-art.js'
function view(p, s, g, reduced) {
  const { at, text, box, oval, frame, line, path } = p
  const { ticks, dots, face } = s
  const i = dots.length
  const look = s.phase === 'look'
  const reveal = s.phase === 'reveal'
  const show = reveal && (ticks >= 108 || reduced)
  box(0, 0, 360, 540, mint)
  box(11, 76, 343, 346, pencil, 4)
  box(8, 72, 342, 346, paper, 3, pencil, 3)
  frame(9, 73, 340, 344, () => {
    at(9, 73, 1, 0, () => sheet(p, 341, 344))
    head(p, face)
    if (look) face.goal.forEach(([x, y], i) => part(p, face, i, x, y))
    else if (reveal)
      dots.forEach(([x, y], i) => {
        const age = ticks - (i + 1) * 18
        if (age >= 0 || reduced)
          part(p, face, i, x, y, reduced ? 1 : 1 + 0.5 * bound(1 - age / 10))
      })
    else {
      if (i && ticks < 17 && !reduced) {
        p.c.save()
        p.c.globalAlpha = bound((16 - ticks) / 11)
        part(p, face, i - 1, ...dots[i - 1])
        p.c.restore()
      }
      if (s.grab || s.keyboard) {
        const [x, y] = s.cursor
        oval(x, y, 34, 34, '#fff8cc9c', pencil, 1.4)
        part(p, face, i, x, y)
        if (i === 4) {
          line(x - 12, y, x - 25, y, ink, 2)
          line(x, y - 12, x, y - 25, ink, 2)
        }
      }
    }
  })
  tape(p, 38, 84, 0.87, -26)
  tape(p, 324, 408, 0.76, -31)
  text(
    look
      ? '顔を覚えて！'
      : show
        ? '完成！'
        : reveal
          ? 'どんな顔になった？'
          : '「' + parts[i] + '」を置こう',
    20,
    33,
    23,
    pencil,
    'yusei',
    244,
    'left',
  )
  if (look) {
    text(
      ((memory - ticks) / 120).toFixed(1) + '秒',
      341,
      33,
      20,
      ink,
      'dela',
      84,
      'right',
    )
    box(16, 58, 328, 6, '#359c80', 3)
    box(16, 58, (328 * (memory - ticks)) / memory, 6, '#fffadb', 3)
  } else if (!reveal) text(i + 1 + ' / 5', 337, 34, 24, pencil, 'outfit', 63, 'right')
  else if (show)
    text(s.report.score + '％', 337, 32, 25, pencil, 'dela', 142, 'right')
  if (reveal || look) {
    text(
      look ? face.name : show ? s.report.message : 'せーの…',
      180,
      457,
      22,
      pencil,
      'yusei',
      330,
    )
    text(
      look
        ? '目、鼻、口、ほくろの位置を覚えよう'
        : show
          ? 'お手本と見くらべよう'
          : 'まもなく完成',
      180,
      503,
      16,
      ink,
      'jp',
      328,
    )
    return
  }
  for (let k = 0; k < parts.length; k++) {
    const x = 44 + k * 68
    const now = k === i
    oval(
      x,
      463,
      now ? 30 : 25,
      now ? 30 : 25,
      k < i ? '#3c9d8c' : now ? '#ffe65a' : paper,
      pencil,
      now ? 3.6 : 2,
    )
    if (k < i) at(x, 463, 1, 0, () => path('M-9 0L-2 7L12 -9', null, paper, 4))
    else
      part(
        p,
        face,
        k,
        x,
        465,
        k === 4 ? 1 : (k === 3 && face.style === 1 ? 0.32 : 0.48) * (now ? 1.1 : 1),
      )
  }
  text(
    s.grab
      ? '離して決定！'
      : s.keyboard
        ? '矢印で移動　スペースで置く'
        : i === 0
          ? '画面の左の目をタップで配置'
          : '置いたパーツは最後に見えるよ',
    180,
    516,
    15,
    ink,
    'jp',
    326,
  )
}
export function print(p, report) {
  const { at, frame, text, box, path } = p
  box(0, 0, 600, 395, mint)
  for (let i = 0; i < 600; i += 24) p.line(i, 0, i, 395, '#298a7950', 1.2)
  for (let i = 0; i < 395; i += 24) p.line(0, i, 600, i, '#298a7950', 1.2)
  text('うろおぼえ似顔絵', 22, 31, 27, pencil, 'yusei', 339, 'left')
  text('そっくり度 ' + report.score + '％', 578, 29, 20, pencil, 'dela', 230, 'right')
  for (const side of [0, 1]) {
    at(side ? 441 : 156, 197, 0.76, side ? 3 : -3, () => {
      box(-171, -165, 350, 360, pencil)
      frame(-178, -172, 350, 360, () => {
        at(-178, -172, 1, 0, () => sheet(p, 350, 360))
        at(-182, -244, 1, 0, () =>
          portrait(p, report.face, side ? report.dots : report.face.goal),
        )
      })
      box(-178, -172, 350, 360, null, 0, pencil, 3)
      tape(p, 0, -170, 1.2, -4)
      box(-169, 133, 122, 46, '#fffaf2', 1, pencil, 2)
      text(side ? 'あなた' : 'お手本', -108, 154, 26, pencil, 'yusei', 109)
    })
  }
  at(301, 211, 1.05, -6, () =>
    path('M-26 -9H0V-24L30 0L0 23V8H-26Z', '#ffed44', pencil, 3),
  )
  text(report.message, 301, 369, 26, pencil, 'yusei', 530)
}
export const createView = sceneFactory(view, print)
