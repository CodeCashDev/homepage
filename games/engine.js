import { today, get, set, track, beep } from './ui.js?v=3'
import { createRun, daySeed, hz, verified, continueRun } from './replay.js?v=3'
import { c, background } from './paint.js?v=2'
const $ = (s) => document.querySelector(s)
const machine = $('#machine'),
  { game: id, unit } = machine.dataset
const daily = new URLSearchParams(location.search).get('daily') === '1'
const mode = $('#mode'),
  canvas = $('canvas')
let state = 'intro',
  run,
  day,
  last,
  raf,
  pointer,
  remainder = 0
const festival = id === 'yoidama'
const saveKey = daily ? 'autosave.daily3' : 'autosave.free3'
let renderFestival, hover, armSound, makeView
if (festival) {
  const [visual, audio] = await Promise.all([
    import('./yoidama/view.js'),
    import('./yoidama/sound.js'),
  ])
  armSound = audio.armSound
  const names = [
    '金木犀',
    '水鏡',
    '紅梅',
    '若葉',
    '藤しずく',
    '夕映え',
    '瑠璃',
    '千輪菊',
  ]
  let collection = (get('flowers', 0) | 0) & 255
  function update() {
    for (const b of document.querySelectorAll('.bookLink'))
      b.textContent =
        '花火帳　' + collection.toString(2).replaceAll('0', '').length + ' / 8'
  }
  update()
  makeView = (context) =>
    visual.createView(context, (k) => {
      if (collection & (1 << k)) return
      collection |= 1 << k
      set('flowers', collection)
      update()
    })
  for (const b of document.querySelectorAll('.bookLink'))
    b.onclick = () => {
      $('#shelf').replaceChildren()
      names.forEach((name, i) => {
        const cell = document.createElement('div'),
          unlocked = collection & (1 << i)
        const orb = document.createElement('canvas')
        orb.width = orb.height = 160
        const ctx = orb.getContext('2d')
        ctx.globalAlpha = unlocked ? 1 : 0.22
        visual.paintOrb(ctx, 80, 80, i, 72)
        cell.append(orb, unlocked ? name : '？')
        $('#shelf').append(cell)
      })
      $('#album').showModal()
    }
  $('#bank').onclick = () => {
    if (run.input(4)) resume()
  }
  $('#chime').onclick = () => {
    $('#sound').click()
    armSound()
  }
  $('#sound').addEventListener('click', armSound)
  for (const el of document.querySelectorAll('.helpLink'))
    el.onclick = () => $('#help').showModal()
  const pending = continueRun(get(saveKey), daily ? today() : null)
  if (pending) {
    $('#continue').hidden = false
    $('#continue').textContent =
      '続きから　' + pending.round.view.turn + ' / 100 玉'
    $('#continue').onclick = () => {
      if (daily && daySeed(today(), id) !== pending.record().seed)
        return location.reload()
      run = pending
      day = today()
      armSound()
      renderFestival = makeView(c)
      resume()
      events('game_resume')
    }
  }
}
function save() {
  if (
    !festival ||
    !run ||
    run.end ||
    !run.round.view.turn ||
    run.round.view.stop
  )
    return
  const record = run.record()
  if (daily) record.day = day
  set(saveKey, record)
}
const key = daily ? 'daily2.' + id : 'best2.' + id
const events = (name, extra = {}) =>
  track(name, { game_id: id, mode: daily ? 'daily' : 'free', ...extra })
mode.textContent = daily ? '日替わり挑戦中　通常に戻る' : '今日のチャレンジ'
mode.onclick = () => {
  location.search = daily ? '' : 'daily=1'
}
if (daily)
  for (const el of document.querySelectorAll('.pblabel'))
    el.textContent = '日替ベスト'
const score = (n) => (n == null ? '—' : n.toLocaleString('ja-JP') + unit)
const readBest = () =>
  verified(id, get(key), daily ? day || today() : null)?.value
function personal() {
  $('#personal').textContent = score(readBest())
}
personal()
function panel(next) {
  state = next
  for (const el of document.querySelectorAll('.panel'))
    el.hidden = next !== el.id
  $('#pause').disabled = state !== 'playing'
  mode.disabled = state === 'playing'
}
function finish() {
  if (state !== 'playing') return
  if (festival) {
    const { bestChain, orders, launched, turn, top } = run.round.view
    $('#summary').textContent =
      turn +
      ' 玉　最大 ' +
      bestChain +
      ' 連鎖　お題 ' +
      orders +
      ' 回達成' +
      (top === 7 ? '　大輪開花！' : '')
    set(saveKey, null)
  }
  panel('result')
  beep(720, 0.35)
  const record = run.record()
  if (daily) record.day = day
  const ok = verified(id, record, daily ? day : null)
  const best = readBest(),
    value = record.value
  const improved = best == null || value > best
  const saved = ok && (!improved || set(key, record))
  const high = improved && saved ? value : best
  $('#score').textContent = $('#total').textContent = score(value)
  $('#message').textContent = run.end
  $('#high').textContent = score(high)
  $('#record').textContent = !ok
    ? '記録を確認できませんでした'
    : !saved
      ? 'このブラウザに保存できませんでした'
      : best == null
        ? '初記録！'
        : improved
          ? '自己ベスト更新！ ＋' + score(value - best)
          : best === value
            ? '自己ベストタイ！'
            : '自己ベストまで あと' + score(best - value)
  $('#record').classList.toggle('new', !!saved && improved)
  const share = $('#share')
  share.hidden = !ok
  if (ok) {
    const title = $('h1').textContent
    const url = new URL(location.origin + location.pathname)
    if (daily) url.searchParams.set('daily', '1')
    url.searchParams.set('utm_source', 'x')
    url.searchParams.set('utm_medium', 'social')
    url.searchParams.set('utm_campaign', 'score_' + id)
    const text =
      '「' +
      title +
      '」で' +
      score(value) +
      '！' +
      (daily ? '（' + day + ' 日替わり）' : '') +
      (high == null
        ? ''
        : '\n' +
          (daily ? '日替ベスト' : '自己ベスト') +
          (best != null && improved && saved
            ? 'を' + score(high) + 'に更新！'
            : 'は' + score(high))) +
      (festival
        ? '\n最大' +
          run.round.view.bestChain +
          '連鎖！ お題を' +
          run.round.view.orders +
          '回達成。\n'
        : '\nこの記録を超えられる？\n')
    share.href =
      'https://x.com/intent/tweet?' +
      new URLSearchParams({
        text,
        url: url.href,
        hashtags:
          'スキマプレイ,' +
          title.replace(/[^\p{L}\p{N}]/gu, '') +
          ',ブラウザゲーム',
      })
  }
  personal()
  if (ok)
    events('game_end', {
      score: value,
      seconds: Math.floor(run.g.t),
      new_best: !!saved && improved,
    })
}
function advance(now) {
  const delta = Math.max(0, now - last)
  last = now
  if (delta > 1000) {
    pause()
    return
  }
  remainder += delta * hz
  while (remainder >= 1000 && !run.end) {
    run.step()
    remainder -= 1000
  }
  if (run.end) finish()
}
function frame() {
  if (state !== 'playing') return
  advance(performance.now())
  const { g, round } = run
  if (state === 'playing') {
    c.save()
    if (festival) renderFestival(g, round, hover)
    else {
      background(round.bg)
      round.draw()
    }
    c.restore()
    raf = requestAnimationFrame(frame)
  }
  $('#score').textContent = score(g.score)
  $('#time').textContent =
    festival && g.t >= 835
      ? Math.max(0, Math.ceil(895 - g.t)) + '秒'
      : round.limit
        ? Math.max(0, Math.ceil(round.limit - g.t)) + '秒'
        : daily
          ? '日替'
          : ''
}
function resume() {
  cancelAnimationFrame(raf)
  panel('playing')
  pointer = null
  machine.scrollIntoView({ block: 'center', behavior: 'instant' })
  last = performance.now()
  frame()
}
function start() {
  const retry = state !== 'intro'
  day = today()
  if (festival) {
    set(saveKey, null)
    armSound()
    renderFestival = makeView(c)
    hover = null
  }
  run = createRun(
    id,
    daily ? daySeed(day, id) : crypto.getRandomValues(new Uint32Array(1))[0],
    beep,
    festival,
  )
  remainder = 0
  personal()
  beep()
  events(retry ? 'game_retry' : 'game_start')
  resume()
}
function pause() {
  if (state !== 'playing') return
  cancelAnimationFrame(raf)
  panel('paused')
  if (festival)
    $('#bank').disabled = !run.round.view.turn || !!run.round.view.stop
  if (pointer != null) run.input(festival ? 3 : 2)
  save()
  pointer = null
}
$('#pause').onclick = pause
$('#resume').onclick = resume
$('#start').onclick = start
$('#start').disabled = false
for (const b of document.querySelectorAll('.retry')) b.onclick = start
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
function send(e, type) {
  if (!e.isTrusted || state !== 'playing') return false
  advance(performance.now())
  if (state !== 'playing') return false
  const r = canvas.getBoundingClientRect()
  const coord = (v, size) => Math.max(0, Math.min(size, Math.round(v * size)))
  const accepted =
    type >= 2
      ? run.input(type)
      : run.input(
          type,
          coord((e.clientX - r.left) / r.width, 360),
          coord((e.clientY - r.top) / r.height, festival ? 540 : 420),
        )
  if (run.end) finish()
  return accepted
}
canvas.onpointerdown = (e) => {
  if (pointer != null || e.button !== 0 || !send(e, 0)) return
  hover = null
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
}
canvas.onpointermove = (e) => {
  if (festival && pointer == null && e.pointerType === 'mouse') {
    const r = canvas.getBoundingClientRect()
    hover =
      (e.clientY - r.top) / r.height < 0.85
        ? ((e.clientX - r.left) * 360) / r.width
        : null
  }
  if (pointer === e.pointerId) send(e, 1)
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    (e) => {
      if (e.isTrusted && pointer === e.pointerId) {
        if (festival && e.type === 'pointerup') send(e, 1)
        send(e, festival && e.type !== 'pointerup' ? 3 : 2)
        if (festival) save()
        pointer = null
      }
    }
canvas.oncontextmenu = (e) => e.preventDefault()
$('#share').onclick = () => events('share', { score: run.g.score, method: 'x' })

if (festival) {
  window.addEventListener('pagehide', save)
  canvas.onpointerleave = () => {
    hover = null
  }
  window.addEventListener('keydown', (e) => {
    if (
      !e.isTrusted ||
      state !== 'playing' ||
      document.querySelector('dialog[open]') ||
      pointer != null ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return
    if (e.code === 'Escape') {
      pause()
      return
    }
    if (
      !['ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyS', 'KeyF'].includes(
        e.code,
      )
    )
      return
    e.preventDefault()
    if (e.code.startsWith('Arrow')) {
      hover = Math.max(
        28,
        Math.min(
          332,
          (hover ?? run.round.shot().x) + (e.code === 'ArrowLeft' ? -8 : 8),
        ),
      )
      return
    }
    if (e.repeat) return
    const x = Math.round(hover ?? run.round.shot().x)
    const pick = run.round.balls
      .filter((b) => Math.abs(x - b.x) < b.r + 5)
      .sort((a, b) => a.y - b.y)[0]
    const point =
      e.code === 'KeyS'
        ? [80, 490]
        : e.code === 'KeyF'
          ? [258, 490]
          : run.round.view.fire && pick
            ? [Math.round(pick.x), Math.round(pick.y)]
            : [x, 230]
    if (run.input(0, ...point)) {
      run.input(2)
      save()
    }
  })
}
