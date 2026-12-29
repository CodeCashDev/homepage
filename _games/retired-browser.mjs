// Run from the temporary Playwright directory used for capture.mjs.
// Serve only checked-in files and stub the analytics library. No live requests.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import catalog from './catalog.mjs'
import { checkArcade } from './arcade-browser.mjs'
import { checkShorts } from './shorts-browser.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const playwright = createRequire(resolve('package.json'))('playwright')
const host = 'https://www.codetas.com'
const engines = process.argv.slice(2)
for (const name of engines.length ? engines : ['chromium']) {
  const browser = await playwright[name].launch()
  try {
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 },
      locale: 'ja-JP',
      isMobile: true,
      hasTouch: true,
      serviceWorkers: 'block',
    })
    const errors = [],
      outside = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(30000)
    page.setDefaultNavigationTimeout(30000)
    const serve = (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== host) {
        outside.push(url.hostname)
        return route.fulfill({ contentType: 'application/javascript', body: '' })
      }
      const file =
        url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
      const fixture = file.replace(/^games\//, '_games/retired/')
      return route.fulfill({path: root + (existsSync(root+fixture) ? fixture : file)})
    }
    await page.route('**/*', serve)
    const el = (s) => page.locator(s)
    const text = (s) => el(s).textContent()
    const score = async () => Number((await text('#score')).replace(/\D/g, ''))
    async function open(id, query = '') {
      await page.goto(host + '/games/' + id + '/' + query)
      await page.waitForFunction(() => !document.querySelector('#start').disabled)
      assert.equal(await el('details.keys').count(), 1, id)
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        375,
        id,
      )
      // Control the simulation clock without synthesizing DOM input events.
      await page.evaluate(() => {
        window.now = performance.now()
        performance.now = () => window.now
      })
      if (await el('#start').isVisible()) await el('#start').tap()
      await el('#machine[data-state=playing]').waitFor()
    }
    const tick = (frames) =>
      page.evaluate(async (frames) => {
        while (frames > 0) {
          const count = Math.min(84, frames)
          window.now += (count * 1000) / 120
          frames -= count
          await new Promise((resolve) => requestAnimationFrame(() => resolve()))
        }
        await new Promise((resolve) => requestAnimationFrame(() => resolve()))
      }, frames)
    const observed = () =>
      page.evaluate(() =>
        (window.dataLayer || [])
          .filter((e) => e[1] === 'game_first_action')
          .map((e) => e[2]),
      )
    const inside = (selector) =>
      page.waitForFunction((selector) => {
        const rect = document.querySelector(selector).getBoundingClientRect()
        return rect.height > 0 && rect.top >= 0 && rect.bottom <= innerHeight
      }, selector)
    for (const [id] of catalog) {
      await open(id)
      await inside('.stage > canvas')
      if (['pudding', 'neon', 'popcorn', 'taiyaki'].includes(id)) {
        await tick(1200)
        assert.equal(await el('#machine').getAttribute('data-state'), 'playing')
      }
      if (id === 'haul') {
        await el('.stage > canvas').tap()
        await tick(180)
        assert.equal(await score(), 1)
      }
      if (id === 'guard') {
        await el('.stage > canvas').tap()
        await tick(700)
        assert.equal(await score(), 0)
        await page.keyboard.press('ArrowUp')
        await tick(130)
        assert.equal(await score(), 1)
      }
      if (id === 'yoidama') {
        await page.setViewportSize({ width: 812, height: 375 })
        await inside('.stage > canvas')
        await el('#pause').tap()
        await page.setViewportSize({ width: 375, height: 812 })
        await inside('#resume')
        await page.keyboard.press('Enter')
        await el('#machine[data-state=playing]').waitFor()
      }
      assert.deepEqual(await observed(), [])
    }
    await checkShorts({ page, host, name, open, tick, inside })
    await checkArcade({ browser, host, name, route: serve })
    assert.deepEqual(outside, [])
    // A challenge with fixed station times. Restart after an early run to
    // check the old record, live lead, new personal best and X draft.
    const challenge = '?seed=31&goal=2500&r=7'
    await page.evaluate(() =>
      localStorage.setItem('oyatsu.stats', JSON.stringify('yes')),
    )
    await open('brake', challenge)
    await tick(160)
    await el('#pause').tap()
    await tick(900)
    await el('#resume').tap()
    await tick(144)
    await el('.stage > canvas').tap()
    await tick(30)
    assert.deepEqual(await observed(), [])
    const station = async (frames) => {
      await page.keyboard.down('Space')
      await tick(frames)
      await page.keyboard.up('Space')
      await tick(210)
    }
    const targets = [257, 196, 164]
    for (const t of targets) await station(t - 86)
    await el('#result').waitFor()
    const first = await score()
    assert(first > 0 && first < 1000)
    assert.equal(await text('#high'), await text('#total'))
    assert.deepEqual(await observed(), [
      { game_id: 'brake', via_challenge: 'yes', mode: 'duel', wait_band: '2_to_5s' },
    ])
    await el('#result .retry').tap()
    assert.equal(await text('#personal'), first + '点')
    await station(targets[0])
    assert.equal(await text('.hud div:first-child span'), 'ベスト超え！')
    await station(targets[1])
    await station(targets[2])
    await el('#result').waitFor()
    assert.equal(await text('#total'), '3,000点')
    assert.equal(await text('#high'), '3,000点')
    assert.match(await text('#record'), /挑戦ベスト更新/)
    assert.equal(
      await el('#result .retry').evaluate((b) => b === document.activeElement),
      true,
    )
    const draft = new URL(await el('#share').getAttribute('href'))
    assert.equal(draft.hostname, 'x.com')
    assert.match(draft.searchParams.get('hashtags'), /スキマプレイ/)
    const invite = new URL(draft.searchParams.get('url'))
    assert.equal(invite.searchParams.get('goal'), '3000')
    assert.equal(invite.searchParams.get('seed'), '31')
    assert.equal(invite.searchParams.get('r'), '7')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      el('#picture').tap(),
    ])
    const png = await readFile(await download.path())
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
    assert.equal(png.readUInt32BE(16), 1200)
    assert.equal(png.readUInt32BE(20), 675)
    assert.deepEqual(
      (await observed()).map((e) => e.wait_band),
      ['2_to_5s', 'under_2s'],
    )
    assert.deepEqual(outside, ['www.googletagmanager.com'])
    assert.deepEqual(errors, [])
    console.log(
      name,
      catalog.length,
      'games, orientation, first action, consent, retry, challenge and result image passed',
    )
  } finally {
    await browser.close()
  }
}
