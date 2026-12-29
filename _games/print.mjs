import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { published } from './catalog.mjs'
const require = createRequire(resolve('package.json'))
const { chromium } = require('playwright')
const sharp = require('sharp')
const root = fileURLToPath(new URL('../', import.meta.url))
const host = 'http://print.invalid'
const browser = await chromium.launch({ timeout: 90000 })
try {
  const page = await browser.newPage({ locale: 'ja-JP' })
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url())
    if (u.origin !== host) return route.abort()
    if (u.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<meta charset="utf-8"><link rel="stylesheet" href="/assets/showcase.css"><link rel="stylesheet" href="/games/style.css"><link rel="stylesheet" href="/games/shorts/type.css"><script src="/games/iiwake/art.js"></script>',
      })
    return route.fulfill({ path: root + u.pathname.slice(1) })
  })
  await page.goto(host)
  await page.evaluate(async () => {
    const { createPrinter, castImages } = await import('/_games/showcase.js')
    for (const name of ['400 88px dela', '800 24px jp', '800 96px outfit']) {
      if (!(await document.fonts.load(name)).length) throw Error(name)
    }
    window.drawCover = createPrinter(await castImages(speakerPortrait))
  })
  async function output(id, mode, w, h, path) {
    const data = await page.evaluate(
      (params) => window.drawCover(...params),
      [id, mode, w, h],
    )
    const image = sharp(Buffer.from(data, 'base64')).resize(w, h)
    const result = path.endsWith('.jpg')
      ? image.jpeg({ quality: 90, mozjpeg: true })
      : path.endsWith('.webp')
        ? image.webp({ quality: 89, effort: 5 })
        : image.png({ palette: true, quality: 96 })
    await result.toFile(root + path)
    console.log(path)
  }
  for (const [id] of published) {
    await output(id, 'title', 1100, 650, 'games/covers/' + id + '-title.webp')
    await output(id, 'cover', 800, 500, 'games/covers/' + id + '.webp')
    await output(id, 'social', 1200, 630, 'games/social/' + id + '.jpg')
    await output(id, 'hero', 1958, 800, 'assets/' + id + '.webp')
  }
  await output('portal', 'pair', 1200, 630, 'games/social/portal.jpg')
  await output('studio', 'pair', 1200, 630, 'ogp.png')
} finally {
  await browser.close()
}
