import { today, get, set, track, beep } from './ui.js?v=2'
import { createRun, daySeed, hz, verified } from './replay.js'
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
      '\nこの記録を超えられる？\n'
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
    background(round.bg)
    round.draw()
    c.restore()
    raf = requestAnimationFrame(frame)
  }
  $('#score').textContent = score(g.score)
  $('#time').textContent = round.limit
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
  run = createRun(
    id,
    daily ? daySeed(day, id) : crypto.getRandomValues(new Uint32Array(1))[0],
    beep,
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
  if (pointer != null) run.input(2)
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
    type === 2
      ? run.input(2)
      : run.input(
          type,
          coord((e.clientX - r.left) / r.width, 360),
          coord((e.clientY - r.top) / r.height, 420),
        )
  if (run.end) finish()
  return accepted
}
canvas.onpointerdown = (e) => {
  if (pointer != null || e.button !== 0 || !send(e, 0)) return
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
}
canvas.onpointermove = (e) => {
  if (pointer === e.pointerId) send(e, 1)
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    (e) => {
      if (e.isTrusted && pointer === e.pointerId) {
        send(e, 2)
        pointer = null
      }
    }
canvas.oncontextmenu = (e) => e.preventDefault()
$('#share').onclick = () => events('share', { score: run.g.score, method: 'x' })
