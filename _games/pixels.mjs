// Hand-drawn indexed pixel art. No browser or dependencies required.
import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
const dir = 'games/art/'
const word = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(name, body = Buffer.alloc(0)) {
  const data = Buffer.concat([Buffer.from(name), body])
  return Buffer.concat([word(body.length), data, word(crc32(data))])
}
let W, H, data
const ink = '171834',
  snow = 'fff9e5',
  slate = '585486',
  rose = 'ff3c66',
  red = 'bc234f',
  lemon = 'ffdf58',
  ochre = 'eb8a39',
  aqua = '39e9d6',
  sky = '66bdff',
  purple = '925dfb',
  tan = 'ffbd62'
function init(w, h) {
  W = w
  H = h
  data = Buffer.alloc(w * h * 4)
}
function save(name, scale = 1) {
  const rows = Buffer.alloc((W * scale * 4 + 1) * H * scale)
  for (let y = 0; y < H * scale; y++)
    for (let x = 0; x < W * scale; x++) {
      const p = (Math.floor(y / scale) * W + Math.floor(x / scale)) * 4
      data.copy(rows, y * (W * scale * 4 + 1) + 1 + x * 4, p, p + 4)
    }
  writeFileSync(
    dir + name + '.png',
    Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk(
        'IHDR',
        Buffer.concat([
          word(W * scale),
          word(H * scale),
          Buffer.from([8, 6, 0, 0, 0]),
        ]),
      ),
      chunk('IDAT', deflateSync(rows)),
      chunk('IEND'),
    ]),
  )
}
function rect(x, y, w, h, color) {
  const rgba = parseInt(color + 'ff', 16)
  for (let j = Math.max(0, y | 0); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x | 0); i < Math.min(W, x + w); i++)
      data.writeUInt32BE(rgba, (j * W + i) * 4)
}
function round(x, y, w, h, k, col) {
  for (let j = 0; j < h; j++) {
    const d = Math.max(0, k - Math.min(j, h - 1 - j))
    rect(x + d, y + j, w - 2 * d, 1, col)
  }
}
function oval(x, y, r, s, col) {
  for (let j = -s; j <= s; j++) {
    const d = Math.round(r * Math.sqrt(1 - (j * j) / (s + 0.3) ** 2))
    rect(x - d, y + j, d * 2 + 1, 1, col)
  }
}
const star = (x, y, col = snow, k = 2) => {
  rect(x - k, y, k * 2 + 1, 1, col)
  rect(x, y - k, 1, k * 2 + 1, col)
}
let seed = 27
const rnd = (n) => {
  seed = (1664525 * seed + 1013904223) >>> 0
  return Math.floor((seed / 4294967296) * n)
}
const band = (colors) =>
  colors.forEach((col, i) =>
    rect(
      0,
      Math.floor((i * H) / colors.length),
      W,
      Math.ceil(H / colors.length),
      col,
    ),
  )
function city() {
  band([
    '272070',
    '392287',
    '5332ae',
    '7340c1',
    '9751cb',
    'c05edf',
    'ff87be',
    'ffab86',
    'ffad88',
    'fa71ac',
  ])
  for (let i = 0; i < 215; i++) {
    const x = rnd(W),
      y = rnd(H * 0.52)
    star(x, y, i % 4 ? 'bab3ff' : snow, i % 17 ? 0 : 1)
  }
  const sx = Math.floor(W * 0.64)
  for (let y = -31; y <= 31; y++) {
    if (y > 3 && (y % 5 === 0 || (y > 17 && y % 5 === 1))) continue
    const r = Math.floor(Math.sqrt(1000 - y * y))
    rect(
      sx - r,
      55 + y,
      2 * r,
      1,
      y < 0 ? 'fff8ad' : y < 10 ? 'ffda7c' : 'ffab72',
    )
  }
  for (let i = 0; i < 58; i++)
    rect(rnd(W), 35 + rnd(49), rnd(40), 1, i % 3 ? 'ee83cb' : 'ffb4ce')
  for (let z = 0; z < 3; z++) {
    const cols = ['6e449f', '3f307f', '1a1b4a'],
      glow = ['ffa3cc', 'b073fd', '7364ef']
    for (let x = -3; x < W;) {
      const w = 6 + rnd(12 + z * 5),
        y = 58 + z * 17 + rnd(28) - (rnd(6) === 1 ? 24 : 0)
      rect(x, y, w, H, cols[z])
      rect(x + 2, y - 3, w - 5, 4, cols[z])
      rect(x, y, 1, H, glow[z])
      if (w > 11) {
        rect(x + 5, y - 12, 1, 11, cols[z])
        rect(x + 5, y - 13, 1, 1, rose)
      }
      for (let j = y + 3; j < H; j += 4)
        for (let k = x + 3; k < x + w - 2; k += 4)
          if (rnd(3)) rect(k, j, 2, 2, rnd(8) ? glow[z] : lemon)
      if (z && w > 13) {
        const stripe = rnd(2) ? '23f4ee' : 'ff509c'
        rect(x + 1, y + 2, w - 2, 1, stripe)
        rect(x + w - 2, y + 3, 1, 8 + rnd(28), stripe)
      }
      x += w + rnd(4)
    }
  }
  for (const x of [W - 46, Math.floor(W * 0.35)]) {
    rect(x + 10, 7, 1, 60, ink)
    rect(x + 10, 6, 2, 2, rose)
    for (let i = 0; i < 4; i++) {
      rect(x + 6 - i * 2, 21 + i * 7, 8 + i * 4, H, ink)
      rect(x + 7 - i * 2, 22 + i * 7, 6 + i * 4, 2, i % 2 ? rose : aqua)
    }
    for (let i = 0; i < 6; i++)
      rect(x + i * 3, 46, 1, 36, i % 2 ? '6755cd' : '413787')
    rect(x + 2, 54, 3, 33, rose)
    rect(x + 3, 55, 1, 21, snow)
  }
  rect(0, H - 15, W, 15, '091433')
  rect(0, H - 15, W, 2, '8779fd')
  for (let i = 0; i < W; i += 16) {
    rect(i, H - 10, 11, 3, '463d9a')
    rect(i + 2, H - 10, 6, 1, aqua)
  }
}
function ship(x, y) {
  // Jet, canopy, air intakes and wing markings.
  for (let i = 0; i < 11; i++)
    rect(
      x - 14 - rnd(74),
      y + 12 + rnd(15),
      26 + rnd(34),
      1,
      [rose, purple, aqua][i % 3],
    )
  for (let i = 0; i < 4; i++)
    rect(
      x - 66 + i * 12,
      y + 18 - i,
      68 - i * 12,
      2 + i * 2,
      ['5232ea', '2f94ff', aqua, snow][i],
    )
  for (let j = 0; j < 17; j++)
    rect(x + Math.floor(j * 0.6), y + j, 6 + j, 1, ink)
  for (let j = 2; j < 14; j++)
    rect(x + Math.floor(j * 0.6) + 2, y + j, 4 + j * 0.6, 1, j < 6 ? rose : red)
  round(x + 16, y + 6, 34, 21, 9, ink)
  round(x + 19, y + 8, 28, 17, 7, '2465b0')
  round(x + 22, y + 8, 19, 8, 4, aqua)
  rect(x + 26, y + 8, 10, 2, snow)
  round(x + 2, y + 14, 67, 15, 5, ink)
  round(x + 4, y + 16, 60, 11, 4, 'aca4f5')
  round(x + 14, y + 15, 45, 7, 3, snow)
  rect(x + 23, y + 17, 31, 3, rose)
  rect(x + 55, y + 17, 8, 2, snow)
  rect(x + 5, y + 16, 10, 11, ink)
  rect(x + 5, y + 18, 6, 7, aqua)
  for (let i = 0; i < 3; i++) rect(x + 16 + i * 3, y + 22, 2, 3, ink)
  for (let j = 0; j < 10; j++)
    rect(x + 21 - j * 2, y + 24 + j, 25 - j * 2, 1, ink)
  for (let j = 0; j < 6; j++)
    rect(x + 20 - j * 2, y + 25 + j, 17 - j * 2, 1, j < 3 ? rose : red)
  rect(x + 44, y + 27, 9, 3, ink)
  rect(x + 45, y + 28, 7, 1, aqua)
}
init(384, 128)
city()
save('city')
init(152, 36)
ship(81, 0)
save('jet')
init(384, 128)
city()
ship(221, 61)
save('neon', 3)
function bg(a, b) {
  rect(0, 0, W, H, a)
  for (let j = -W; j < W; j += 18)
    for (let y = 0; y < H; y++) rect(j + Math.floor(y * 0.66), y, 8, 1, b)
  for (let i = 0; i < 12; i++) star(rnd(W), rnd(H), i % 2 ? lemon : snow, i % 3)
}
function sushi(x, y, c) {
  round(x - 19, y - 1, 38, 14, 4, ink)
  round(x - 17, y, 34, 11, 4, 'c9d3f1')
  round(x - 17, y, 33, 9, 3, snow)
  round(x - 22, y - 7, 44, 12, 4, ink)
  round(x - 20, y - 5, 40, 8, 3, c)
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 5; i++)
      rect(x - 11 + j * 8 - i, y - 5 + i, 3, 1, 'ffcc91')
    rect(x - 13 + j * 8, y + 6 + (j % 2), 2, 1, 'd8bcb1')
  }
}
function ring(x, y, col, inside) {
  oval(x, y, 16, 15, ink)
  oval(x, y, 14, 13, ochre)
  oval(x, y - 2, 14, 11, col)
  oval(x, y - 1, 6, 5, ink)
  oval(x, y, 4, 3, inside)
  for (let i = 0; i < 12; i++)
    rect(
      x + Math.round(Math.sin(i * 0.52) * 10) - 1,
      y + Math.round(Math.cos(i * 0.52) * 8) - 2,
      3,
      2,
      [snow, red, lemon][i % 3],
    )
}
function slice(x, y) {
  round(x - 23, y, 46, 26, 2, ink)
  rect(x - 21, y + 2, 42, 22, tan)
  for (let i = 0; i < 3; i++) rect(x - 21, y + 2 + i * 9, 42, 4, snow)
  for (let i = 0; i < 4; i++) {
    oval(x - 16 + i * 10, y + 13, 3, 2, rose)
    oval(x - 16 + i * 10, y + 2, 5, 4, snow)
  }
  for (let i = 0; i < 3; i++) {
    oval(x - 14 + i * 14, y - 5, 5, 6, red)
    oval(x - 15 + i * 14, y - 6, 4, 4, rose)
    rect(x - 16 + i * 14, y - 7, 1, 2, snow)
    rect(x - 17 + i * 14, y - 12, 6, 3, '38af64')
  }
}
function van() {
  band(['56b8f7', '52c9ff', '8cdcff', 'aceefe', '229ed4', '394266'])
  for (let i = 0; i < 9; i++)
    round(rnd(90), rnd(30), rnd(27) + 5, rnd(6) + 1, 2, snow)
  rect(0, 46, 96, 4, 'ffe294')
  for (let i = 0; i < 6; i++) rect(i * 19, 51, 11, 1, snow)
  round(19, 34, 57, 10, 2, ink)
  rect(21, 35, 53, 6, rose)
  round(55, 21, 18, 21, 4, ink)
  round(57, 23, 14, 17, 2, rose)
  rect(60, 25, 11, 8, ink)
  rect(62, 26, 9, 5, aqua)
  rect(72, 36, 3, 3, lemon)
  for (const x of [30, 63]) {
    oval(x, 44, 6, 6, ink)
    oval(x, 44, 3, 3, 'c5d4ef')
    rect(x - 1, 43, 3, 3, slate)
  }
  for (let j = 0; j < 17; j++) {
    const k = j >> 2
    rect(26 - k, j + 17, 22 + k * 2, 1, ink)
    if (j > 1 && j < 16)
      rect(28 - k, 17 + j, 18 + 2 * k, 1, j < 6 ? 'bb5523' : lemon)
  }
  rect(32, 23, 3, 6, 'fff9ae')
  oval(37, 15, 5, 4, snow)
  oval(38, 10, 3, 3, rose)
}
const draw = [
  van,
  () => {
    bg('fa6e48', 'f7574f')
    sushi(45, 38, rose)
    sushi(52, 24, ochre)
    sushi(44, 10, rose)
  },
  () => {
    bg('1f86da', '3672db')
    round(32, 8, 31, 41, 3, ink)
    rect(34, 10, 27, 37, snow)
    rect(36, 19, 23, 26, '19a6ec')
    rect(36, 21, 5, 19, aqua)
    rect(29, 16, 37, 2, rose)
    for (let i = 0; i < 14; i++) oval(40 + rnd(17), 8 + rnd(36), 1, 1, snow)
    oval(64, 12, 10, 10, lemon)
    oval(64, 12, 7, 7, 'fff3b0')
    rect(64, 5, 1, 15, ochre)
    rect(57, 12, 15, 1, ochre)
  },
  () => {
    bg('8c63e0', 'a078f6')
    ring(34, 24, 'ff90ba', '8c63e0')
    ring(62, 32, aqua, 'a078f6')
  },
  () => {
    bg('0fb29b', '14bea6')
    for (let i = 0; i < 16; i++)
      rect(69 + Math.floor(i * 0.7), 28 - i, 2, 2, lemon)
    for (let j = 0; j < 13; j++) rect(55 + j, 26 - j, j + 2, 3 + 2 * j, ink)
    for (let j = 0; j < 10; j++) rect(56 + j, 26 - j, j + 1, 3 + j * 2, ochre)
    oval(41, 27, 22, 15, ink)
    oval(41, 27, 20, 13, tan)
    rect(29, 22, 4, 4, ink)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++)
        round(38 + i * 5 - (j % 2) * 2, 19 + j * 6, 4, 5, 1, ochre)
  },
  () => {
    bg('ffb539', 'ffc752')
    round(30, 10, 30, 33, 4, ink)
    round(26, 6, 38, 20, 7, ink)
    round(28, 8, 34, 17, 6, ochre)
    rect(32, 16, 26, 22, ochre)
    round(31, 11, 28, 12, 4, snow)
    rect(35, 18, 20, 20, snow)
    round(22, 30, 47, 20, 4, ink)
    round(24, 32, 43, 16, 3, rose)
    rect(28, 34, 24, 2, snow)
    oval(59, 40, 4, 4, ink)
    oval(59, 40, 2, 2, lemon)
  },
  () => {
    bg('42cbe1', '68dfdf')
    for (let j = 0; j < 23; j++) {
      const w = Math.round(Math.sqrt(23 ** 2 - j ** 2))
      rect(46 - w, 21 + j, w * 2, 1, ink)
      if (j < 21) rect(47 - w, 21 + j, w * 2 - 2, 1, '1caa64')
      if (j < 18) rect(49 - w, 21 + j, w * 2 - 6, 1, snow)
      if (j < 15) rect(50 - w, 21 + j, w * 2 - 8, 1, rose)
    }
    for (let i = 0; i < 5; i++) rect(32 + i * 7, 24 + (i % 2) * 5, 2, 3, ink)
    for (let j = 0; j < 12; j++) rect(48 + j, 7 + j, 8, 1, snow)
  },
  () => {
    bg('e86196', 'fc77aa')
    for (let j = 0; j < 19; j++) rect(39 + j / 2, 33 + j, 19 - j, 1, ochre)
    for (let i = 0; i < 3; i++) {
      const x = 46 + (i % 2) * 4,
        y = 31 - i * 10
      oval(x, y, 13, 10, ink)
      oval(x, y, 11, 9, [aqua, lemon, 'ff8bad'][i])
      rect(x - 6, y - 5, 5, 2, snow)
    }
  },
  () => {
    bg('298f68', '35a96e')
    for (let j = 0; j < 36; j++) {
      const w = Math.min(22, 5 + Math.floor(j * 0.65))
      rect(48 - w, 8 + j, w * 2, 1, ink)
      if (j > 1 && j < 34) rect(50 - w, 8 + j, w * 2 - 4, 1, snow)
    }
    rect(39, 28, 18, 16, ink)
    rect(41, 29, 4, 12, slate)
    for (let i = 0; i < 9; i++) rect(42 + rnd(12), 14 + rnd(12), 2, 1, 'dfcdc1')
  },
  () => {
    bg('c74363', 'd75467')
    for (let i = 0; i < 50; i++) rect(22 + i, 49 - i * 0.83, 4, 3, ink)
    for (let i = 0; i < 3; i++) {
      let x = 33 + i * 15,
        y = 40 - i * 12
      oval(x, y, 11, 11, ink)
      oval(x, y, 9, 9, ['79cf5b', snow, 'ff95b6'][i])
      rect(x - 5, y - 5, 4, 2, snow)
    }
  },
  () => {
    bg('895776', '9c6684')
    oval(48, 44, 28, 5, ink)
    oval(48, 43, 26, 4, snow)
    oval(67, 28, 10, 9, ink)
    oval(67, 28, 8, 7, snow)
    oval(67, 28, 5, 5, '895776')
    round(28, 15, 37, 29, 8, ink)
    round(30, 17, 33, 25, 7, snow)
    oval(46, 18, 18, 5, ink)
    oval(46, 18, 16, 4, 'a35836')
    oval(44, 17, 7, 2, 'fcb373')
    for (let i = 0; i < 3; i++) rect(38 + i * 8, 4 + (i % 2) * 2, 2, 6, snow)
  },
  () => {
    bg('317cbe', '368fd9')
    for (let i = 0; i < 4; i++) {
      let y = 40 - i * 8
      round(22, y - 5, 52, 11, 5, ink)
      round(24, y - 4, 48, 8, 4, ochre)
      oval(48, y - 3, 23, 4, tan)
    }
    round(30, 10, 36, 7, 3, 'b7592e')
    rect(53, 14, 5, 13, 'b7592e')
    rect(41, 6, 15, 7, lemon)
    rect(41, 6, 15, 2, snow)
  },
  () => {
    bg('df5046', 'f2604d')
    round(17, 7, 62, 42, 5, ink)
    round(19, 9, 58, 38, 4, red)
    round(22, 12, 25, 32, 4, snow)
    oval(34, 28, 6, 6, rose)
    for (let i = 0; i < 3; i++) round(50 + i * 8, 13, 7, 12, 1, lemon)
    oval(56, 35, 8, 8, '72bf45')
    oval(68, 36, 6, 6, rose)
  },
  () => {
    bg('4731a5', '5441bc')
    for (let i = 0; i < 27; i++) {
      const x = 30 + i * 0.25,
        w = 36 - i * 0.5
      rect(x, i + 22, w, 1, ink)
      if (i < 24) rect(x + 2, i + 22, w - 4, 1, rose)
      for (let k = 1; k < 4; k++) rect(x + (k * w) / 4 - 2, i + 22, 4, 1, snow)
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5 - j; i++) {
        const x = 31 + 9 * i + j * 4,
          y = 20 - j * 5
        oval(x, y, 6, 5, lemon)
        oval(x - 1, y - 2, 4, 4, snow)
      }
  },
  () => {
    bg('173f74', '194d83')
    for (let i = 0; i < 15; i++) {
      const x = 14 + (i % 5) * 14,
        y = 8 + Math.floor(i / 5) * 14
      round(x, y, 12, 12, 2, ink)
      round(
        x + 1,
        y + 1,
        10,
        10,
        2,
        [2, 6, 7, 8, 12].includes(i) ? lemon : aqua,
      )
      rect(x + 3, y + 2, 6, 2, snow)
    }
  },
  () => {
    bg('ee729b', 'ff86ad')
    slice(48, 21)
  },
]

draw.forEach((fn, i) => {
  init(96, 56)
  fn()
  save('cover-' + i, 8)
})
