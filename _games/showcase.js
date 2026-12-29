// The lobby, studio banners and link previews use the same players as the games.
import {
  pen,
  ink,
  coral,
  gold,
  white,
  cream,
  baseball,
  sparkle,
  label,
} from '../games/shiokaze/art.js'
import { drawHitter } from '../games/shiokaze/hitter.js'
import { makePark } from '../games/shiokaze/park.js'
import { burst } from '../games/shorts/ink.js'

function flare(p, x, y, scale) {
  p.at(x, y, scale, -17, () => {
    burst(p, 0, 0, 150, coral, 13, 0.36)
    burst(p, 0, 0, 115, gold, 13, 0.36)
    p.oval(0, 0, 43, 43, white)
    for (const [x, y, z] of [
      [-124, -111, 17],
      [-115, 137, 12],
      [184, 31, 19],
      [35, 99, 14],
      [18, -153, 13],
    ])
      sparkle(p, x, y, z, cream)
  })
}
function homer(p, park, hero = false) {
  const { c, at, line } = p
  c.drawImage(park, hero ? -590 : -460, -530, hero ? 2230 : 2100, 1200)
  at(-332, -450, 1.86, 0, () => {
    drawHitter(p, { x: 593, y: 391 }, { swing: 1, level: 0, t: 0.4 })
  })
  flare(p, 767, 279, 1.1)
  at(898, 149, 1, -38, () => {
    p.path('M0 -96L-214 -39L-144 -32L-292 11L-117 32L-179 63L-15 83Z', coral, ink, 5)
    p.path('M-3 -74L-165 -42L-99 -34L-226 6L-64 26L-126 54L4 61Z', gold, null)
    p.path('M0 -39L-171 4L-3 33Z', white, null)
    baseball(p, 0, 0, 106, 58)
    for (let i = 0; i < 4; i++)
      line(69 - i * 13, 114 + i * 12, 2 - i * 27, 111 + i * 12, white, 5 - i)
  })
  for (const [x, y, z] of [
    [1053, 46, 20],
    [670, 193, 11],
    [893, 303, 13],
    [509, 92, 16],
  ])
    sparkle(p, x, y, z, '#fffec4', 22)
  if (hero) {
    for (let i = 0; i < 4; i++)
      line(220 - 46 * i, 545 + 23 * i, 64 - 14 * i, 558 + 23 * i, '#fff3a8', 6)
  }
}
function background(p, origin = 550) {
  p.box(-950, -350, 3180, 1560, '#ffda53')
  p.at(origin, 361, 1, -4, () => {
    for (let i = 0; i < 20; i++)
      p.at(0, 0, 1, i * 18, () => p.path('M0 0L2500 -210V210Z', '#ffefa1', null))
  })
  p.dots(-900, 0, 2930, 810, '#d6701b38', 13, 2.3)
}
function balloon(p, x, y, degrees, side, text, accent) {
  p.at(x, y, 1, degrees, () => {
    p.at(
      0,
      0,
      side,
      0,
      () =>
        p.path(
          'M-4 -74C-166 -73 -149 85 15 69L45 100L50 64C174 28 119 -78 -4 -74Z',
          white,
          ink,
          9,
        ),
      1,
    )
    label(p, text, 1, -7, 78, accent, accent, 0, 157)
  })
}
function excuse(p, cast) {
  for (const [x, y, s, turn, id] of [
    [192, 297, 2.56, -12, 3],
    [900, 294, 2.58, 10, 4],
    [550, 265, 3.06, 0, 0],
  ]) {
    p.at(x, y, s, turn, () => p.c.drawImage(cast[id], -90, -90, 180, 246))
  }
  balloon(p, 172, 105, -12, 1, '?!', ink)
  balloon(p, 918, 101, 12, -1, '!!', coral)
}
function title(p, id, x, y, scale) {
  const field = id === 'shiokaze'
  const parts = field
    ? [
        ['潮風', -339, '#fffef1', 152, 306],
        ['ホームラン', 155, gold, 148, 674],
      ]
    : [
        ['その', -394, cream, 108, 202],
        ['言い訳', -111, '#ff5646', 136, 363],
        ['、通る？', 273, white, 128, 405],
      ]
  p.at(x, y, scale, field ? -5 : -3, () => {
    p.c.transform(1, 0, -0.105, 1, 0, 0)
    for (const [lift, stroke, color] of [
      [12, 42, ink],
      [0, 38, ink],
      [0, 23, white],
      [0, 13, field ? '#9e3028' : ink],
      [0, 0, null],
    ]) {
      for (const [str, offset, tint, size, w] of parts) {
        label(p, str, offset, lift, size, color || tint, color, stroke, w)
      }
    }
  })
}
export async function castImages(portrait) {
  const cast = {}
  for (const id of [0, 3, 4]) {
    const image = new Image()
    const src =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1968" viewBox="0 0 180 246">' +
      portrait(id, id === 0, id === 4) +
      '</svg>'
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src)
    await image.decode()
    cast[id] = image
  }
  return cast
}

export function createPrinter(cast) {
  const park = makePark(0, null, 1.75)
  return function print(id, mode, w, h) {
    const canvas = document.createElement('canvas')
    canvas.width = w * 2
    canvas.height = h * 2
    const p = pen(canvas.getContext('2d'))
    p.c.scale(2, 2)
    const { at } = p
    if (mode === 'pair') {
      // Split the frame diagonally with a single ink line like a comic.
      background(p)
      at(476, 37, 0.86, 0, () => excuse(p, cast))
      p.cut('M-10 -10H697L503 645H-10Z', () => at(-36, 13, 1.03, 0, () => homer(p, park)))
      p.line(695, -4, 504, 640, ink, 18)
      p.line(695, -4, 504, 640, white, 8)
      flare(p, 583, 244, 0.69)
      baseball(p, 612, 204, 72, 29)
      at(602, 506, 1, -4, () => {
        p.path('M-461 -81H477L405 84H-505Z', ink, cream, 8)
        label(
          p,
          id === 'portal' ? 'スキマプレイ' : 'CodeTas',
          0,
          -2,
          119,
          white,
          ink,
          0,
          807,
          id === 'portal' ? 'dela' : 'outfit',
        )
        sparkle(p, -410, -20, 19, gold)
        sparkle(p, 411, -19, 19, gold)
      })
    } else if (mode === 'hero') {
      if (id === 'shiokaze') {
        at(702, -6, 1.23, 0, () => homer(p, park, true))
      } else {
        background(p, 1390)
        at(679, 57, 1.205, 0, () => excuse(p, cast))
      }
    } else {
      const factor = w / 1100
      const y = mode === 'social' ? -14 : 0
      at(0, y, factor, 0, () => {
        if (id === 'shiokaze') homer(p, park)
        else {
          background(p)
          excuse(p, cast)
        }
        if (mode !== 'cover') title(p, id, 550, mode === 'social' ? 465 : 506, 0.96)
      })
    }
    return canvas.toDataURL().split(',')[1]
  }
}
