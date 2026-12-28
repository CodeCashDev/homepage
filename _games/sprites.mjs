// Original, resolution-independent game sprites. Run this file by absolute
// path from a directory with sharp@0.35.6. No source photographs or fonts.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const sharp = createRequire(resolve('package.json'))('sharp')
const ink = '#202738',
  ivory = '#fffae8',
  gold = '#ffbf40'
const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const pen = (fill, w, color) =>
  ' fill="' + fill + '" stroke="' + (w ? color : 'none') + '" stroke-width="' + w + '"'
const rect = (x, y, w, h, r, col, b = 0, s = ink) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '"' +
  pen(col, b, s) +
  '/>'
const dot = (x, y, rx, ry, col, b = 0, s = ink) =>
  '<ellipse cx="' +
  x +
  '" cy="' +
  y +
  '" rx="' +
  rx +
  '" ry="' +
  ry +
  '"' +
  pen(col, b, s) +
  '/>'
const path = (d, col, b = 0, s = ink) => '<path d="' + d + '"' + pen(col, b, s) + '/>'
const line = (d, col = ink, w = 1.5) => path(d, 'none', w, col)
const group = (t, body) => '<g transform="' + t + '">' + body + '</g>'
const move = (x, y, body) => group('translate(' + x + ' ' + y + ')', body)
const art = (w, h, body, outW = w * 4, outH = h * 4) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="' +
  outW +
  '" height="' +
  outH +
  '" viewBox="0 0 ' +
  w +
  ' ' +
  h +
  '" stroke-linejoin="round" stroke-linecap="round">' +
  body +
  '</svg>'
async function save(name, w, h, body, scale = 4) {
  const out = fileURLToPath(
    new URL(
      '../games/' + (name.includes('/') ? name : 'art/tiles/' + name) + '.webp',
      import.meta.url,
    ),
  )
  await sharp(Buffer.from(art(w, h, body, w * scale, h * scale)))
    .webp({ lossless: true, effort: 5 })
    .toFile(out)
}
const star = (x, y, r, color = ivory) =>
  move(
    x,
    y,
    group(
      'scale(' + r + ')',
      path('M0 -1 Q.12 -.12 1 0 Q.12 .12 0 1 Q-.12 .12 -1 0 Q-.12 -.12 0 -1', color),
    ),
  )
const reflection = (x, y, w) =>
  rect(x, y, w, 2, 1, '#ffffffaa') + rect(x + w + 2, y, 2, 2, 1, '#fff')
function wheel(x, y, r) {
  return move(
    x,
    y,
    group(
      'scale(' + r / 17 + ')',
      dot(0, 0, 17, 17, ink, 1.6) +
        dot(0, -1, 15, 14.6, '#3d4455') +
        dot(0, 0, 11, 11, '#eaefe5', 2) +
        dot(0, 1, 8, 8, '#a1b6bd') +
        rep(6, (i) => group('rotate(' + i * 60 + ')', dot(0, -7, 1.3, 1.3, ink))) +
        dot(0, 0, 4, 4, ivory, 1.8) +
        line('M-12 -7 Q-8 -14 0 -14', '#858fa1', 1.8),
    ),
  )
}
const cabin =
  path(
    'M199 64V14 Q199 7 206 7 H236 Q242 7 245 13 L260 42 Q266 45 266 53 V77 L259 80 H198Z',
    '#218f91',
    3,
  ) +
  path('M202 16 Q202 10 208 10H237 L256 43 H264V59 H202Z', '#45cfbd') +
  rect(195, 5, 49, 7, 3, '#93e8d1', 2) +
  rect(206, 17, 26, 24, 3, '#203345', 2.5) +
  path('M207 18H230L208 38Z', '#73c6d8') +
  path('M216 39L231 23 V39Z', '#4787a5') +
  path('M236 17H245L258 41H236Z', '#182937', 2) +
  path('M238 18H243L249 30 L238 38Z', '#64b7cc') +
  line('M239 48V61H203V45 M201 63H238', '#115960', 1.7) +
  rect(207, 46, 8, 2, 1, ink) +
  rect(246, 34, 8, 12, 2, ink) +
  rect(258, 56, 9, 10, 2, '#ffe494', 2) +
  rect(242, 72, 28, 10, 2, '#bccbd2', 2.7) +
  rect(248, 65, 8, 4, 1, '#ffb537') +
  rect(205, 9, 31, 2, 1, ivory) +
  path('M200 84A23 23 0 0 1 246 84Z', ink, 2)
const truck =
  rect(14, 71, 206, 14, 2, '#343848', 2.6) +
  rect(108, 77, 46, 15, 3, '#81949f', 2.6) +
  line('M114 80H148 M122 79V90 M143 79V90', '#b5c2c7') +
  rect(4, 60, 196, 16, 1, '#308e92', 2.8) +
  rect(3, 60, 198, 4, 1, '#acf5dc', 2) +
  rep(6, (i) => rect(12 + i * 31, 66, 27, 6, 1, '#56c6b8', 1, '#0c5c68')) +
  rect(2, 70, 11, 10, 1, '#fa4927', 2.4) +
  rect(4, 72, 7, 3, 1, '#ffe19f') +
  path('M38 85A24 24 0 0 1 86 85Z', ink, 2) +
  cabin +
  wheel(62, 84, 16.8) +
  wheel(223, 84, 16.8)
await save('premiere/truck', 273, 102, truck, 3)
const crate =
  rect(1.5, 1.5, 105, 49, 3, '#a95b30', 2.8) +
  rep(6, (i) =>
    rect(7 + i * 16, 6, 14.5, 40, 1, i % 2 ? '#e7944b' : '#e3873e', 1, '#94512b'),
  ) +
  path('M5 8L12 4L103 43L95 48Z', '#f7b754', 1.8, '#6b3722') +
  path('M4 43L96 4L103 10L14 48Z', '#ffd171', 1.8, '#6b3722') +
  rect(2, 2, 104, 6, 1, '#ffc668', 1.6, '#603a28') +
  rect(2, 44, 104, 6, 1, '#e59a4e', 1.6, '#603a28') +
  rep(2, (i) =>
    move(
      i * 94,
      0,
      rect(2, 2, 10, 48, 1, '#f6b35b', 1.6, '#603a28') +
        dot(7, 7, 1.5, 1.5, ink) +
        dot(7, 45, 1.5, 1.5, ink),
    ),
  ) +
  line('M14 4H93 M22 39L87 11', '#ffeb96', 1.6)
const fridge =
  rect(4, 6, 46, 87, 5, ink) +
  rect(1.6, 1.6, 51, 88, 5, '#96bac4', 2.8) +
  rect(3, 3, 46, 28, 4, '#d4f0e8') +
  rect(3, 35, 46, 50, 3, '#dcf2e9') +
  path('M4 37H36L4 69Z', '#f2fff4') +
  path('M4 6H31L4 29Z', '#f4fff3') +
  rect(2, 31, 50, 3, 0, ink) +
  rect(6, 17, 4, 12, 2, '#617886', 1.2) +
  rect(6, 38, 4, 21, 2, '#617886', 1.2) +
  rect(38, 9, 8, 4, 1, '#d55140') +
  line('M15 39H45 M15 43H26', '#fff', 2.2) +
  group(
    'rotate(8 33 56)',
    rect(26, 50, 14, 16, 0, '#ffe490', 1.2) + dot(33, 50, 2.5, 2.5, '#ff6748', 1),
  )
const sofa =
  rect(10, 40, 89, 9, 2, ink, 2) +
  rect(7, 1.5, 96, 37, 10, '#9e2535', 2.8) +
  rep(3, (i) =>
    move(
      10 + i * 30,
      0,
      rect(0, 3, 30, 26, 7, '#ff6d54', 1.7, '#9f2736') +
        rect(1, 9, 28, 18, 6, '#db4144') +
        dot(14, 16, 2, 2, '#942538') +
        reflection(5, 5, 14),
    ),
  ) +
  rect(6, 30, 97, 15, 4, '#a12539', 2) +
  rect(14, 26, 82, 11, 5, '#ff7656', 1.6, '#861a2b') +
  rep(2, (i) =>
    move(
      i * 91,
      0,
      rect(1.5, 17, 16, 27, 6, '#e54441', 2.7) +
        rect(4, 19, 11, 7, 3, '#ff8770') +
        rect(5, 44, 8, 6, 0, '#ad6341', 1.8),
    ),
  ) +
  line('M20 29 H91', '#ffb774', 2)
const tuna =
  path(
    'M4 6L26 17Q51 -7 93 5Q111 8 122 23Q112 36 96 39Q58 49 26 28L3 39L9 22Z',
    '#30598d',
    3,
  ) +
  path('M23 22Q50 9 84 15L119 23Q105 39 70 40Q45 39 23 24Z', '#83cbda') +
  path('M31 25Q61 34 115 25Q79 53 31 25Z', '#ecf7df') +
  line('M28 19Q49 4 87 7 M10 18L21 21L9 26', '#69a1d8', 2.5) +
  path('M84 29L54 35L70 23Z', '#225785', 1.6) +
  line('M92 9Q81 20 94 36 M111 25L119 23', ink, 1.8) +
  dot(101, 16, 5, 5, ivory, 1.7) +
  dot(102, 16, 2.6, 2.6, ink) +
  dot(103, 15, 1, 1, ivory) +
  rep(5, (i) => line('M' + (39 + i * 5) + ' 14l-2 3', gold, 1.7))
const melon =
  dot(28, 28, 26.6, 26.6, '#218956', 2.6) +
  dot(26, 24, 23, 21, '#50bc68') +
  path(
    'M26 3 Q9 18 17 46L12 40Q6 19 21 4 M29 2L33 13L31 21L34 29L30 48L27 51L29 36L26 28L27 16L24 4 M34 4Q52 15 45 42Q47 20 34 9Z',
    '#115f47',
  ) +
  line('M8 22 Q9 12 19 8', '#aff487', 2.2) +
  star(19, 15, 4)
const carton =
  rect(1.5, 1.5, 75, 47, 2, '#b46c43', 2.8) +
  rect(3, 3, 69, 37, 1, '#eab16e') +
  rect(4, 4, 68, 3, 0, '#ffd58d') +
  rect(30, 3, 15, 45, 0, '#fadd9a') +
  rect(5, 8, 19, 13, 1, ivory) +
  line('M8 11H20 M8 14H15 M8 17H18', '#6d6464', 1.3) +
  path('M51 31L55 25L59 31H57V37H53V31Z M60 31L64 25L68 31H66V37H62V31Z', '#8c432c')
const piano =
  rect(4, 3, 80, 59, 3, '#252232', 2.6) +
  rect(2, 2, 84, 6, 2, '#44425a', 2.5) +
  rect(10, 11, 68, 18, 2, '#37364c', 1.3, '#c98349') +
  line('M6 34H81', gold, 1.5) +
  rect(2, 36, 84, 14, 1, '#4d4058', 2.3) +
  rep(16, (i) => rect(5 + i * 4.9, 37, 4.4, 9, 0, ivory)) +
  rep(15, (i) => ([2, 6].includes(i % 7) ? '' : rect(8 + i * 4.9, 36, 3, 6, 0, ink))) +
  rect(7, 47, 6, 19, 1, '#474553', 1.5) +
  rect(75, 47, 6, 19, 1, '#474553', 1.5) +
  rect(39, 61, 12, 4, 1, gold, 1.4) +
  star(44, 20, 5, gold)
const tire =
  dot(29.5, 29.5, 28, 28, '#2d3445', 2.8) +
  rep(16, (i) =>
    group('rotate(' + i * 22.5 + ' 29.5 29.5)', line('M27 3L31 7', '#687284', 2.8)),
  ) +
  wheel(29.5, 29.5, 22)
const tv =
  rect(9, 40, 54, 10, 2, ink) +
  rect(1.5, 1.5, 69, 45, 6, '#534761', 2.7) +
  rect(3, 3, 66, 37, 4, '#8c7899') +
  rect(6, 6, 47, 35, 7, ink) +
  rect(9, 9, 41, 29, 6, '#43bbd3') +
  path('M12 12H42L13 33Z', '#9ae9ee') +
  rep(4, (i) =>
    rect(15 + i * 7, 18, 7, 10, 0, [gold, '#ff694d', '#95ecd0', '#58629d'][i]),
  ) +
  dot(61, 14, 5, 5, '#eadab6', 1.7) +
  line('M61 14L63 11', ink, 1.7) +
  rep(4, (i) => line('M57 ' + (25 + i * 3) + 'h8', ink, 1.4))
const atlas = [
  [108, 52, crate],
  [54, 94, fridge],
  [110, 51, sofa],
  [124, 44, tuna],
  [56, 56, melon],
  [78, 50, carton],
  [88, 68, piano],
  [59, 59, tire],
  [72, 51, tv],
]
await save(
  'premiere/items',
  900,
  720,
  atlas
    .map(([w, h, s], i) =>
      move(
        (i % 3) * 300 + 1,
        Math.floor(i / 3) * 240 + 1,
        group('scale(' + 298 / w + ' ' + 238 / h + ')', s),
      ),
    )
    .join(''),
  1,
)
// Glazed ceramic with a rising sun, crane and repeating waves.
const urn =
  'M28 5H60Q50 19 64 25C96 43 90 76 64 86V90H24V86C-2 76 -8 43 24 25Q38 19 28 5Z'
const navy = '#17376b'
const porcelain =
  '<defs><clipPath id="body">' +
  path(urn, 'white') +
  '</clipPath></defs>' +
  path(urn, '#abcad6', 3, '#101f36') +
  '<g clip-path="url(#body)">' +
  dot(38, 42, 37, 45, '#fff5dc') +
  dot(34, 38, 29, 43, '#fffdec') +
  rect(17, 3, 54, 12, 0, navy) +
  line('M26 15H61 M26 18H61', navy, 1.6) +
  line('M22 23Q44 30 66 23', navy, 4) +
  dot(55, 43, 13, 13, '#fc794c') +
  dot(54, 41, 11, 11, '#ffa04e') +
  path('M22 48Q38 42 57 48Q47 43 40 44Q28 31 11 38L29 43Z M33 48L26 54L42 49Z', navy) +
  line('M36 45Q41 47 45 40T52 38', navy, 2) +
  path('M51 36L61 38L51 39Z', navy) +
  dot(50, 36, 2.1, 1.3, '#f65836') +
  rep(3, (k) =>
    rep(5, (i) =>
      move(
        i * 22 - (k % 2) * 11,
        68 + k * 8,
        dot(0, 0, 12, 12, navy) +
          rep(3, (j) =>
            line(
              'M-' +
                (9 - j * 3) +
                ' 0A' +
                (9 - j * 3) +
                ' ' +
                (9 - j * 3) +
                ' 0 0 1 ' +
                (9 - j * 3) +
                ' 0',
              j === 2 ? gold : '#82d1df',
              1.4,
            ),
          ),
      ),
    ),
  ) +
  rect(15, 82, 55, 10, 0, navy) +
  rect(21, 85, 45, 2, 0, gold) +
  line('M12 59Q10 41 24 33', '#ffffffad', 4) +
  star(16, 40, 6, '#fff') +
  '</g>' +
  path(urn, 'none', 2.1, navy) +
  rect(25, 2, 38, 6, 2.5, gold, 2, navy) +
  dot(44, 3, 17, 1.7, ink) +
  reflection(31, 6, 9)
await save('premiere/vase', 88, 92, porcelain, 5)

// Small arcade sprites are drawn at their on-screen proportions.
const delivery =
  rect(7, 30, 88, 8, 1, '#61393b', 2) +
  rect(2, 16, 60, 17, 2, '#dc4038', 2.3) +
  rect(4, 18, 58, 4, 0, '#fa7655') +
  rect(1, 12, 62, 5, 1, '#ffd55f', 1.8) +
  rect(9, 25, 45, 3, 1, '#fbc05d') +
  path('M60 35V5 Q62 2 67 2H81Q85 2 88 7L96 20Q102 21 102 26V34L96 36Z', '#f55c42', 2.5) +
  path('M66 7H83L90 19H66Z', '#7fdddf', 2) +
  path('M71 8H80L70 18H67Z', ivory) +
  rect(96, 24, 6, 5, 1, gold, 1.5) +
  rect(66, 23, 9, 3, 1, ink) +
  wheel(23, 36, 8) +
  wheel(81, 36, 8)
await save('truck', 104, 45, delivery, 5)
const flan =
  path(
    'M10 12 Q12 7 27 7T44 12L52 38Q53 46 27 46Q1 46 2 38Z',
    '#fba339',
    2.4,
    '#612c25',
  ) +
  path('M11 14H42L46 35Q25 42 6 37Z', '#ffe57b') +
  path('M14 13H23L19 39L10 37Z', '#fff2a5') +
  path(
    'M9 11Q12 6 26 6Q42 6 45 11L47 22Q42 24 40 20Q37 17 33 22Q29 25 28 18L19 18L18 25Q15 30 12 23V19L8 17Z',
    '#a94422',
  ) +
  dot(27, 11, 18, 5, '#c85527') +
  reflection(14, 9, 12) +
  dot(34, 7, 6, 6, '#ef3d36', 1.7, '#713424') +
  dot(32, 5, 2, 1.6, ivory)
await save('custard', 54, 48, flan, 6)
await save(
  'cone',
  34,
  44,
  path('M14 4Q17 -2 20 4L31 38H3Z', '#fc5936', 2) +
    path('M11 17H23L26 25H8Z', ivory) +
    line('M16 6L14 13', '#ffb35d', 2.3) +
    rect(1, 36, 32, 6, 2, '#ff6737', 2),
  6,
)
await save(
  'cherry',
  26,
  34,
  line('M8 24Q18 16 18 3 M17 4L19 24', '#39583d', 2.7) +
    path('M16 6Q4 10 1 1Q13 0 16 6Z', '#53c982', 1.5, '#28593d') +
    rep(2, (i) =>
      move(
        7 + i * 11,
        26 - i * 3,
        dot(0, 0, 6, 6, '#f13a3d', 1.7, '#682635') + dot(-2, -2, 2, 1.5, ivory),
      ),
    ),
  7,
)
for (const [kind, col, shade] of [
  ['salmon', '#fe8054', '#cc422e'],
  ['maguro', '#f84451', '#ae2338'],
  ['egg', '#ffda51', '#e08322'],
]) {
  const rice =
    rect(9, 12, 94, 23, 10, '#ebd6b0', 2, '#582f31') +
    rect(11, 13, 90, 18, 7, ivory) +
    rep(12, (i) => dot(17 + i * 7.1, 26 + (i % 3) * 1.8, 1.9, 1.3, '#dfbb8f'))
  const topping =
    path('M2 16Q5 2 28 2H90Q107 2 110 16L109 21Q57 12 3 22Z', shade, 2.3, '#622f2f') +
    path('M4 16Q9 3 29 3H89Q103 4 108 15Q59 8 4 16Z', col) +
    (kind === 'egg'
      ? rect(43, 2, 25, 33, 2, '#132d34', 1.5) + rect(48, 4, 4, 27, 1, '#385054')
      : rep(6, (i) =>
          move(
            11 + 15 * i,
            0,
            path(
              'M0 14Q4 5 11 4H16Q9 6 4 14Z',
              kind === 'maguro' ? '#ff8682' : '#ffddac',
            ),
          ),
        )) +
    reflection(23, 5, 15)
  await save(kind, 112, 37, rice + topping)
}
const cat =
  path('M31 65Q16 75 5 58Q-2 46 7 43Q13 41 15 53Q18 59 28 54Z', '#faac56', 2.5) +
  path(
    'M23 52Q17 42 23 29L21 10Q22 5 28 9L38 15Q47 12 55 15L66 8Q72 5 71 13L69 28Q79 43 68 53L70 67Q69 74 61 71L32 72Q23 73 21 66Z',
    ivory,
    2.6,
  ) +
  path(
    'M24 10L39 16Q46 14 48 16Q47 28 37 32Q26 32 23 26Z M56 17L69 10L68 27L64 34L52 25Z',
    '#f7a34d',
  ) +
  line('M26 20V15L31 19 M61 19L66 15V21', '#dc6a5a', 2.4) +
  rep(2, (i) =>
    move(35 + 22 * i, 35, dot(0, 0, 2.7, 3.3, ink) + dot(0, -1, 1, 1, ivory)),
  ) +
  line(
    'M41 42Q43 45 46 41Q49 45 51 42 M22 39L14 37M22 43L15 44M71 39L78 37M71 43L79 44',
    ink,
    1.8,
  ) +
  dot(46, 39, 2.2, 1.6, '#cb654f') +
  rect(25, 49, 42, 6, 3, '#f64d38', 1.8) +
  dot(46, 55, 5, 5, gold, 1.7) +
  line('M35 63V70 M57 63V70 M46 63V71', ink, 2) +
  path(
    'M27 58H13Q7 52 12 48Q17 44 23 49L31 57 M66 51L73 44Q78 40 81 46Q85 55 66 59',
    ivory,
    2,
  )
await save('cat', 84, 76, cat, 4)
for (const burnt of [false, true]) {
  const border = burnt ? '#160f20' : '#833c1f'
  const fish =
    path(
      'M44 13Q25 -9 5 11Q-3 18 7 25Q26 41 44 22L56 30L53 18L56 5Z',
      burnt ? '#463c49' : '#f8ac39',
      2.5,
      border,
    ) +
    line(
      'M16 6Q23 17 15 28 M44 12L44 23 M6 20L11 21L13 20 M23 12L32 24 M31 10L39 20 M22 19L27 25 M25 22L34 11 M32 24L39 16',
      burnt ? '#1e1726' : '#be6321',
      1.7,
    ) +
    dot(10, 14, 3.2, 3.2, burnt ? '#fc6543' : border) +
    dot(9, 13, 1.3, 1.3, ivory) +
    line('M20 6Q28 4 36 10', burnt ? '#968495' : '#ffe6a2', 2)
  await save(burnt ? 'burnt' : 'fish', 58, 34, fish, 5)
}
const cocoa = '#5b3035'
const bread =
  path(
    'M14 53Q3 50 3 33Q1 4 60 3Q118 3 118 33Q118 48 107 53L109 109Q109 123 95 123H26Q12 123 12 107Z',
    '#c55e2c',
    4,
    cocoa,
  ) +
  path(
    'M22 49Q11 47 11 33Q11 11 60 11Q108 11 108 32Q109 45 98 48L100 107Q100 114 91 114H28Q21 114 21 104Z',
    '#ffcb71',
    2.5,
    '#f68837',
  ) +
  path(
    'M26 46 Q14 34 25 26Q42 16 72 18Q94 19 101 34L92 50L93 99Q93 107 87 107H32Q26 106 27 95Z',
    '#ffe698',
  ) +
  rep(18, (i) =>
    dot(
      33 + ((i * 29) % 53),
      25 + ((i * 47) % 71),
      1.8 + (i % 3),
      1 + (i % 2),
      '#e6a447',
    ),
  ) +
  group(
    'rotate(-11 59 64)',
    rect(40, 48, 38, 28, 6, gold, 2.5, '#db8f33') +
      rect(40, 45, 38, 24, 6, '#fff2ac', 2, '#e3b350') +
      reflection(46, 48, 16),
  )
await save('toast', 121, 126, bread, 3)
const toaster =
  rect(23, 93, 186, 24, 7, ink) +
  rect(3, 4, 213, 103, 23, '#a52e3b', 4) +
  rect(6, 7, 206, 83, 19, '#f44238') +
  rect(9, 9, 199, 38, 15, '#ff6a48') +
  rect(17, 11, 175, 11, 4, '#9c2939', 2) +
  rect(19, 12, 171, 7, 3, ink) +
  rect(12, 86, 197, 16, 5, '#9fbac2', 2) +
  rect(16, 87, 185, 6, 2, ivory) +
  rect(138, 33, 64, 51, 13, '#b12536', 2) +
  dot(170, 58, 22, 22, ivory, 2.8) +
  dot(170, 58, 16, 16, '#7591aa', 2) +
  group('rotate(25 170 58)', rect(166, 43, 8, 28, 4, ivory, 2)) +
  rect(214, 31, 6, 54, 2, '#93aabb', 2) +
  rect(209, 42, 25, 12, 4, '#364154', 2.5) +
  rect(29, 48, 83, 20, 10, '#a62d38') +
  rep(3, (i) =>
    rect(37 + i * 24, 52, 18, 11, 2, i === 2 ? '#ff6849' : gold, 1.6, cocoa),
  ) +
  line('M19 35H63 M71 35H79', '#fff4d4', 4)
await save('toaster', 236, 119, toaster, 2)
const inside =
  dot(90, 90, 87, 87, '#259566', 4, '#184832') +
  dot(90, 90, 79, 79, '#c2ed84') +
  dot(90, 90, 73, 73, '#fff3bb') +
  dot(90, 90, 68, 68, '#ec3540') +
  dot(85, 83, 61, 60, '#ff5b50') +
  rep(12, (i) =>
    group(
      'rotate(' + i * 30 + ' 90 90)',
      path('M90 55Q80 43 90 39Q100 43 90 55Z', ink) + dot(89, 43, 1.4, 2.3, '#b77d60'),
    ),
  ) +
  rep(5, (i) =>
    group(
      'rotate(' + (i * 72 + 15) + ' 90 90)',
      path('M90 78Q82 68 90 65Q98 68 90 78Z', ink),
    ),
  ) +
  line('M31 87Q33 56 59 40', '#ffac81', 3)
await save('inside', 180, 180, inside, 3)
const glaze = ['#ffcb55', '#673037', '#86ce88', '#fa828d', '#b38de8', '#6cbdde']
const topping = ['#9b452f', '#ffd8a9', '#fffcba', '#fff0ce', '#ffcd5d', '#d5feff']
for (let i = 0; i < 6; i++) {
  const ring =
    dot(30, 30, 22, 20, 'none', 15, cocoa) +
    dot(30, 29, 22, 20, 'none', 12.6, '#e18134') +
    dot(30, 26, 21, 18.5, 'none', 11, glaze[i]) +
    rep(15, (k) =>
      group(
        'rotate(' + 24 * k + ' 30 27)',
        rect(
          ((k * 41) % 7) + 24,
          7 + (k % 2) * 2,
          5,
          2.4,
          1.2,
          k % 3 ? topping[i] : ivory,
        ),
      ),
    ) +
    line('M10 23 Q12 13 21 10', '#ffffff81', 2)
  await save('ring' + i, 60, 60, ring)
}
for (let i = 0; i < 4; i++) {
  const color = ['#ff8698', '#87d591', '#ffdb70', '#a46751'][i]
  const shadow = ['#cb4864', '#319660', '#ea9440', '#673c3d'][i]
  const scoop =
    path('M14 46H60L38 105Q37 107 35 105Z', '#d78339', 2.6, cocoa) +
    path('M17 52L55 52L36 99Z', '#f6b955') +
    line('M19 59L43 80M32 55L49 70M48 56L27 78M48 69L31 87M28 77L39 88', '#b76429', 2.1) +
    dot(37, 32, 30, 30, shadow, 2.6, cocoa) +
    dot(34, 29, 27, 26, color) +
    rep(5, (k) => dot(13 + 12 * k, 51 - (k % 2) * 2, 10, 8, shadow, 1.6, cocoa)) +
    path(
      'M6 47Q6 37 14 37H60Q75 47 63 53Q56 55 49 48Q42 57 35 50Q23 56 17 49Q12 55 6 47Z',
      color,
    ) +
    rep(11, (k) =>
      dot(
        16 + ((k * 17) % 41),
        17 + ((k * 23) % 26),
        2 + (k % 2),
        1.7 + (k % 3),
        k % 3 ? shadow : '#fff2ba',
      ),
    ) +
    line('M14 26 Q16 14 29 10', '#fff9dbb6', 3.1)
  await save('scoop' + i, 74, 108, scoop, 3)
}
const rice =
  path(
    'M19 73Q0 73 4 56Q11 28 27 10Q37 -1 49 10Q66 29 73 55Q79 73 59 73Z',
    ivory,
    3,
    cocoa,
  ) +
  path('M5 54 Q12 65 37 63L72 54Q76 71 57 71H21Q3 71 5 54Z', '#edd4a6') +
  rep(19, (i) => dot(20 + ((i * 19) % 34), 22 + ((i * 29) % 36), 2.6, 1.4, '#ecd3a7')) +
  rect(24, 39, 29, 35, 3, '#122d31', 2.2) +
  path('M26 42H50L26 60Z', '#305557') +
  line('M28 43V67', '#61837f', 2)
await save('onigiri', 78, 78, rice)
const bean = group(
  'rotate(24 14 17)',
  dot(14, 17, 11, 16, '#8c4325', 2.1, cocoa) +
    dot(11, 14, 7, 11, '#b35c2f') +
    line('M14 2Q22 8 13 17T14 32', '#51212a', 2.4) +
    line('M7 15Q7 9 11 7', '#ffd393', 1.8),
)
await save('bean', 28, 34, bean, 6)
const cup =
  rect(31, 12, 13, 17, 5, ivory, 1.9) +
  rect(32, 16, 8, 9, 4, '#885137', 1.7) +
  dot(19, 35, 17, 4, '#c4d4d4', 1.7) +
  path('M2 9H36L33 28Q30 38 18 36Q6 36 5 27Z', '#b5ced4', 2) +
  path('M4 10H30V27Q27 34 18 33Q9 32 7 26Z', ivory) +
  dot(19, 9, 17, 7, ivory, 1.5) +
  dot(19, 9, 14, 5, '#653025') +
  dot(18, 10, 10, 3, '#b76534') +
  line('M12 11Q14 8 22 10', '#f2bd76', 1.4)
await save('cup', 46, 40, cup, 5)
const pancake =
  rect(2, 9, 216, 30, 14, '#c37531', 3, '#833728') +
  rect(3, 12, 214, 21, 10, '#ffc261') +
  dot(110, 15, 106, 12, '#e38b3a', 2, '#a9472c') +
  dot(110, 13, 97, 9, '#ffb147') +
  rep(15, (i) =>
    dot(
      24 + ((i * 37) % 174),
      9 + ((i * 17) % 9),
      2.3 + (i % 4),
      1.8,
      i % 3 ? '#de812d' : '#ffd379',
    ),
  ) +
  line('M14 24Q28 29 58 29 M66 30H79', '#fff1ad', 2.6)
await save('pancake', 220, 42, pancake, 3)
const berry =
  path('M2 23Q7 1 17 2Q29 1 33 23Q34 36 18 37Q0 37 2 23Z', '#e83243', 2.7, '#842337') +
  path('M8 19Q13 2 21 6L25 11Q13 9 9 25Z', '#ff7d6a') +
  rep(7, (i) => dot(9 + ((i * 11) % 17), 12 + ((i * 9) % 18), 1.2, 1.9, '#ffc073')) +
  dot(11, 13, 2.5, 2, ivory)
const cake =
  rect(4, 40, 252, 107, 4, '#ffc566', 3, cocoa) +
  rep(2, (k) =>
    move(
      5,
      65 + k * 57,
      rect(0, 0, 250, 20, 1, '#ffdf86') +
        rep(17, (i) =>
          dot(
            8 + ((i * 37) % 235),
            4 + ((i * 7) % 13),
            2.2 + (i % 3),
            1.3 + (i % 2),
            '#e49a48',
          ),
        ) +
        line('M0 20H250', '#b76330', 2.7),
    ),
  ) +
  rect(5, 86, 250, 34, 0, '#fffbdf') +
  rep(6, (i) =>
    move(
      9 + 41 * i,
      84,
      group('scale(1 .93)', berry) +
        dot(17, 26, 10, 7, '#ffaea0') +
        dot(17, 22, 6, 8, '#ffdfc7'),
    ),
  ) +
  rect(5, 115, 250, 5, 0, '#ffe9c7') +
  path(
    'M3 40Q3 34 12 34H247Q257 34 257 43V61Q245 74 226 59Q204 74 181 59Q159 73 139 60Q116 74 93 60Q68 74 49 59Q30 73 3 61Z',
    '#fffae7',
    3,
    '#693735',
  ) +
  rep(6, (i) =>
    move(
      8 + i * 42,
      1,
      berry + dot(17, 37, 18, 6, '#ffe6ca') + dot(17, 41, 20, 7, '#fffef6'),
    ),
  ) +
  line('M13 52H245', '#fff', 3)
await save('cake', 260, 150, cake, 3)
await save(
  'fishcake',
  66,
  44,
  path('M2 35Q4 10 29 8H57Q69 16 62 35Z', '#d74359', 2.5, cocoa) +
    path('M4 34Q6 11 28 11L54 11Q42 20 43 34Z', '#fe8c88') +
    path('M6 35Q9 15 26 15T46 35Z', ivory, 1.6, cocoa) +
    line('M16 28Q19 17 29 21Q38 26 29 31Q24 33 22 27L28 26', '#f45a75', 2.5),
)
await save(
  'tamago',
  64,
  44,
  rect(3, 6, 58, 33, 11, '#f09327', 2.4, cocoa) +
    rect(5, 8, 47, 23, 9, '#ffd75a') +
    rect(5, 14, 45, 23, 10, '#ffe899', 1.7, cocoa) +
    line('M12 29Q25 11 42 26T31 27H23', '#f4a433', 3) +
    reflection(14, 10, 13),
)
await save(
  'tomato',
  40,
  46,
  dot(20, 25, 18, 18, '#d52f3b', 2.7, cocoa) +
    dot(17, 22, 14.5, 13.5, '#fb5343') +
    path(
      'M19 9L23 2L25 9L35 10L26 14L25 21L18 14L10 17L13 10L7 6Z',
      '#589244',
      1.8,
      '#215531',
    ) +
    dot(11, 19, 4, 3, ivory),
)
await save(
  'broccoli',
  48,
  46,
  path('M18 42L16 24L35 22L28 42Z', '#9ec23f', 2.5, '#2f502f') +
    line('M14 23L22 35L33 23', '#567e37', 3) +
    rep(5, (i) =>
      move(
        [13, 34, 23, 9, 28][i],
        [16, 17, 11, 24, 23][i],
        dot(0, 0, 9, 9, '#439244', 2, '#21452b') + dot(-2, -3, 5, 4, '#80c64a'),
      ),
    ),
)
await save(
  'chicken',
  54,
  44,
  path(
    'M5 35Q-2 21 10 13Q11 5 27 5Q39 2 41 12Q53 16 51 30Q48 42 33 40Q15 45 5 35Z',
    '#ad4f24',
    2.5,
    cocoa,
  ) +
    dot(18, 23, 14, 11, '#e89035') +
    dot(34, 21, 15, 8, '#e37c30') +
    rep(12, (i) =>
      dot(
        12 + ((i * 7) % 31),
        12 + ((i * 13) % 20),
        3.1,
        2.4,
        i % 2 ? '#ca6223' : '#ffb853',
      ),
    ),
)
await save(
  'shrimp',
  50,
  46,
  path('M16 26L8 37L6 29L1 31L4 19L9 12L22 17Z', '#ef5141', 1.8, cocoa) +
    path('M10 11Q14 4 32 8Q47 12 48 28Q43 39 34 40L18 27Z', '#ed9229', 2.4, cocoa) +
    path('M11 13L21 9L35 12L43 24L35 32L20 23Z', '#ffd45b') +
    line('M18 19L20 17M26 22L32 19M36 25L37 27', '#d47720', 2.7),
)
await save(
  'popcorn',
  28,
  28,
  path(
    'M4 14Q-1 5 9 6Q15 -3 21 8Q30 8 25 17Q26 28 16 24Q5 30 6 20Q-3 20 4 14Z',
    '#ffcb58',
    2.5,
    cocoa,
  ) +
    dot(14, 9, 6, 6, ivory) +
    dot(8, 13, 5, 5, ivory) +
    dot(21, 14, 5, 5, ivory) +
    dot(11, 20, 4, 4, ivory) +
    dot(14, 16, 3, 3, '#d58428'),
  6,
)
