import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { releases, recordKey } from '../games/rules.js'
import { createRun, verified } from '../games/replay.js'
import { center, preview } from '../games/shorts/gummy.js'
import { fieldHeight } from '../games/shorts/pointer.js'

// Mouse actions go through the browser's trusted event path. No game or DOM
// handlers are called by the test. Freeze time to isolate pointer feedback.
export async function checkArcade({ browser, host, name, route }) {
  const errors = []
  for (const touch of [false, true]) {
    const viewport = touch
      ? { width: 375, height: 812 }
      : { width: 1366, height: 768 }
    const page = await browser.newPage({
      locale: 'ja-JP',
      viewport,
      hasTouch: touch,
      isMobile: touch,
      serviceWorkers: 'block',
      reducedMotion: touch ? 'reduce' : 'no-preference',
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(10000)
    page.setDefaultNavigationTimeout(30000)
    await page.route('**/*', route)
    const seed = 243596
    await page.addInitScript((seed) => {
      window.now = 8000
      performance.now = () => window.now
      const random = crypto.getRandomValues.bind(crypto)
      crypto.getRandomValues = (out) =>
        out instanceof Uint32Array && out.length === 1
          ? out.fill(seed++)
          : random(out)
    }, seed)
    const el = (s) => page.locator(s)
    const status = (type) => el('#machine[data-state=' + type + ']').waitFor()
    const tick = (frames = 0) =>
      page.evaluate(async (frames) => {
        while (frames > 0) {
          const step = Math.min(60, frames)
          window.now += (step * 1000) / 120
          frames -= step
          await new Promise(requestAnimationFrame)
        }
        await new Promise(requestAnimationFrame)
        await new Promise(requestAnimationFrame)
      }, frames)
    const art = (sel = '.stage > canvas') => el(sel).evaluate((c) => c.toDataURL())
    const save = async (label) => {
      if (process.env.SCREEN_DIR)
        await page.screenshot({
          path:
            process.env.SCREEN_DIR +
            '/' +
            name +
            (touch ? '-touch-' : '-mouse-') +
            label +
            '.png',
        })
    }
    const bounds = async () => {
      await page.waitForFunction(() => {
        const box = document.querySelector('.stage > canvas').getBoundingClientRect()
        return (
          box.top >= 0 &&
          box.bottom <= innerHeight + 1 &&
          box.width > 260 &&
          document.body.scrollWidth <= innerWidth
        )
      })
      const rect = await el('.stage > canvas').boundingBox()
      assert(Math.abs(rect.width / rect.height - 360 / fieldHeight) < 0.003)
      return (x, y) => [
        rect.x + (x * rect.width) / 360,
        rect.y + (y * rect.height) / fieldHeight,
      ]
    }
    for (const id of releases) {
      const url = host + '/games/' + id + '/'
      await page.setViewportSize(viewport)
      await page.goto(url + '?play=1&utm_source=preview')
      await status('playing')
      assert.equal(new URL(page.url()).search, '?utm_source=preview')
      await tick()
      const pos = await bounds()
      const go = ([x, y]) =>
        touch ? page.touchscreen.tap(...pos(x, y)) : page.mouse.click(...pos(x, y))
      const model = createRun(id, seed)
      const s = model.round.view
      const score = async () =>
        Number((await el('#score').textContent()).replace(/[^0-9]/g, ''))
      const initial = await art()
      await save(id + '-start')
      if (!touch) {
        await page.mouse.move(...pos(88, 278))
        await tick()
        const aimed = await art()
        assert(aimed !== initial, id + ' no hover indication')
        await tick()
        assert(aimed === (await art()), id + ' moved at a fixed clock')
        await page.mouse.down()
        await page.mouse.move(...pos(...s.home), { steps: 15 })
        await tick(360)
        assert.equal(await score(), 0)
        await save(id + '-hold')
        await page.mouse.move(...pos(398, 250))
        await page.mouse.up()
        await tick(180)
        assert.equal(await score(), 0, id + ' used an off-board release')
        await page.mouse.move(...pos(123, 219))
        await page.mouse.down()
        await page.mouse.move(...pos(...s.home), { steps: 12 })
        await page.mouse.up()
        await tick(48)
        assert((await score()) > 0, id + ' drag did not act')
        const dragScore = await score()
        await page.keyboard.press('r')
        await status('playing')
        assert.equal(await score(), 0)
        await go(s.home)
        await tick(48)
        assert.equal(await score(), dragScore, id + ' drag and click differ')
        await el('#restart').click()
        assert.equal(await score(), 0)
        await page.keyboard.press('ArrowRight')
        await page.keyboard.press('ArrowLeft')
        await page.keyboard.press('Space')
        await tick(24)
        assert((await score()) > 0, id + ' no keyboard action')
        await page.keyboard.press('Escape')
        await status('paused')
        await el('#resume').click()
        await el('#restart').click()
      }
      for (let action = 0; action < 7 && !model.end; action++) {
        let target
        if (id === 'duck') target = s.home
        if (id === 'daruma') {
          const d =
            s.pieces.find((d) => d.body && d.kind === 'fire') ??
            s.pieces.find((d) => d.body)
          assert(d)
          target = [d.x, d.y]
        }
        if (id === 'gummy') {
          let best = -1
          for (let i = 0; i < s.board.length; i++) {
            const { batch, second } = preview(s.board, ...center(i))
            const value = batch.length + second.length * 2
            if (value > best) {
              target = center(i)
              best = value
            }
          }
        }
        const point = target.map(Math.round)
        await go(point)
        assert(model.input(0, ...point))
        assert(model.input(5, ...point))
        let frames = 0
        while (!model.end && !(model.round.waiting() && frames > 0)) {
          model.step()
          frames++
          assert(frames < 1800)
        }
        if (!action) {
          const stop = id === 'duck' ? 87 : 19
          await tick(stop)
          await save(id + '-action')
          await tick(frames - stop + 8)
        } else await tick(frames + 8)
        const actual = await score()
        assert.equal(
          actual,
          model.g.score,
          id + ' browser and model differ after ' + action,
        )
      }
      await status('result')
      assert(model.end)
      await save(id + '-result')
      const raw = await page.evaluate(
        (key) => JSON.parse(localStorage.getItem('oyatsu.' + key)),
        recordKey(id),
      )
      assert(verified(id, raw), id + ' score not verified across runtimes')
      const draft = new URL(await el('#share').getAttribute('href'))
      const link = new URL(draft.searchParams.get('url'))
      assert.equal(link.searchParams.get('seed'), String(seed))
      assert.equal(link.searchParams.get('goal'), String(model.g.score))
      assert.match(link.hash, /^#p=[0-9a-f]+$/)
      const print = await art('#print')
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        el('#picture').click(),
      ])
      const file = await readFile(await download.path())
      assert.equal(file.readUInt32BE(16), 1200)
      assert.equal(file.readUInt32BE(20), 1030)
      if (process.env.SCREEN_DIR && !touch)
        await download.saveAs(
          process.env.SCREEN_DIR + '/' + name + '-' + id + '-share.png',
        )
      if (!touch) {
        await el('#clipOpen').click()
        await el('#clip[open], dialog[open] #clipScreen').first().waitFor()
        await save(id + '-clip')
        await page.keyboard.press('Escape')
        await el('dialog[open]').waitFor({ state: 'hidden' })
      }
      await el('#another').click()
      await status('playing')
      assert.equal(await score(), 0)
      assert(initial !== (await art()), id + ' another used the same board')
      await page.goto(link.href)
      await el('#received').waitFor()
      const received = await art('#received canvas')
      if (print !== received) {
        // WebKit can round a few antialiased edges up or down a single
        // channel value. Compare decoded pixels rather than PNG encodings.
        const diff = await page.evaluate(async (raw) => {
          const image = new Image()
          image.src = raw
          await image.decode()
          const canvas = document.querySelector('#received canvas')
          const ctx = canvas.getContext('2d')
          const copy = canvas.cloneNode()
          const copyCtx = copy.getContext('2d')
          copyCtx.drawImage(image, 0, 0)
          const pixels = (c) => c.getImageData(0, 0, canvas.width, canvas.height).data
          const a = pixels(copyCtx),
            b = pixels(ctx)
          let max = 0,
            total = 0
          for (let i = 0; i < a.length; i++) {
            const delta = Math.abs(a[i] - b[i])
            total += delta
            if (delta > max) max = delta
          }
          return { max, total }
        }, print)
        assert(
          diff.max <= 2 && diff.total < 400,
          id + ' shared picture changed ' + JSON.stringify(diff),
        )
      }
      await save(id + '-received')
      if (!touch) {
        const start = await el('#start').boundingBox()
        assert(
          start.y >= 0 && start.y + start.height <= viewport.height,
          id + ' start below the fold',
        )
      }
      await el('#start').click()
      await status('playing')
      const duelPoint = await bounds()
      await page.mouse.click(...duelPoint(...s.home))
      await tick(20)
      assert.match(await el('#duel').textContent(), /あと|追いついた|抜いた/)
      await page.goto(url + '?daily=1')
      await status('playing')
      assert(await el('#another').evaluate((b) => b.hidden))
      await el('#mode').click()
      await page.waitForURL(url)
      await status('playing')
      if (touch) {
        for (const [width, height] of [
          [320, 568],
          [812, 375],
          [568, 320],
        ]) {
          await page.setViewportSize({ width, height })
          await tick()
          await bounds()
          if (width > height) await save(id + '-' + width)
        }
      }
      assert.deepEqual(errors, [])
      console.log(
        name,
        id,
        touch ? 'touch' : 'mouse',
        model.g.score,
        'input, replay, shared result and retry passed',
      )
    }
    await page.close()
  }
}
