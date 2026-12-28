export const c = globalThis.document?.querySelector('canvas')?.getContext('2d')
if (c) {
  c.scale(2, 2)
  c.lineJoin = 'round'
  c.lineCap = 'round'
}
export const ink = '#1c1e23',
  red = '#f36247',
  gold = '#ffd07d',
  mint = '#75dfc0',
  cream = '#f7efdc',
  blue = '#87c7fa',
  pink = '#fb978f'
export const palette = [pink, mint, gold, blue, '#c2a1ed', '#ff9b58']
const rooms = {
  pudding: ['bay', 'truck', 'custard', 'cone', 'cherry'],
  sushi: ['bar', 'salmon', 'maguro', 'egg'],
  soda: ['bay'],
  donuts: ['cafe', 'ring0', 'ring1', 'ring2', 'ring3', 'ring4', 'ring5'],
  taiyaki: ['festival', 'cat', 'fish', 'burnt'],
  toast: ['bakery', 'toast', 'toaster'],
  melon: ['bay', 'watermelon', 'inside'],
  ice: ['bay', 'scoop0', 'scoop1', 'scoop2', 'scoop3'],
  rice: ['field', 'onigiri'],
  dango: ['wood', 'cat'],
  coffee: ['cafe', 'bean', 'cup'],
  pancake: ['bakery', 'pancake'],
  bento: [
    'wood',
    'fishcake',
    'tamago',
    'tomato',
    'broccoli',
    'chicken',
    'shrimp',
    'onigiri',
    'egg',
    'salmon',
  ],
  popcorn: ['arcade', 'popcorn'],
  candy: ['board'],
  cake: ['bakery', 'cake'],
}
const assets = new Map()
let backdrop
export async function loadClassic(id) {
  if (!rooms[id]) return
  backdrop = rooms[id][0]
  await Promise.all(
    rooms[id].map(async (name) => {
      const img = new Image()
      img.src =
        name === 'watermelon'
          ? '/games/premiere/items.webp?v=7'
          : '/games/art/tiles/' + name + '.webp?v=7'
      await img.decode()
      assets.set(name, img)
    }),
  )
}
export function sprite(name, x, y, w, h) {
  const img = assets.get(name)
  if (!img) return
  if (name === 'watermelon')
    c.drawImage(img, 301, 241, 298, 238, x - w / 2, y - h / 2, w, h)
  else c.drawImage(img, x - w / 2, y - h / 2, w, h)
}
export function gradient(x, y, u, v, ...colors) {
  if (!assets.size) return colors[0]
  const g = c.createLinearGradient(x, y, u, v)
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  return g
}
function fill(color, line) {
  c.fillStyle = color
  c.fill()
  if (line) {
    c.lineWidth = line
    c.strokeStyle = '#201d2559'
    c.stroke()
  }
}
export function box(x, y, w, h, color = cream, r = 7, line = 1.1) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  fill(color, line)
}
export function dot(x, y, r, color, line = 0, ry = r) {
  c.beginPath()
  c.ellipse(x, y, r, ry, 0, 0, 7)
  fill(color, line)
}
export function poly(points, color, line = 1.2) {
  c.beginPath()
  for (const [x, y] of points) c.lineTo(x, y)
  c.closePath()
  fill(color, line)
}
export function label(str, x, y, size = 18, color = ink) {
  c.font = '750 ' + size + 'px jp,sans-serif'
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.fillStyle = color
  c.fillText(str, x, y, 344)
}
export function shine(x, y, s = 1) {
  dot(x - 5 * s, y - 6 * s, 4 * s, '#ffffffb3', 0, 2.7 * s)
  dot(x + 2 * s, y - 7 * s, 1.35 * s, '#ffffff90')
}
export function background() {
  c.fillStyle = '#211c1d'
  c.fillRect(0, 0, 360, 420)
  if (!backdrop) return
  sprite(backdrop, 180, 210, 420, 420)
  const weight = {
    bay: '14',
    bar: '24',
    wood: '2c',
    arcade: '42',
    festival: '48',
    field: '36',
    cafe: '45',
    bakery: '21',
    board: '2b',
  }[backdrop]
  box(0, 0, 360, 420, '#131419' + weight, 0, 0)
  box(0, 0, 360, 76, gradient(0, 0, 0, 76, '#100f13bd', '#16151988', '#0b162300'), 0, 0)
  box(0, 352, 360, 68, gradient(0, 352, 0, 420, '#14131700', '#15131bad'), 0, 0)
}
export function button(str, x, y, w, h, color = cream, size = 18) {
  box(x - w / 2, y - h / 2 + 3, w, h, '#140e125e', 7, 0)
  box(x - w / 2, y - h / 2, w, h, color, 7, 0)
  label(str, x, y, size, ink)
}
export function scene(x, y, scale, fn) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  fn()
  c.restore()
}
export function cat(x, y) {
  sprite('cat', x, y, 83, 75)
}
export function fish(x, y, bad) {
  dot(x, y + 2, 29, bad ? '#ff603342' : '#ffcd6438', 0, 18)
  sprite(bad ? 'burnt' : 'fish', x, y, 58, 34)
  if (bad) {
    dot(x + 17, y - 12, 8, '#a42516')
    label('×', x + 17, y - 12, 13, '#fff')
  }
}
export function truck(y, t, v) {
  scene(92, y, 1, () => {
    c.rotate(v * 0.00013)
    sprite('truck', 0, -22, 104, 45)
    scene(-15, -26, 1, () => {
      c.rotate(Math.sin(t * 12) * 0.031 + v * 0.0002)
      sprite('custard', 0, -22, 54, 48)
    })
  })
}
