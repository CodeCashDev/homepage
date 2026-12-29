import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import {
  newRound,
  pitchFor,
  plate,
  stats,
  WIDTH,
  HEIGHT,
  allStars,
  rivals,
  baseStats,
} from '../../games/shiokaze/league.js'
import { decode, wallet } from '../../games/shiokaze/career.js'

const seed = 143927
// Advance only the simulation's monotonic clock. Inputs still come from the
// browser, and results are checked through the UI and downloadable saves.
async function install(page) {
  await page.addInitScript((seed) => {
    let now = 0
    performance.now = () => now
    const real = crypto.getRandomValues.bind(crypto)
    crypto.getRandomValues = (values) => {
      if (values instanceof Uint32Array && values.length === 1) {
        values[0] = seed
        return values
      }
      return real(values)
    }
    window.step = async (ms) => {
      while (ms > 0) {
        const moved = Math.min(380, ms)
        now += moved
        ms -= moved
        await new Promise(requestAnimationFrame)
      }
      await new Promise(requestAnimationFrame)
    }
  }, seed)
}
const advance = (page, ms) => page.evaluate((d) => window.step(d), ms)
async function locationOnField(page, q) {
  const r = await page.locator('#field').boundingBox()
  const width = r.width / r.height < 1.5 ? 824 : WIDTH
  return [
    r.x + r.width * (0.5 + (q.x - WIDTH / 2) / width),
    r.y + (r.height * q.y) / HEIGHT,
  ]
}
async function saveData(page) {
  await page.click('#menu')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.click('[data-action=export]'),
  ])
  const data = decode(await readFile(await file.path(), 'utf8'))
  assert.ok(data, 'Invalid game export')
  await page.click('#close')
  return data
}
async function backup(page, profile) {
  const picker = page.waitForEvent('filechooser')
  await page.click('#menu')
  await page.click('[data-action=import]')
  await (
    await picker
  ).setFiles({
    name: '記録.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(profile)),
  })
}

export async function battingTest({ page, url, snap, full }) {
  await install(page)
  const click = (s) => page.locator(s).click()
  const text = (s) => page.locator(s).textContent()
  const step = (d) => advance(page, d)
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await snap('ready')
  const levels = baseStats()
  const ball = (stage, index) => pitchFor({ ...newRound(stage, seed), index }, levels)
  const first = ball(0, 0)
  const nextPitch = async (q, miss, method = 'mouse', preview = null) => {
    await step(q.windup)
    const elapsed = miss ? 112 : q.duration
    const xy = await locationOnField(page, q)
    await page.mouse.move(...xy)
    if (preview) {
      await step(elapsed - 130)
      await snap(preview)
      await step(130)
    } else await step(elapsed)
    if (method === 'keyboard') await page.keyboard.press('Space')
    else {
      await page.mouse.down()
      // Holding a pointer beyond the hittable window must still credit
      // the strike at pointer-down, and a release must not swing twice.
      await step(98)
      await page.mouse.up()
    }
    if (method === 'keyboard') await step(98)
    if (!miss) {
      await step(65)
      if (preview) {
        await step(352)
        await snap(preview + '-flight')
        await step(1370)
        await step(203)
        await snap(preview + '-after')
      } else await step(346)
    } else await step(230)
    await page.mouse.click(...xy)
  }
  await click('#help')
  await click('#close')
  await click('#lineup')
  assert.equal(await page.locator('.foe').count(), 9)
  assert.equal(await page.locator('.foe:enabled').count(), 1)
  await click('#close')
  await click('#play')
  await step(first.windup)
  await step(first.duration - 90)
  await page.keyboard.press('Escape')
  await step(4500)
  assert.equal(await text('#dialogTitle'), 'タイム！')
  await click('[data-action=resume]')
  for (let i = 0; i < 6; i++) {
    await nextPitch(ball(0, i), true, i === 2 ? 'keyboard' : 'mouse')
    if (i === 1) {
      await page.reload()
      assert.equal(await text('#balance'), '12')
      assert.equal(await text('#left'), '4')
      await click('#play')
    }
  }
  assert.equal(await text('#headline'), 'あと2本！')
  assert.equal(await text('#balance'), '36')
  await snap('loss')
  for (const [width, height] of [
    [320, 568],
    [375, 812],
    [760, 555],
    [932, 430],
  ]) {
    await page.setViewportSize({ width, height })
    await snap('loss-' + width)
    for (const part of ['#skills', '#results', '#game header']) {
      const margin = await page
        .locator(part)
        .evaluate((el) => el.scrollWidth - el.clientWidth)
      assert.ok(margin <= 1, part + ' too wide at ' + width + ' by ' + margin + 'px')
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  const lost = await saveData(page)
  assert.equal(lost.balls, 6)
  assert.equal(lost.round.early, 6)
  assert.equal(lost.records[0].played, 1)
  await backup(page, { ...lost, earned: -1000 })
  await page.locator('#dialogTitle').filter({ hasText: '読み込めませんでした' }).waitFor()
  await click('#close')
  await click('#power')
  assert.equal(await text('#power b'), 'Lv.1')
  assert.equal(await text('#balance'), '11')
  await page.reload()
  assert.equal(await text('#power b'), 'Lv.1')
  assert.equal(await text('#balance'), '11')
  await click('#menu')
  await click('[data-action=respec]')
  await click('[data-action=refund]')
  assert.equal(await text('#balance'), '36')
  await click('#meet')
  assert.equal(await text('#meet b'), 'Lv.1')
  await backup(page, lost)
  await click('[data-action=restore]')
  assert.equal(await text('#meet b'), 'Lv.0')
  await click('#eye')
  levels.eye = 1
  assert.equal(await text('#eye b'), 'Lv.1')
  await click('#next')
  for (let i = 0; i < 6; i++) {
    await nextPitch(
      ball(0, i),
      false,
      i === 0 ? 'keyboard' : 'mouse',
      i === 0 ? 'hit' : null,
    )
  }
  assert.equal(await text('#headline'), '完全勝利！')
  await snap('win')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [735, 430],
    [875, 610],
  ]) {
    await page.setViewportSize({ width, height })
    await snap('win-' + width)
    for (const part of ['#skills', '#results .summary', '#results .actions']) {
      const margin = await page
        .locator(part)
        .evaluate((el) => el.scrollWidth - el.clientWidth)
      assert.ok(margin <= 1, part + ' too wide at ' + width + ' by ' + margin + 'px')
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  const won = await saveData(page)
  assert.equal(won.balls, 12)
  assert.equal(won.homers, 6)
  assert.equal(won.records[0].clears, 1)
  assert.equal(won.round.bonus, 25)
  assert.equal(Number(await text('#balance')), wallet(won))
  const [gif] = await Promise.all([
    page.waitForEvent('download', { timeout: 90000 }),
    click('#clip'),
  ])
  const bytes = await readFile(await gif.path())
  assert.ok(bytes.length > 100000)
  assert.equal(bytes.toString('ascii', 0, 6), 'GIF89a')
  if (process.env.SCREEN_DIR) await gif.saveAs(process.env.SCREEN_DIR + '/highlight.gif')
  assert.deepEqual(await saveData(page), won)
  for (let stage = 1; stage <= (full ? allStars : 1); stage++) {
    for (const { key } of stats) {
      if (await page.locator('#' + key).isEnabled()) {
        await click('#' + key)
        levels[key]++
      }
    }
    await click('#next')
    const extra = stage === allStars
    const count = extra ? 5 : rivals[stage].count
    for (let i = 0; i < count; i++) {
      const q = ball(stage, i)
      const visible = stage === 2 || stage === 4 || stage === 7
      await nextPitch(
        q,
        extra && i >= 2,
        'mouse',
        i === 0 && visible ? 'pitcher-' + stage : null,
      )
    }
    assert.equal(await page.locator('#results').isVisible(), true, 'stage ' + stage)
    assert.equal(
      await text('#headline'),
      extra ? '記録 2本！' : stage === 7 ? '全投手クリア！' : '完全勝利！',
    )
  }
  const saved = await saveData(page)
  assert.deepEqual(saved.levels, levels)
  if (full) {
    assert.equal(saved.round.outs, 3)
    assert.equal(saved.records[allStars].homers, 2)
    assert.equal(saved.records.slice(0, 8).filter((r) => r.clears === 1).length, 8)
  }
  await page.reload()
  assert.equal(Number(await text('#balance')), wallet(saved))
  await click('#lineup')
  await snap('clears')
  await click('[data-stage="0"]')
  await click('[data-action=begin]')
  assert.equal(await text('#name'), 'ナギ')
  assert.equal(await text('#left'), '6')
  await step(120)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Escape')
  await click('#close')
  await nextPitch(ball(0, 0), false)
  assert.equal((await saveData(page)).round.homers, 1)
  if (url.startsWith('https:')) {
    await click('.back')
    await page.locator('nav a[href$="#records"]').click()
    await page.locator('#list h2').filter({ hasText: '自己ベスト' }).waitFor()
    await page
      .locator('[data-id="shiokaze"] .best')
      .filter({ hasText: /自己ベスト .*m/ })
      .waitFor()
    assert.equal(await page.locator('#list article:visible').count(), 1)
  }
  console.log(
    'Batting: defeat, autosave, backup, allocation, retry, clip, ' +
      (full ? '8 opponents + all-stars' : 'first two opponents') +
      ' passed',
  )
}
export async function touchTest({ page, url, snap }) {
  await install(page)
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  const tap = (s) => page.locator(s).tap()
  await snap('touch-ready')
  await tap('#play')
  const q = pitchFor(newRound(0, seed), baseStats())
  await advance(page, q.windup)
  await advance(page, q.duration - 350)
  await snap('touch-aim')
  await advance(page, 350)
  await page.touchscreen.tap(...(await locationOnField(page, plate)))
  await advance(page, 98)
  await advance(page, 78)
  await advance(page, 1440)
  await snap('touch-hr')
  assert.equal(await page.locator('#homers').textContent(), '1')
  assert.equal(await page.locator('#balance').textContent(), '23')
  await tap('#menu')
  await page.setViewportSize({ width: 844, height: 390 })
  await tap('#close')
  await advance(page, 1110)
  await snap('landscape')
  const data = await saveData(page)
  assert.equal(data.balls, 1)
  assert.equal(data.longest, 107)
  await page.setViewportSize({ width: 390, height: 844 })
  const next = pitchFor(data.round, data.levels)
  await advance(page, next.windup)
  await advance(page, next.duration)
  const rect = await page.locator('#pad').boundingBox()
  assert.ok(rect && rect.y + rect.height <= 844)
  await page.touchscreen.tap(
    rect.x + rect.width * (0.5 + (next.x - plate.x) / plate.w),
    rect.y + rect.height * (0.5 + (next.y - plate.y) / plate.h),
  )
  await advance(page, 100)
  const second = await saveData(page)
  assert.equal(second.balls, 2)
  assert.equal(second.homers, 2)
  console.log('Touch: direct hit, pause, rotation, thumb pad and save passed')
}
