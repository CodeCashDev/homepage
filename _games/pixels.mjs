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
