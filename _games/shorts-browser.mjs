import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { releases, photoGames } from '../games/rules.js'
import { archive } from './retired-lobby.mjs'

// Run in the site's isolated test context before analytics opt-in.
export async function checkShorts({ page, host, name, open, tick, inside }) {
  const el = (s) => page.locator(s)
  const save = async (label) => {
    if (!process.env.SCREEN_DIR) return
    await page.screenshot({
      path: process.env.SCREEN_DIR + '/' + name + '-' + label + '.png',
    })
  }
  const thumbnail = (s) => el(s).evaluate((canvas) => canvas.toDataURL())
  const stage = el('.stage > canvas')
  const status = async (expected) => {
    await el('#machine[data-state=' + expected + ']').waitFor()
  }
  const layout = async (width, height) => {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(
      (width) => document.documentElement.scrollWidth === width,
      width,
    )
  }
  const go = (path) => page.goto(host + '/games/' + path)
  await go('')
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1366, 880],
  ]) {
    await layout(w, h)
    assert.equal(await el('.lineup article').count(), releases.length)
    assert.equal(await el('.lineup .play[href]').count(), releases.length)
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.sleeve img')].every((img) => img.naturalWidth),
    )
    for (const id of releases) {
      const a = await el('[data-id=' + id + '] .controls a').boundingBox()
      const b = await el('[data-id=' + id + '] .like').boundingBox()
      assert(a.width >= 70 && b.width >= 36 && a.x + a.width < b.x)
    }
    await save('catalog-' + w)
  }
  await layout(375, 812)
  await el('[data-id=duck] .like').tap()
  await el('[data-id=duck] .controls a').tap()
  await status('playing')
  await inside('.stage > canvas')
  await el('#pause').tap()
  await status('paused')
  await el('#resume').tap()
  await status('playing')
  await go('archive/')
  assert.equal(await el('article:visible').count(), archive.length)
  await el('.groups button[data-group="パズル"]').tap()
  const n = await el('article:visible').count()
  assert(n > 0 && n < archive.length)
  assert.equal(await el('article:visible:not([data-group="パズル"])').count(), 0)
  await el('.groups button').first().tap()
  await el('[data-id=brake] .like').tap()
  await el('nav a[href$="#likes"]').tap()
  await el('.groups').waitFor({ state: 'hidden' })
  assert.equal(await el('article:visible').count(), 2)
  await el('[data-id=brake] .like').tap()
  assert.equal(await el('article:visible').count(), 1)
  await go('#likes')
  await page.waitForURL('**/games/archive/#likes')
  assert.equal(await el('article:visible').count(), 1)
  await go('iiwake/')
  await el('.portalBack').tap()
  await page.waitForURL('**/games/')
  const solved = []
  for (const id of photoGames) {
    await open(id)
    // Check exactly what a native share target would receive without
    // invoking an OS picker or sending the test results to anyone.
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'canShare', {
        value: (data) => {
          window.prepared = data.files?.[0]?.type === 'image/png'
          return window.prepared
        },
      })
      Object.defineProperty(navigator, 'share', {
        value: async (data) => {
          const file = data.files?.[0]
          window.shared = {
            url: data.url,
            title: data.title,
            size: file?.size,
            type: file?.type,
          }
        },
      })
    })
    await inside('.stage > canvas')
    const box = await stage.boundingBox()
    const x = (u) => box.x + (box.width * u) / 360
    const y = (v) => box.y + (box.height * v) / 540
    await save(id + '-open')
    if (id === 'neko') {
      for (const frames of [138, 186, 103]) {
        await page.mouse.move(x(180), y(450))
        await page.mouse.down()
        await tick(frames)
        await page.mouse.move(x(173), y(449))
        await page.mouse.up()
        await tick(130)
      }
    }
    if (id === 'ojigi') {
      for (const spacing of [60, 12, 22]) {
        for (let time = 0; time < 360; time += spacing) {
          await page.keyboard.press('Space')
          await tick(Math.min(spacing, 360 - time))
        }
        await tick(135)
      }
    }
    if (id === 'nigaoe') {
      await tick(395)
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('Space')
      await tick(24)
      for (const [a, b] of [
        [230, 210],
        [189, 267],
        [102, 333],
        [193, 280],
      ]) {
        await page.touchscreen.tap(x(a), y(b))
        await tick(25)
      }
      await tick(265)
    }
    await status('result')
    await inside('#preview')
    await inside('#result .retry')
    const score = await el('#total').textContent()
    assert.equal(await el('#high').textContent(), score)
    assert.match(await el('#record').textContent(), /初記録/)
    assert(await el('#another').isVisible())
    const print = await thumbnail('#print')
    assert(print.length > 10000)
    await save(id + '-result')
    await el('#preview').tap()
    await el('#artwork[open]').waitFor()
    await el('#artwork button').tap()
    const draft = new URL(await el('#share').getAttribute('href'))
    assert.equal(draft.hostname, 'x.com')
    const link = new URL(draft.searchParams.get('url'))
    assert.equal(link.pathname, '/games/' + id + '/')
    assert.match(link.hash, /^#p=[0-9a-f]+$/)
    assert(
      draft.searchParams.get('text').includes(await el('#message').textContent()),
    )
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      el('#picture').tap(),
    ])
    const png = await readFile(await download.path())
    assert.equal(png.toString('ascii', 1, 4), 'PNG')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 1030])
    if (process.env.SCREEN_DIR)
      await download.saveAs(
        process.env.SCREEN_DIR + '/' + name + '-' + id + '-share.png',
      )
    await page.waitForFunction(() => window.prepared)
    await el('#nativeShare').tap()
    const shared = await page.evaluate(() => window.shared)
    assert.equal(shared.title, await el('h1').textContent())
    assert.equal(shared.type, 'image/png')
    assert.equal(shared.size, png.length)
    assert.equal(new URL(shared.url).hash, link.hash)
    assert(!new URL(shared.url).searchParams.has('utm_source'))
    await el('#copy').tap()
    await page.waitForFunction(
      () => document.getElementById('copy').textContent !== '結果リンクをコピー',
    )
    if (await el('#manual').isVisible()) {
      const copy = new URL(await el('#manual').inputValue())
      assert.equal(copy.hash, link.hash)
      assert(!copy.searchParams.has('utm_source'))
    }
    await el('#result .retry').tap()
    await status('playing')
    assert.equal(await el('#personal').textContent(), score)
    if (id === 'neko') {
      for (let i = 0; i < 3; i++) {
        await page.keyboard.down('Space')
        await tick(325)
        await page.keyboard.up('Space')
        await tick(130)
      }
      await status('result')
      await el('#another').tap()
      await status('playing')
    }
    const previous = await page.evaluate(() =>
      JSON.stringify(Object.entries(localStorage).sort()),
    )
    await page.goto(link.href)
    await el('#received').waitFor()
    assert.equal(
      await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())),
      previous,
    )
    assert.equal(await el('#duel').textContent(), '同じ条件で挑戦　目標 ' + score)
    assert.equal(await el('#another').isVisible(), false)
    assert(
      print === (await thumbnail('#received canvas')),
      id + ' print did not round-trip',
    )
    await save(id + '-received')
    await el('#received').tap()
    await el('#artwork[open]').waitFor()
    await el('#artwork button').tap()
    await el('#start').tap()
    await status('playing')
    await inside('.stage > canvas')
    await layout(812, 375)
    await inside('.stage > canvas')
    await el('#pause').tap()
    await layout(375, 812)
    await inside('#resume')
    await el('#resume').tap()
    await status('playing')
    link.hash = 'p=ffffffffffff'
    await page.goto(host + '/games/')
    await page.goto(link.href)
    await el('#start:enabled').waitFor()
    assert.equal(await el('#received').isVisible(), false)
    solved.push(id)
  }
  await go('nigaoe/?play=1&utm_source=preview')
  await status('playing')
  assert.equal(new URL(page.url()).search, '?utm_source=preview')
  await go('ojigi/?daily=1')
  await el('#start:enabled').waitFor()
  assert.equal(await el('#another').evaluate((button) => button.hidden), true)
  assert.match(await el('#mode').textContent(), /日替わり.*通常に戻る/)
  await go('archive/#records')
  await page.waitForFunction(
    (n) =>
      document.querySelectorAll('article:not([hidden]) .best:not([hidden])').length >=
      n,
    solved.length,
  )
  for (const id of solved) assert(await el('[data-id=' + id + '] .best').isVisible())
  console.log(
    name,
    'posters, archive, favorites, 3 results and received prints, invalid links and retries passed',
  )
}
