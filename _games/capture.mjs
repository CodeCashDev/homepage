// Capture the actual game renderer and controls, with fixed seeds and taps.
// Run from a disposable directory with Playwright and sharp installed.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import catalog from './catalog.mjs'
import { previews } from './social.mjs'
import { isShort } from '../games/rules.js'
const require = createRequire(resolve('package.json'))
const { chromium } = require('playwright')
const sharp = require('sharp')
const root = fileURLToPath(new URL('../', import.meta.url))
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-gpu'] })
const page = await browser.newPage({
  viewport: { width: 720, height: 1080 },
  locale: 'ja-JP',
})
const selected = process.argv.slice(2)
const scale = 4
const host = 'http://capture.invalid'
await page.route('**/*', (route) => {
  const url = new URL(route.request().url())
  if (url.origin !== host) return route.abort()
  if (url.pathname === '/')
    return route.fulfill({
      contentType: 'text/html',
      body: '<meta charset="utf-8"><link rel="stylesheet" href="/assets/showcase.css"><link rel="stylesheet" href="/games/style.css"><canvas width="1440" height="2160"></canvas><img id="city" src="/games/art/city.png"><img id="jet" src="/games/art/jet.png"><img id="river" src="/games/yoidama/river.webp">',
    })
  return route.fulfill({ path: root + url.pathname.slice(1) })
})
try {
  await page.goto(host)
  await page.evaluate(async (scale) => {
    const { createRun, premiere } = await import('/games/replay.js?v=8')
    const { loadClassic, c, background } = await import('/games/paint.js?v=7')
    const { loadScene } = await import('/games/premiere/view.js?v=8')
    const { createView } = await import('/games/yoidama/view.js?v=7')
    await Promise.all(
      ['700 16px jp', '500 14px number', '650 24px outfit'].map((font) =>
        document.fonts.load(font),
      ),
    )
    await Promise.all([...document.images].map((im) => im.decode()))
    c.setTransform(scale, 0, 0, scale, 0, 0)
    window.capture = async (id) => {
      const seed =
        { brake: 31, guard: 35, haul: 7, rice: 551, coffee: 1, cake: 1, taiyaki: 37 }[
          id
        ] ?? 1
      const run = createRun(id, seed, undefined, true)
      let render
      if (premiere(id)) render = (await loadScene(id, c, false)).render
      else if (id === 'yoidama') render = createView(c)
      else {
        await loadClassic(id)
        render = (_, round) => {
          background()
          round.draw()
        }
      }
      const draw = () => {
        c.save()
        render(run.g, run.round)
        c.restore()
      }
      const step = (n) => {
        for (let i = 0; i < n && !run.end; i++) {
          run.step()
          if (id === 'neon' && run.frame % 2 === 0 && n - i < 35) draw()
          if (id === 'yoidama' && run.frame % 24 === 0) draw()
        }
      }
      const at = (frame) => step(frame - run.frame)
      const press = (x, y) => run.input(0, x, y)
      const tap = (x, y) => {
        press(x, y)
        run.input(2)
      }
      const canvas = (w, h) => {
        const surface = document.createElement('canvas')
        surface.width = w
        surface.height = h
        const dest = surface.getContext('2d')
        dest.imageSmoothingQuality = 'high'
        return dest
      }
      const crop = (x, y, w, h) => {
        const surface = canvas(w * scale, h * scale)
        surface.drawImage(
          c.canvas,
          x * scale,
          y * scale,
          w * scale,
          h * scale,
          0,
          0,
          w * scale,
          h * scale,
        )
        return surface.canvas
      }
      const png = (frame) => frame.toDataURL().split(',')[1]
      // A single portrait frame supplies both the track and the timing strip.
      const cab = (height) => {
        const surface = canvas(360 * scale, height * scale)
        surface.drawImage(crop(0, 281 - (height - 58), 360, height - 58), 0, 0)
        surface.drawImage(crop(0, 382, 360, 58), 0, (height - 58) * scale)
        return surface.canvas
      }
      function wide(frame) {
        const dest = canvas(1958, 800)
        dest.fillStyle = '#0a131e'
        dest.fillRect(0, 0, 1958, 800)
        // Extend the scene under the site title, without covering the play area.
        dest.save()
        dest.filter = 'blur(40px)'
        dest.globalAlpha = 0.65
        dest.drawImage(frame, -80, -80, 2120, 960)
        dest.restore()
        const width = (800 * frame.width) / frame.height
        const scene = canvas(width, 800)
        scene.drawImage(frame, 0, 0, width, 800)
        scene.globalCompositeOperation = 'destination-in'
        const g = scene.createLinearGradient(0, 0, width, 0)
        g.addColorStop(0, 'transparent')
        g.addColorStop(0.17, '#fff')
        g.addColorStop(1, '#fff')
        scene.fillStyle = g
        scene.fillRect(0, 0, width, 800)
        dest.drawImage(scene.canvas, 1958 - width, 0)
        return png(dest.canvas)
      }
      let bounds, hero
      switch (id) {
        case 'brake':
          at(48)
          press(172, 481)
          at(292)
          run.input(2)
          at(454)
          press(172, 481)
          at(644)
          draw()
          return { cover: png(cab(225)), hero: wide(cab(268)) }
        case 'haul': {
          for (const t of [0, 148, 355, 476]) {
            at(t)
            tap(180, 200)
          }
          at(541)
          draw()
          const cover = png(crop(0, 182, 360, 225))
          at(622)
          tap(180, 200)
          at(668)
          draw()
          return { cover, hero: wide(crop(0, 102, 360, 326)) }
        }
        case 'guard':
          for (const [frame, x, y, u, v, duration] of [
            [48, 85, 250, 277, 245, 22],
            [301, 53, 322, 196, 255, 13],
            [442, 149, 245, 290, 317, 13],
            [571, 129, 252, 280, 300, 13],
            [954, 165, 255, 307, 324, 13],
          ]) {
            at(frame)
            press(x, y)
            for (let t = 3; t < duration; t += 3) {
              at(frame + t)
              run.input(
                1,
                Math.round(x + ((u - x) * t) / duration),
                Math.round(y + ((v - y) * t) / duration),
              )
            }
            at(frame + duration)
            run.input(5, u, v)
          }
          at(978)
          draw()
          hero = wide(crop(0, 156, 360, 284))
          bounds = [0, 204, 360, 225]
          break
        case 'neon':
          step(171)
          tap(80, 222)
          step(9)
          bounds = [0, 135, 360, 225]
          break
        case 'yoidama':
          for (let i = 0; i < 51 && !run.end; i++) {
            tap(i === 0 ? 102 : 41 + ((i * 83) % 276), 238)
            step(105)
          }
          step(60)
          bounds = [0, 206, 360, 225]
          break
        case 'pudding':
          step(128)
          tap(160, 201)
          step(47)
          bounds = [0, 139, 360, 225]
          break
        case 'sushi':
          for (const f of [95, 92, 78, 75, 65]) {
            step(f)
            tap(180, 152)
            step(32)
          }
          step(34)
          bounds = [0, 147, 360, 225]
          break
        case 'soda':
          press(164, 350)
          step(119)
          bounds = [0, 107, 360, 225]
          break
        case 'donuts':
          step(60)
          bounds = [16, 129, 328, 205]
          break
        case 'taiyaki':
          step(210)
          tap(103, 318)
          bounds = [0, 153, 360, 225]
          break
        case 'toast':
          tap(151, 369)
          step(599)
          tap(160, 378)
          step(9)
          bounds = [4, 124, 352, 220]
          break
        case 'melon':
          step(258)
          tap(180, 211)
          step(25)
          bounds = [0, 100, 360, 225]
          break
        case 'ice':
          step(90)
          bounds = [0, 85, 360, 225]
          break
        case 'rice':
          step(25)
          bounds = [52, 153, 256, 160]
          break
        case 'dango':
          step(74)
          bounds = [0, 54, 360, 225]
          break
        case 'coffee':
          for (const pt of [
            [180, 300],
            [82, 300],
            [82, 202],
            [180, 202],
            [278, 202],
            [278, 104],
            [180, 104],
          ]) {
            tap(...pt)
            step(9)
          }
          bounds = [12, 54, 336, 210]
          break
        case 'pancake':
          step(34)
          bounds = [0, 69, 360, 225]
          break
        case 'bento':
          tap(73, 149)
          step(7)
          tap(286, 238)
          step(22)
          bounds = [14, 99, 332, 207.5]
          break
        case 'popcorn':
          step(143)
          bounds = [0, 51, 360, 225]
          break
        case 'candy':
          step(41)
          tap(143, 190)
          step(12)
          bounds = [0, 79, 360, 225]
          break
        case 'cake':
          step(16)
          tap(170, 200)
          step(36)
          bounds = [0, 100, 360, 225]
          break
        default:
          throw Error('No capture defined for ' + id)
      }
      draw()
      return { cover: png(crop(...bounds)), hero }
    }
  }, scale)
  for (const [id] of catalog) {
    if (isShort(id) || (selected.length && !selected.includes(id))) continue
    const { cover, hero } = await page.evaluate((id) => window.capture(id), id)
    await sharp(Buffer.from(cover, 'base64'))
      .resize(800, 500)
      .webp({ quality: 88, effort: 5 })
      .toFile(root + 'games/covers/' + id + '.webp')
    if (hero)
      await sharp(Buffer.from(hero, 'base64'))
        .webp({ quality: 89, effort: 5 })
        .toFile(root + 'assets/' + id + '.webp')
    console.log(id)
  }
  if (!selected.length || selected.some((id) => ['brake', 'haul', 'guard'].includes(id)))
    await previews(page, sharp, root)
} finally {
  await browser.close()
}
