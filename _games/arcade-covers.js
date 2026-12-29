import { burst, paper } from '../games/shorts/ink.js'
import { aimArrows, gradient } from '../games/shorts/arcade-art.js'
import { butter, navy, hoop, foam, duckling } from '../games/shorts/duck-art.js'
import {
  black,
  gold,
  cream,
  doll,
  mallet,
  firework,
} from '../games/shorts/daruma-art.js'
import { grape, bubble, syrup, jelly } from '../games/shorts/gummy-art.js'
import { title } from './shorts-covers.js'

function pool(p, id, w, h, x, y) {
  p.box(0, 0, w, h, gradient(p, 0, h, '#0085d1', '#1de1ef', '#fff5a9'))
  p.oval(x + 101, y - 98, 70, 70, '#ff7853')
  p.dots(0, 0, w, h, '#071a4a26', 4.3, 0.79)
  for (let k = 0; k < 12; k++) {
    const dy = -146 + k * 25
    const dx = x - 73 - ((k * 113) % 211)
    p.line(dx - 123, y + dy + 71, dx + 83, y + dy + 9, '#f8ffffbf', k % 3 ? 3 : 8)
  }
  p.at(x - 145, y + 55, 1, -12, () => {
    p.path('M-200 71Q-106 43 -61 -57H-27Q-5 -3 110 57Z', '#4c94cd', navy, 3)
    p.path(
      'M-95 0Q-75 -25 -61 -57H-27Q-14 -27 27 2L-23 -21L-18 -6L-43 -27L-67 -11L-61 -26Z',
      paper,
      navy,
      2.3,
    )
  })
  p.at(x, y + 88, 1, -9, () => {
    for (let j = -3; j <= 2; j++) foam(p, j * 147, 57, 1.56)
    p.box(-800, 55, 1350, 300, '#1ca3d7')
  })
}
function flight(p) {
  p.at(-77, 8, 2.69, 14, () => hoop(p, false))
  for (let i = 0; i < 4; i++)
    p.line(-204, i * 21 - 11, -53, i * 21 - 55, navy, i % 2 ? 2 : 5)
  p.at(19, -4, 2.44, -14, () => duckling(p, 'zoom', 22))
  p.at(-77, 8, 2.69, 14, () => hoop(p, true))
  p.at(-61, 39, 1, -7, () => foam(p, 0, 54, 1.42))
  p.spark(144, -49, 15, paper, 18, navy)
  p.spark(163, -83, 9, paper, 14, navy)
  p.spark(-116, -67, 14, paper, 7, navy)
  aimArrows(p, 107, -93, 1.1, butter, 22)
}
function duckLogo(p) {
  p.at(1, 2, 1, -6, () => {
    title(p, 'アヒル', 83, -3, 17, {
      fill: butter,
      outline: navy,
      rim: paper,
      skew: -0.18,
      scale: 1.2,
      drop: 6,
      rotations: [-5, 4, 4],
    })
    title(p, 'ぶっとび', 48, -16, -44, {
      fill: '#fc4823',
      rim: navy,
      edge: 4,
      rotations: [-10, 8, -9, 7],
      tracking: 0,
      arc: 2,
    })
    p.at(113, -38, 0.63, 49, () => {
      hoop(p)
      hoop(p, true)
    })
  })
}

function sparks(p, id, w, h, x, y) {
  p.box(0, 0, w, h, '#25122e')
  burst(p, x, y, 865, '#b11240', 33, 0.094)
  burst(p, x, y, 565, '#ff641f', 21, 0.115)
  burst(p, x + 1, y, 325, '#ffcd2a', 19, 0.21)
  p.dots(0, 0, w, h, '#3d091742', 5, 1)
  firework(p, x + 94, y - 112, 96, cream, 3)
  firework(p, x - 134, y - 105, 80, '#ffac6d')
}
function smash(p) {
  p.at(-108, -64, 1.05, -22, () => doll(p, 'red', 2, 'panic'))
  p.at(130, -62, 1, -6, () => doll(p, 'fire', 1, 'hit'))
  p.at(31, 14, 2.27, 13, () => doll(p, 'king', 0, 'panic'))
  p.at(-126, 32, 1.28, -24, () => doll(p, 'fire', 2))
  p.at(139, 73, 0.91, 19, () => doll(p, 'red', 1))
  p.at(-47, -53, 0.74, -18, () => {
    burst(p, 0, 0, 73, cream, 13, 0.38)
    burst(p, 0, 0, 62, '#ffb323', 13, 0.26)
  })
  p.at(-90, -116, -1.3, 116, () => mallet(p), 1.3)
  for (const [x, y, s] of [
    [74, -93, 10],
    [-145, -42, 11],
    [-50, 50, 7],
    [149, 2, 12],
  ])
    p.spark(x, y, s, paper, 21, black)
  for (let i = 0; i < 18; i++) {
    const dx = (i % 2 ? -1 : 1) * (67 + ((i * 43) % 110))
    const dy = ((i * 79) % 245) - 126
    p.at(dx, dy, 1, i * 154, () =>
      p.box(-4, -6, 7, 14, [gold, '#fa5441', paper][i % 3], 1, black, 1.5),
    )
  }
}
function towerLogo(p) {
  p.at(1, 4, 1, -4, () => {
    title(p, 'ドカン！', 72, 12, 14, {
      fill: ['#ffca28', '#ffcd1e', '#ffac21', '#ff6243'],
      outline: black,
      rim: cream,
      edge: 5,
      tracking: -0.016,
      skew: -0.19,
      scale: 1.07,
      rotations: [-9, 7, -5, 14],
      drop: 5,
    })
    title(p, 'だるま', 51, -14, -45, {
      fill: paper,
      outline: '#b41931',
      rim: black,
      edge: 4,
      tracking: 0.05,
      rotations: [-5, -1, 6],
      arc: 2,
      drop: 3,
    })
    p.at(-118, -47, 0.39, -14, () => doll(p, 'red'))
    p.at(94, -50, 0.38, 14, () => doll(p, 'fire'))
  })
}

function soda(p, id, w, h, x, y) {
  p.box(0, 0, w, h, gradient(p, 0, h, '#ac3cc6', '#ff6898', '#ffcac0'))
  p.dots(0, 0, w, h, '#ffdbf24d', 6, 1.5)
  p.at(x, y, 1, 14, () => {
    for (let i = -4; i < 7; i++) p.line(-800, i * 71, 430, i * 71, '#fffde620', 17)
  })
  burst(p, x, y, 313, '#fff7dc', 19, 0.49)
  for (let j = 0; j < 57; j++) {
    const sx = (j * 211) % w,
      sy = (j * 291) % h
    const r = 3 + ((j * 17) % 10)
    bubble(p, sx, sy, r, syrup[j % 4])
  }
}
function tumbling(p) {
  p.at(-91, -78, 1.23, -18, () => jelly(p, 1, 'happy', true))
  p.at(77, -84, 1.26, 23, () => jelly(p, 3, 'wink', true))
  p.at(1, 11, 1.91, -9, () => jelly(p, 0, 'wow', true))
  p.at(107, 25, 1.17, 15, () => jelly(p, 2, 'happy', true))
  p.at(-115, 53, 0.77, -32, () => jelly(p, 3, 'ouch', true))
  p.spark(44, -88, 17, '#fff599', 4, grape)
  p.spark(-76, 5, 21, 'white', 13, grape)
  p.spark(142, -55, 17, '#fff7bf', 3, grape)
  p.spark(100, 69, 10, paper, -8, grape)
  aimArrows(p, 3, -91, 1.06, '#fff283', 4)
  for (let i = 0; i < 7; i++)
    bubble(
      p,
      i % 2 ? -86 - 12 * i : 81 + 12 * i,
      110 - i * 27,
      5 + (i % 6),
      syrup[i % 4],
    )
}
function popLogo(p) {
  p.at(2, -5, 0.985, -6, () => {
    title(p, '大連鎖', 76, 0, 21, {
      fill: ['#fff45d', '#fff98f', '#ffef44'],
      outline: grape,
      scale: 1.22,
      skew: -0.1,
      tracking: 0.01,
      rotations: [-6, 3, -4],
      drop: 5,
    })
    title(p, 'グミ', 61, -9, -45, {
      fill: ['#ff285f', '#226ef6'],
      rim: grape,
      edge: 4,
      tracking: 0,
      rotations: [-6, 7],
      scale: 1.1,
    })
    p.spark(83, -50, 18, paper, -14, grape)
    p.spark(-98, -55, 16, '#ffe841', 7, grape)
  })
}
export const arcade = {
  duck: [flight, duckLogo, pool],
  daruma: [smash, towerLogo, sparks],
  gummy: [tumbling, popLogo, soda],
}
