import { bound, burst, flash, ink, paper, rad, sceneFactory } from './ink.js'
import { conference, microphone, president, pressPhoto, wig } from './ojigi-art.js'
import { duration } from './ojigi.js'
const navy = '#11234e'
const gold = '#ffda39'
const scarlet = '#d9211c'
function gauge(p, target, angle) {
  const { c, line, at, path } = p
  c.save()
  for (const [radius, start, end, color, width] of [
    [194, -92, 15, navy, 23],
    [194, -92, 15, '#f9f7ea', 17],
    [194, target - 99, target - 81, '#45dc82', 16],
  ]) {
    c.beginPath()
    c.arc(0, 0, radius, start * rad, end * rad)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
  for (let i = 0; i <= 105; i += 5)
    at(0, 0, 1, i, () =>
      line(0, -200, 0, i % 15 ? -197 : -191, ink, i % 15 ? 1.5 : 2.4),
    )
  c.setLineDash([7, 5])
  at(0, 0, 1, target, () => {
    line(0, -38, 0, -184, navy, 6)
    line(0, -38, 0, -184, '#72fd92', 3)
  })
  c.setLineDash([])
  at(0, 0, 1, target, () => line(0, -205, 0, -183, ink, 2.5))
  at(0, 0, 1, Math.min(107, angle), () =>
    path('M0 -193L11 -166H-11Z', '#fb3b25', ink, 3),
  )
  c.restore()
}
function view(p, s, g, reduced) {
  const { box, at, line, text, frame } = p
  const { ticks, phase, shots, angle, spin, event } = s
  const after = phase === 'photo'
  const ready = phase === 'ready'
  const hit = !s.flips && Math.abs(Math.round(angle) - event.target) <= 5
  const time = Math.ceil((duration - ticks) / 12)
  const shot = shots.at(-1)
  box(0, 0, 360, 540, paper)
  frame(0, 82, 360, 305, () => {
    at(0, 82, 1, 0, () => conference(p, 360, 313))
    if (spin && !reduced) burst(p, 162, 242, 290, '#fffbebda', 41)
    const arc = spin ? Math.sin((spin / 69) * Math.PI) : 0
    at(103, 312, 1, 0, () => {
      if (!spin) gauge(p, event.target, angle)
      at(80 * arc, -87 * arc, 0.91 - 0.2 * arc, 0, () => {
        president(p, angle, s.flips > 0, reduced ? 0 : s.kick / 10, spin)
      })
    })
    if (s.hair >= 0 && s.hair < 106 && !reduced) {
      const t = s.hair / 106
      at(201 + 190 * t, 290 - 667 * t + 715 * t * t, 0.86, t * 405, () => wig(p))
    }
    microphone(p, 300, 371, 0.9, -35, '#db2e40')
    microphone(p, 35, 328, 1.08, 19, '#3162bb')
    microphone(p, 181, 380, 1.19, -20, navy)
    box(0, 379, 360, 18, '#794b37', 1, ink, 3)
    if (!after) {
      box(256, 96, 93, 44, time <= 10 ? scarlet : navy, 3, paper, 2)
      text(
        ready ? '3.0秒' : (time / 10).toFixed(1) + '秒',
        302.5,
        116,
        23,
        paper,
        'jp',
        85,
      )
      box(258, 133, (89 * time) / 30, 4, gold)
      if (spin || (s.flips && !ready)) {
        at(126, 146, 1, -7, () => {
          box(-78, -22, 156, 44, scarlet, 1, paper, 3)
          text(s.flips + '回転！', 0, -2, 27, paper, 'dela')
        })
      }
    } else {
      at(
        180,
        angle >= 53 && angle < 248 ? 139 : 312,
        reduced ? 1 : 1 + 0.2 * bound(1 - ticks / 21),
        -6,
        () => {
          box(-144, -27, 288, 56, paper, 1, scarlet, 4)
          text(
            shot.caption + '　' + shot.score + '点',
            0,
            0,
            25,
            scarlet,
            'yuji',
            263,
          )
        },
      )
    }
    flash(p, after ? ticks : 30, reduced)
  })
  // The TV caption and camera stay fixed even when the executive spins.
  box(0, 0, 360, 36, navy)
  box(0, 0, 106, 36, scarlet)
  text('● 生中継', 53, 18, 16, 'white', 'jp')
  text('緊急謝罪会見', 173, 18, 16, paper, 'jp')
  text(
    shots.length + (after ? 0 : 1) + ' / 3',
    332,
    18,
    17,
    gold,
    'outfit',
    68,
    'right',
  )
  text(event.reason, 180, 59, 21, ink, 'jp', 335)
  line(0, 82, 360, 82, navy, 3)
  box(0, 385, 360, 74, navy)
  line(179, 398, 179, 445, '#586685', 2)
  text('目標', 39, 420, 16, paper, 'jp')
  text(event.target + '°', 113, 419, 39, '#81ff97', 'dela', 103)
  text('いま', 221, 420, 16, paper, 'jp')
  text(Math.round(angle) + '°', 293, 419, 39, hit ? '#81ff97' : gold, 'dela', 108)
  box(0, 459, 360, 81, gold)
  line(0, 462, 360, 462, ink, 1)
  text(
    after
      ? s.report
        ? '明日の一面へ'
        : 'まもなく次の会見'
      : ready
        ? 'タップで会見スタート'
        : spin
          ? '社長が回った！'
          : s.flips
            ? '何回転いける？'
            : hit
              ? 'その角度をキープ！'
              : angle < event.target
                ? 'もっとタップ！'
                : 'しばらく待って！',
    180,
    485,
    20,
    ink,
    'dela',
    328,
  )
  text(
    after
      ? 'カメラが捉えた謝罪の瞬間'
      : s.flips
        ? '回ってしまったので、この会見は0点！'
        : '連打で深く、待つと戻る。3秒で撮影！',
    180,
    518,
    14,
    ink,
    'jp',
    340,
  )
}
export function print(p, report) {
  const { box, line, text, at } = p
  box(0, 0, 600, 395, '#f7efd6')
  box(12, 11, 576, 373, null, 0, ink, 2)
  box(21, 19, 83, 37, scarlet)
  text('号 外', 62, 37, 27, '#fff', 'yuji', 77)
  text('ス キ マ 新 聞', 295, 36, 31, ink, 'yuji', 268)
  text('謝りすぎ社長', 573, 37, 16, ink, 'jp', 130, 'right')
  line(18, 62, 582, 62, ink, 3)
  line(18, 67, 582, 67, ink, 1)
  text(report.message, 300, 98, 42, ink, 'yuji', 540)
  line(22, 125, 578, 125, ink, 2.4)
  pressPhoto(p, report.worst, 23, 135, 317, 211)
  box(23, 135, 317, 211, null, 0, ink, 2.5)
  text(report.worst.event.reason + ' の件', 23, 364, 16, ink, 'jp', 315, 'left')
  for (const [i, shot] of report.shots.entries()) {
    const y = 135 + 57 * i
    text(shot.event.reason, 358, y + 11, 15, ink, 'jp', 214, 'left')
    text(
      shot.event.target +
        '° → ' +
        (shot.flips ? shot.flips + '回転' : shot.angle + '°'),
      358,
      y + 35,
      18,
      ink,
      'jp',
      123,
      'left',
    )
    text(shot.score + '点', 572, y + 35, 17, scarlet, 'jp', 90, 'right')
    line(356, y + 52, 574, y + 52, ink, 1)
  }
  at(466, 338, 1, -3, () => {
    box(-106, -24, 212, 48, null, 3, scarlet, 2.8)
    text('誠意　' + report.score + '点', 0, 0, 28, scarlet, 'yuji', 195)
  })
}
export const createView = sceneFactory(view, print)
