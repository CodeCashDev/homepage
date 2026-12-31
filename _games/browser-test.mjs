import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { published } from './catalog.mjs'
import { battingTest, touchTest } from './shiokaze/browser.mjs'
const root = fileURLToPath(new URL('../', import.meta.url))
const engines = process.argv.slice(2)
const playwright = createRequire(resolve('package.json'))('playwright')
const host = 'https://www.codetas.com'
const line = published.map(([id]) => id)
for (const name of engines.length ? engines : ['chromium']) {
  const browser = await playwright[name].launch({ timeout: 120000 })
  try {
    async function check(label, viewport, hasTouch, test) {
      const page = await browser.newPage({
        viewport,
        locale: 'ja-JP',
        hasTouch,
        isMobile: hasTouch,
        acceptDownloads: true,
        serviceWorkers: 'block',
      })
      const errors = [],
        external = []
      page.setDefaultTimeout(45000)
      page.setDefaultNavigationTimeout(90000)
      page.on('pageerror', (error) => {
        errors.push(error.message)
        console.error(error.message)
      })
      await page.route('**/*', (route) => {
        const u = new URL(route.request().url())
        if (
          u.protocol === 'file:' &&
          process.env.OFFLINE_FILE &&
          u.href === pathToFileURL(resolve(process.env.OFFLINE_FILE)).href
        )
          return route.continue()
        if (u.origin !== host) {
          external.push(u.hostname)
          return route.fulfill({ body: '', contentType: 'application/javascript' })
        }
        const filename = resolve(
          root,
          u.pathname.slice(1) + (u.pathname.endsWith('/') ? 'index.html' : ''),
        )
        if (!filename.startsWith(root) || !existsSync(filename)) {
          errors.push('Missing ' + u.pathname)
          return route.fulfill({ status: 404, body: '' })
        }
        return route.fulfill({ path: filename })
      })
      const snap = async (label) => {
        if (process.env.SCREEN_DIR) {
          await page.evaluate(() => document.fonts.ready)
          await page.screenshot({
            path: resolve(process.env.SCREEN_DIR, name + '-' + label + '.png'),
            animations: 'disabled',
          })
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        )
        assert.ok(overflow <= 1, label + ' overflows by ' + overflow)
      }
      try {
        await test({
          page,
          snap,
          url: process.env.OFFLINE_FILE
            ? pathToFileURL(resolve(process.env.OFFLINE_FILE)).href
            : host + '/games/shiokaze/',
          full: name === 'chromium',
          external,
        })
        assert.deepEqual(errors, [])
        if (label !== 'lobby') assert.deepEqual(external, [])
        console.log(name, label, 'passed')
      } catch (e) {
        if (process.env.SCREEN_DIR)
          await page.screenshot({
            path: resolve(process.env.SCREEN_DIR, name + '-' + label + '-failure.png'),
          })
        console.error(
          name,
          label,
          await page
            .locator('body')
            .innerText()
            .catch(() => ''),
          errors,
        )
        throw e
      } finally {
        await page.close()
      }
    }
    const desktop = { width: 1366, height: 768 }
    const mobile = { width: 390, height: 844 }
    if (!process.env.OFFLINE_FILE && !process.env.BATTING_ONLY)
      await check('lobby', desktop, false, async ({ page, snap, external }) => {
        const el = (s) => page.locator(s)
        const click = (s) => el(s).click()
        const go = (path) => page.goto(host + path)
        const cards = () =>
          el('.lineup article:visible').evaluateAll((els) => els.map((e) => e.dataset.id))
        await go('/games/')
        assert.deepEqual(await cards(), line)
        await snap('catalog')
        await click('[data-id="iiwake"] .like')
        await click('nav a[href$="#likes"]')
        await el('#list h2').filter({ hasText: 'お気に入り' }).waitFor()
        assert.deepEqual(await cards(), ['iiwake'])
        await click('nav a[href$="#records"]')
        await el('#list h2').filter({ hasText: '自己ベスト' }).waitFor()
        assert.deepEqual(await cards(), [])
        await click('#all')
        await el('#list h2').filter({ hasText: 'ゲーム一覧' }).waitFor()
        await click('.daily')
        await el('.dailyStats').waitFor()
        await click('[data-party=home]')
        await click('[data-party=solo]')
        await el('.tray').waitFor()
        await snap('iiwake-solo')
        await click('[data-party=home]')
        await snap('iiwake')
        await click('.portalBack')
        assert.equal(page.url(), host + '/games/')
        await click('[data-id=shiokaze] .play')
        await el('#play').waitFor()
        await click('.back')
        assert.equal(page.url(), host + '/games/')
        for (const item of ['privacy', 'terms', 'about', 'partners']) {
          await go('/games/' + item + '/')
          await el('.info h1').waitFor()
          assert.equal(await el('a[href*="/archive/"]').count(), 0)
        }
        await go('/games/')
        for (const [w, h] of [
          [320, 568],
          [390, 844],
          [740, 840],
          [1000, 768],
        ]) {
          await page.setViewportSize({ width: w, height: h })
          await page.waitForFunction(() =>
            [...document.images].every((a) => a.naturalWidth > 0),
          )
          await snap('catalog-' + w)
        }
        assert.deepEqual(external, [])
        await click('#settings')
        await click('#prefs [value=yes]')
        await click('#sound')
        await page.waitForFunction(() => window.dataLayer?.length >= 2)
        await click('[data-id=iiwake] .box-link')
        await el('.front').waitFor()
        await click('.portalBack')
        await el('#sound[aria-pressed="true"]').waitFor()
        await el('[data-id="iiwake"] .like[aria-pressed="true"]').waitFor()
        await click('#settings')
        await click('#prefs [value=no]')
        await page.waitForFunction(() => document.querySelector('#prefs').open === false)
        assert.ok(external.length && external.every((h) => h === 'www.googletagmanager.com'))
        await page.setViewportSize(desktop)
        await go('/')
        await page.waitForFunction(() =>
          [...document.querySelectorAll('.work img')].every((img) => img.naturalWidth > 0),
        )
        assert.deepEqual(await el('article h3').allTextContents(), [
          '愚痴X',
          'ボドゲタウン',
          'TRI CLASH',
        ])
        await snap('studio')
        await click('[data-take="app"]')
        assert.equal(page.url(), host + '/#works')
        assert.equal(await el('.draft input:checked').inputValue(), 'app')
        await click('.offer [data-take="game"]')
        assert.equal(page.url(), host + '/#services')
        await el('.screens a').first().click()
        await el('#viewer[open]').waitFor()
        await el('.shot img').evaluate((img) => img.decode())
        assert.equal(await el('.shot img').evaluate((img) => img.naturalWidth), 603)
        await click('.forward')
        assert.match(await el('#shotName').innerText(), /対戦/)
        await page.keyboard.press('ArrowRight')
        assert.match(await el('#shotName').innerText(), /今日の一問/)
        await click('.forward')
        assert.match(await el('#shotName').innerText(), /デッキ編成/)
        await page.keyboard.press('Escape')
        await el('#viewer').waitFor({ state: 'hidden' })
        await click('#services [data-take="game"]')
        assert.equal(await el('.draft input:checked').inputValue(), 'game')
        await click('[data-take="web"]')
        assert.equal(page.url(), host + '/#contact')
        assert.equal(await el('.draft input:checked').inputValue(), 'web')
        // Exercise both copy paths without touching the machine's clipboard.
        await page.evaluate(() =>
          Object.defineProperty(navigator, 'clipboard', {
            value: undefined,
            configurable: true,
          }),
        )
        await el('#message').fill('テスト用の相談です。')
        await click('#copyText')
        assert.match(await el('#manual').inputValue(), /Webサイト[\s\S]*テスト用の相談/)
        assert.equal(await el('.mail').getAttribute('href'), 'mailto:support@codetas.com')
        assert.match(await el('.language').getAttribute('aria-label'), /^EN/)
        await click('[data-lang=en]')
        assert.match(await el('.language').getAttribute('aria-label'), /^JP/)
        assert.equal(await el('html').getAttribute('lang'), 'en')
        assert.equal(await el('#manual').isHidden(), true)
        assert.equal(await el('#message').inputValue(), 'テスト用の相談です。')
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'clipboard', {
            value: {
              async writeText(text) {
                window.copiedDraft = text
              },
            },
          })
        })
        await click('#copyText')
        assert.match(
          await page.evaluate(() => window.copiedDraft),
          /Website[\s\S]*テスト用の相談/,
        )
        assert.equal(await el('#manual').isHidden(), true)
        await go('/')
        assert.equal(await el('html').getAttribute('lang'), 'en')
        await snap('studio-en')
        await click('[data-lang=ja]')
        await page.setViewportSize(mobile)
        await snap('studio-phone')
        await el('.screens a').last().click()
        await click('.dismiss')
        await click('footer a[href="/games/"]')
        assert.deepEqual(await cards(), line)
        await click('[data-id=shiokaze] .play')
        await el('#play').waitFor()
        assert.equal(page.url(), host + '/games/shiokaze/')
      })
    if (!process.env.LOBBY_ONLY) {
      if (!process.env.TOUCH_ONLY) await check('batting', desktop, false, battingTest)
      await check('touch', mobile, true, touchTest)
    }
  } finally {
    await browser.close()
  }
}
