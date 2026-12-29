// Run in the same disposable directory as capture.mjs, see README.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { releases, photoGames } from '../games/rules.js'
const require = createRequire(resolve('package.json'))
const { chromium } = require('playwright')
const sharp = require('sharp')
const root = fileURLToPath(new URL('../', import.meta.url))
const host = 'http://print.invalid'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ locale: 'ja-JP' })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== host) return route.abort()
    if (url.pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<meta charset="utf-8"><link rel="stylesheet" href="/assets/showcase.css"><link rel="stylesheet" href="/games/style.css"><link rel="stylesheet" href="/games/shorts/type.css">',
      })
    return route.fulfill({ path: root + url.pathname.slice(1) })
  })
  await page.goto(host)
  await page.evaluate(async () => {
    const { poster } = await import('/_games/shorts-covers.js')
    const { arcade } = await import('/_games/arcade-covers.js')
    await Promise.all(
      ['400 26px dela', '400 24px yusei', '800 26px jp', '800 26px outfit'].map(
        async (name) => {
          if (!(await document.fonts.load(name)).length) throw Error(name)
        },
      ),
    )
    window.render = (id, format, w, h) => {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      poster(canvas, id, format, arcade[id])
      return canvas.toDataURL().split(',')[1]
    }
  })
  const render = async (id, format, w, h) => {
    const raw = await page.evaluate(
      (args) => window.render(...args),
      [id, format, w * 2, h * 2],
    )
    return sharp(Buffer.from(raw, 'base64')).resize(w, h)
  }
  for (const id of process.argv.includes('--all')
    ? [...releases, ...photoGames]
    : releases) {
    const box = await render(id, 'box', 900, 1000)
    await box
      .webp({ quality: 88, effort: 5 })
      .toFile(root + 'games/shorts/' + id + '.webp')
    const wide = await render(id, 'wide', 1200, 600)
    await wide
      .clone()
      .webp({ quality: 88 })
      .toFile(root + 'games/shorts/' + id + '-wide.webp')
    await wide
      .extend({ top: 15, bottom: 15, extendWith: 'copy' })
      .jpeg({ quality: 87, mozjpeg: true })
      .toFile(root + 'games/social/' + id + '.jpg')
    const image = await render(id, 'cover', 800, 500)
    await image.webp({ quality: 87 }).toFile(root + 'games/covers/' + id + '.webp')
    const hero = await render(id, 'hero', 1958, 800)
    await hero.webp({ quality: 87 }).toFile(root + 'assets/' + id + '.webp')
    console.log('Printed', id)
  }
  for (const kind of ['studio', 'portal', 'archive']) {
    const data = await page.evaluate(
      async ({ kind, releases }) => {
        const { shareCover } = await import('/_games/shorts-covers.js')
        const canvas = document.createElement('canvas')
        canvas.width = 2400
        canvas.height = 1260
        await shareCover(canvas, kind, releases)
        return canvas.toDataURL().split(',')[1]
      },
      { kind, releases },
    )
    const image = sharp(Buffer.from(data, 'base64')).resize(1200, 630)
    if (kind === 'studio')
      await image.png({ palette: true, quality: 95 }).toFile(root + 'ogp.png')
    else
      await image
        .jpeg({ quality: 89, mozjpeg: true })
        .toFile(root + 'games/social/' + kind + '.jpg')
    console.log('Printed', kind)
  }
} finally {
  await browser.close()
}
