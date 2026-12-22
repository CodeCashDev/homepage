import { today, get, set, track, beep } from './ui.js'
import { games } from './games.js'
import { c, background } from './paint.js'
const $ = (s) => document.querySelector(s)
const machine = $('#machine'),
  { game: id, unit } = machine.dataset
const daily = new URLSearchParams(location.search).get('daily') === '1'
const bestKey = 'best.' + id
let state = 'intro',
  g,
  round,
  day,
  last,
  raf,
  pointer
const seed = () =>
  [...(day + id)].reduce((s, l) => (s * 31 + l.charCodeAt(0)) >>> 0, 1)
const events = (name, extra = {}) =>
  track(name, { game_id: id, mode: daily ? 'daily' : 'free', ...extra })
const mode = $('#mode')
mode.textContent = daily ? '★ 日替わり挑戦中｜通常に戻る' : '今日のチャレンジ'
mode.onclick = () => {
  location.search = daily ? '' : 'daily=1'
}
function personal() {
  const best = get(bestKey),
    record = get('day.' + id)
  $('#personal').textContent =
    (best ? '自己ベスト ' + best.value + unit : '') +
    (record?.day === today() ? '　今日の挑戦 ' + record.value + unit : '')
}
personal()
function panel(next) {
  state = next
  for (const el of document.querySelectorAll('.panel'))
    el.hidden = next !== el.id
  $('#pause').disabled = state !== 'playing'
  mode.disabled = state === 'playing'
}
function finish(message = 'タイムアップ！') {
  if (state !== 'playing') return
  panel('result')
  beep(720, 0.35)
  const value = g.score,
    best = get(bestKey),
    high = Math.max(best?.value ?? 0, value)
  const saved = set(bestKey, { value: high, unit })
  const prev = get('day.' + id)
  if (daily)
    set('day.' + id, {
      day,
      value: Math.max(value, prev?.day === day ? prev.value : 0),
    })
  $('#total').textContent = value + unit
  $('#message').textContent = message
  $('#record').textContent = !saved
    ? '記録を保存できませんでした'
    : !best || best.value < value
      ? '★ 自己ベスト更新！'
      : '自己ベスト ' + high + unit
  $('#share').textContent = '結果をシェア'
  $('#consent').hidden = !!get('stats')
  personal()
  events('game_end', { score: value, seconds: Math.floor(g.t) })
}
function frame(now) {
  if (state !== 'playing') return
  const delta = Math.max(0, (now - last) / 1000)
  last = now
  if (delta > 1) {
    pause()
    return
  }
  // Substep fast moving objects even on low refresh rate displays.
  let remain = delta
  while (remain > 0 && state === 'playing') {
    const dt = Math.min(1 / 120, remain)
    g.t += dt
    remain -= dt
    round.tick?.(dt)
    if (g.t >= round.limit) finish()
  }
  if (state === 'playing') {
    c.save()
    background(round.bg)
    round.draw()
    c.restore()
    if (state === 'playing') raf = requestAnimationFrame(frame)
  }
  $('#score').textContent = g.score + unit
  $('#time').textContent = round.limit
    ? Math.max(0, Math.ceil(round.limit - g.t)) + ' 秒'
    : daily
      ? '日替わり'
      : ''
}
function run() {
  cancelAnimationFrame(raf)
  panel('playing')
  pointer = null
  machine.scrollIntoView({ block: 'center', behavior: 'instant' })
  last = performance.now()
  frame(last)
}
function start() {
  const retry = state !== 'intro'
  day = today()
  let s = daily ? seed() : Math.floor(Math.random() * 4294967296)
  const random = () =>
    (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const int = (n) => Math.floor(random() * n)
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1)
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  g = { random, int, shuffle, finish, beep, score: 0, t: 0 }
  round = games[id](g)
  beep()
  events(retry ? 'game_retry' : 'game_start')
  run()
}
function pause() {
  if (state !== 'playing') return
  cancelAnimationFrame(raf)
  panel('paused')
  if (pointer != null) round.release?.()
  pointer = null
}
$('#pause').onclick = pause
$('#resume').onclick = run
$('#start').onclick = start
for (const b of document.querySelectorAll('.retry')) b.onclick = start
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
const canvas = $('canvas')
function point(e) {
  const r = canvas.getBoundingClientRect()
  return [
    ((e.clientX - r.left) * 360) / r.width,
    ((e.clientY - r.top) * 420) / r.height,
  ]
}
canvas.onpointerdown = (e) => {
  if (state !== 'playing' || pointer != null || e.button !== 0) return
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
  round.tap?.(...point(e))
}
canvas.onpointermove = (e) => {
  if (state === 'playing' && pointer === e.pointerId) round.move?.(...point(e))
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    (e) => {
      if (pointer !== e.pointerId) return
      pointer = null
      if (state === 'playing') round.release?.()
    }
canvas.oncontextmenu = (e) => e.preventDefault()
$('#share').onclick = async () => {
  const text =
    $('h1').textContent +
    'で' +
    g.score +
    unit +
    '！ ' +
    (daily ? day + 'のチャレンジ ' : '') +
    '#おやつゲーム部'
  const url = location.origin + location.pathname + (daily ? '?daily=1' : '')
  try {
    if (navigator.share) await navigator.share({ text, url })
    else {
      await navigator.clipboard.writeText(text + ' ' + url)
      $('#share').textContent = 'コピーしました'
    }
    events('share', { score: g.score })
  } catch (e) {
    if (e.name !== 'AbortError') prompt('コピーしてシェア', text + ' ' + url)
  }
}
