import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { published } from './catalog.mjs'
import { testApp } from '../_contact/test-app.mjs'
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
        assert.equal(await el('#inquiry input:checked').inputValue(), 'app')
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
        assert.equal(await el('#inquiry input:checked').inputValue(), 'game')
        await click('[data-take="web"]')
        assert.equal(page.url(), host + '/#contact')
        assert.equal(await el('#inquiry input:checked').inputValue(), 'web')
        // Intercept every submission so the test never emails the public inbox.
        const form = el('#inquiry')
        const endpoint = await form.getAttribute('action')
        assert.match(endpoint, /^https:\/\//)
        const submissions = []
        const app = testApp()
        app.mailer.sendEmail = () => {
          throw Error('Simulated mail outage')
        }
        await page.route(endpoint, async (route) => {
          const request = route.request()
          assert.equal(request.method(), 'POST')
          const body = request.postData()
          submissions.push(JSON.parse(body))
          const result = app.post(body, request.headers()['content-type'])
          await route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: result })
        })
        const example = 'Webサイトについてのテストです。'
        await el('#email').fill('invalid')
        await el('#message').fill(example)
        await click('#send')
        await el('#email').fill('studio+test@example.com')
        await el('#message').fill('   ')
        await click('#send')
        assert.equal(submissions.length, 0)
        await el('#message').fill(example)
        await click('#send')
        await el('#status[data-state="error"]').waitFor()
        assert.equal(await el('#message').inputValue(), example)
        assert.equal(await el('#email').inputValue(), 'studio+test@example.com')
        assert.equal(await el('.mail').getAttribute('href'), 'mailto:support@codetas.com')
        assert.match(await el('.language').getAttribute('aria-label'), /^EN/)
        await click('[data-lang=en]')
        assert.match(await el('.language').getAttribute('aria-label'), /^JP/)
        assert.equal(await el('html').getAttribute('lang'), 'en')
        assert.equal(await el('#message').inputValue(), example)
        assert.match(await el('#status').innerText(), /Unable to send/)
        app.mailer.sendEmail = (mail) => app.mail.push(mail)
        await form.evaluate((node) => {
          node.requestSubmit()
          node.requestSubmit()
        })
        await el('#status[data-state="success"]').waitFor()
        assert.equal(submissions.length, 2)
        assert.equal(app.mail.length, 1)
        const [sentMail] = app.mail
        assert.equal(sentMail.to, 'support@codetas.com')
        assert.equal(sentMail.replyTo, 'studio+test@example.com')
        assert.match(sentMail.subject, /Webサイト制作/)
        assert.ok(sentMail.body.endsWith(example))
        assert.deepEqual(submissions[1], {
          name: '',
          email: 'studio+test@example.com',
          request: 'web',
          message: example,
          website: '',
        })
        assert.equal(await el('#email').inputValue(), '')
        assert.equal(await el('#message').inputValue(), '')
        assert.match(await el('#status').innerText(), /Thank you/)
        await snap('studio-sent')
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
