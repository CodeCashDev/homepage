import { ink, paper, red, bound, flash, sceneFactory } from './ink.js'
import { cat, photo, backdrop } from './neko-art.js'

const gold = '#ffd43f'
function view(p, s, g, reduced) {
  const { c, box, oval, path, line, at, text, frame } = p
  const { pose, ticks, phase, shots } = s
  const printing = phase === 'print'
  const ready = phase === 'ready'
  const good = pose.score >= 88
  const number = shots.length + (printing ? 0 : 1)
  const clock = reduced ? 0 : (g.uiTime ?? g.t)
  const sway = Math.sin(clock * 3)
  box(0, 0, 360, 540, gold)
  box(0, 0, 360, 47, paper)
  line(0, 47, 360, 47, ink, 3)
  oval(23, 23, 5, 5, red)
  text('PHOTO  0' + number + ' / 03', 37, 23, 15, ink, 'outfit', 138, 'left', 850)
  text(pose.cat.name, 337, 23, 18, ink, 'dela', 152, 'right')
  box(10, 60, 340, 333, ink, 8)
  frame(
    14,
    64,
    332,
    325,
    () => {
      at(14, 64, 1, 0, () => backdrop(p, 332, 325))
      if (!printing) {
        c.setLineDash([6, 7])
        oval(180, 219, 118, 108, null, '#ffffffbd', 2)
        line(180, 64, 180, 389, '#ffffffc4', 1.4)
        c.setLineDash([])
      }
      const bob = ready ? sway * 4 : 0
      at(180 + pose.x, 226 + pose.y + bob, pose.size, 0, () => cat(p, pose))
      if (!printing) {
        if (!ready)
          for (const x of [-1, 1])
            for (const y of [-1, 1]) {
              at(
                180 + x * 116,
                218 + y * 111,
                -x,
                0,
                () => {
                  path('M0 22V0H23', null, ink, 6)
                  path('M0 22V0H23', null, good ? '#89ff87' : '#fff', 3.6)
                },
                -y,
              )
            }
        if (ready) {
          at(205, 140 + bob, 1, 4 * pose.cat.side, () => {
            path(
              'M-75 -24H76Q90 -24 90 -10V10Q90 23 76 23H10L-5 37L-6 23H-76Q-90 23 -90 10V-9Q-90 -24 -75 -24Z',
              paper,
              ink,
              2.5,
            )
            text('長押しで呼んでね', 0, 0, 18, ink, 'yusei', 160)
          })
        } else {
          const status = good
            ? '今、離して！'
            : pose.size > 1.23
              ? '近い、近い！'
              : Math.abs(pose.x) > 8 && pose.y < 16
                ? pose.x < 0
                  ? '右に少しずらそう →'
                  : '← 少し左へ'
                : 'そのまま…'
          box(72, 337, 216, 40, good ? '#acff91' : ink, 24, ink, 2.7)
          text(status, 180, 357, 18, good ? ink : paper, 'jp', 196)
          at(180 + pose.steer, 81, 0.75, sway * 7, () => {
            path('M1 -29Q8 -21 -4 -5', null, '#765136', 4)
            oval(0, 0, 13, 12, red, ink, 3)
            path('M-9 -3Q0 -8 10 1M-9 2Q1 -2 7 7', null, '#ffd99e', 2)
          })
        }
      } else {
        at(177, 338, 1 + (reduced ? 0 : 0.16 * (1 - bound(ticks / 20))), -6, () => {
          box(-145, -25, 290, 50, paper, 4, red, 4)
          text(pose.score + '点　' + pose.caption, 0, 0, 22, red, 'dela', 269)
        })
        flash(p, ticks, reduced)
      }
    },
    4,
  )

  for (let i = 0; i < 3; i++) {
    const shot = shots[i]
    at(48 + i * 74, 449, 1, shot ? [3, -4, 2][i] : 0, () => {
      box(-31, -38, 63, 78, shot ? paper : '#e6aa25', 3, ink, 2.5)
      if (shot) {
        photo(p, shot, -27, -34, 55, 53)
        text(shot.score + '点', 0, 30, 12, ink, 'jp', 56)
      } else {
        text(i + 1, 0, 0, 24, '#825326', 'outfit')
      }
    })
  }
  const press = s.phase === 'aim'
  oval(288, 454, 44, 44, ink)
  oval(288, 449, 43, 43, paper, ink, 3)
  oval(288, 449, 35, 35, press ? '#a82c1b' : red, ink, 2)
  at(288, press ? 452 : 449, 1, 0, () => {
    path('M-20 -10H-10L-6 -15H6L10 -10H20V14H-20Z', paper, null)
    oval(0, 1, 9, 9, red)
    oval(0, 1, 6, 6, paper)
  })
  text(
    printing
      ? s.report
        ? 'プリント中…'
        : '次のお客さま、どうぞ！'
      : press
        ? '左右で調整　離すと撮影！'
        : 'どこでも長押し → 離して撮影',
    180,
    516,
    16,
    ink,
    'jp',
    328,
  )
}

// One photo strip, including all the misses. It is also the received print.
export function print(p, report) {
  const { box, text, at, line, dots } = p
  box(0, 0, 600, 395, gold)
  dots(0, 0, 600, 395, '#da560036', 6, 1.1)
  box(19, 19, 567, 359, ink, 4)
  box(14, 14, 568, 359, paper, 4, ink, 3)
  text('ねこの証明写真', 33, 46, 24, ink, 'dela', 299, 'left')
  text(report.score + ' / 300点', 558, 47, 23, ink, 'jp', 190, 'right')
  for (const [index, shot] of report.shots.entries()) {
    const x = 32 + 181 * index
    photo(p, shot, x, 73, 170, 182)
    box(x, 73, 170, 182, null, 0, ink, 2)
    text(shot.cat.name + '　' + shot.score + '点', x + 85, 274, 17, ink, 'jp', 165)
    at(x + 85, 310, 1, index === 1 ? 2 : -4, () => {
      const color = shot.score > 77 ? '#177c65' : '#d93722'
      box(-78, -17, 156, 34, null, 3, color, 2.5)
      text(shot.caption, 0, -1, 19, color, 'yusei', 142)
    })
  }
  line(34, 338, 560, 338, ink, 1)
  text(report.message, 34, 354, 16, ink, 'jp', 330, 'left')
  text('SUKIMA  PHOTO  STUDIO', 561, 354, 12, ink, 'outfit', 180, 'right')
}
export const createView = sceneFactory(view, print)
