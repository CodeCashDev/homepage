import { WIDTH, HEIGHT, plate, cleared, stats } from './league.js'
import { load, begin, buy, persist, decode, SAVE_KEY } from './career.js'
import { session, tick, hit, pitch, pointAt, skip, active } from './match.js'
import { renderer } from './view.js'
import { display, el, metrics, aimPad } from './display.js'
import { dialogs } from './dialogs.js'
import { stadiumAudio } from './sound.js'
import { saveGif } from './save.js'
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0]
const canvas = el('field')
const popup = el('popup')
const pad = el('pad')
const tall = matchMedia(
  '(orientation:portrait) and (max-width:900px) and (min-height:600px)',
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const audio = stadiumAudio()
const paint = renderer(canvas, reduced)
const update = display()
const state = load(seed())
const online = location.protocol === 'https:' || location.protocol === 'http:'
function readSound() {
  if (!online) return
  try {
    const opt = localStorage.getItem('oyatsu.sound')
    if (opt === 'true' || opt === 'false') state.profile.sound = opt === 'true'
  } catch {}
}
readSound()
let s = session(state.profile)
let lastTick = performance.now(),
  lastRender = -Infinity,
  logicalWidth = WIDTH
let touchId = null,
  toastTimer
const held = new Set()
const aimable = () => s.phase === 'windup' || s.phase === 'pitch'
const unlock = () => audio.unlock(state.profile.sound)
function toast(msg) {
  clearTimeout(toastTimer)
  el('toast').textContent = msg
  el('toast').hidden = false
  toastTimer = setTimeout(() => (el('toast').hidden = true), 1750)
}
function warn() {
  const mode = state.mode
  const note = el('notice')
  note.hidden = mode === 'local'
  note.textContent =
    mode === 'invalid'
      ? '保存記録を読めなかったため、一時プレイ中です。メニューから記録を読み込めます。'
      : mode === 'memory'
        ? '一時プレイ中。閉じる前にメニューからデータを書き出してください。'
        : ''
}
function save() {
  persist(state)
  warn()
}
function draw() {
  paint(s, logicalWidth)
  if (active(s) && tall.matches) aimPad(s)
  lastRender = s.clock
}
function refresh() {
  update(s)
  draw()
}
function resize() {
  const box = canvas.getBoundingClientRect()
  if (box.width < 1 || box.height < 1) return
  logicalWidth = box.width / box.height < 1.5 ? 824 : WIDTH
  const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1), 1840 / box.width)
  const w = Math.round(box.width * scale),
    h = Math.round(box.height * scale)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
    draw()
  }
}
function flush() {
  if (!s.events.length) return
  for (const event of s.events.splice(0)) {
    if (event.type === 'bank') {
      touchId = null
      save()
    } else audio.play(event.type, s.last?.perfect)
  }
  update(s)
}
function center() {
  pointAt(s, plate.x, plate.y)
}
function wind() {
  pitch(s)
  flush()
}
function resetTime() {
  lastTick = performance.now()
  lastRender = -Infinity
  held.clear()
  touchId = null
}
function activate() {
  if (s.phase !== 'ready') return
  el('toast').hidden = true
  unlock()
  resetTime()
  canvas.focus({ preventScroll: true })
  center()
  wind()
  draw()
}
function start(stage) {
  if (!begin(state.profile, stage, seed())) return
  save()
  s = session(state.profile)
  activate()
}
function resume() {
  resetTime()
  if (aimable()) wind()
  if (active(s)) canvas.focus({ preventScroll: true })
  refresh()
}
function restore(p) {
  state.profile = p
  state.mode = 'local'
  s = session(p)
  save()
  resume()
  toast('育成データを読み込みました')
}
const panel = dialogs({
  getMatch: () => s,
  getState: () => state,
  freeze: resetTime,
  resume,
  start,
  restore,
  save,
  toast,
})

function moveKeys(dt) {
  const delta = (positive, negative) =>
    Number(held.has(positive)) - Number(held.has(negative))
  const dx = delta('ArrowRight', 'ArrowLeft'),
    dy = delta('ArrowDown', 'ArrowUp')
  if (dx || dy) {
    const speed = (dt * 0.43) / Math.hypot(dx, dy)
    pointAt(s, s.aim.x + dx * speed, s.aim.y + dy * speed)
  }
}
function advance() {
  const time = performance.now()
  const dt = Math.max(0, time - lastTick)
  lastTick = time
  if (popup.open || document.hidden) return
  if (!active(s)) {
    tick(s, Math.min(dt, 100))
    return
  }
  // Never fast-forward through a pitch while the browser was suspended.
  if (dt > 460) {
    panel.open('menu')
    return
  }
  if (held.size && aimable()) moveKeys(dt)
  const serial = s.serial
  tick(s, dt)
  if (s.events.length) flush()
  else if (serial !== s.serial) update(s)
}
function loop() {
  if (!popup.open && !document.hidden) {
    advance()
    if (active(s) || s.clock - lastRender > (reduced ? 1000 : 1000 / 30)) draw()
  }
  requestAnimationFrame(loop)
}

function pointer(e) {
  const box = e.currentTarget.getBoundingClientRect()
  const u = (e.clientX - box.left) / box.width
  const v = (e.clientY - box.top) / box.height
  if (u < 0 || v < 0 || u > 1 || v > 1) return false
  if (aimable()) {
    if (e.currentTarget === pad)
      pointAt(s, plate.x + (u - 0.5) * plate.w, plate.y + (v - 0.5) * plate.h)
    else pointAt(s, WIDTH / 2 + (u - 0.5) * logicalWidth, v * HEIGHT)
  }
  return true
}
function swingOrSkip() {
  if (!active(s) || popup.open) return
  if (hit(s) || skip(s)) {
    if (s.events.length) flush()
    else update(s)
    draw()
  }
}
for (const surface of [canvas, pad]) {
  surface.addEventListener('pointermove', (e) => {
    if (popup.open || !aimable() || !e.isPrimary) return
    if (e.pointerType !== 'mouse' && e.pointerId !== touchId) return
    pointer(e)
  })
  surface.addEventListener('pointerdown', (e) => {
    if (popup.open || !e.isPrimary || e.button !== 0) return
    e.preventDefault()
    canvas.focus({ preventScroll: true })
    if (s.phase === 'ready') return activate()
    unlock()
    advance()
    if (popup.open) return
    if ((surface === pad || e.pointerType !== 'mouse') && aimable()) {
      touchId = e.pointerId
      surface.setPointerCapture(e.pointerId)
      pointer(e)
      return
    }
    if (pointer(e)) swingOrSkip()
  })
  surface.addEventListener('pointerup', (e) => {
    if (touchId !== e.pointerId) return
    touchId = null
    advance()
    if (!popup.open && aimable() && pointer(e)) swingOrSkip()
  })
  for (const type of ['pointercancel', 'lostpointercapture']) {
    surface.addEventListener(type, (e) => {
      if (e.pointerId === touchId) touchId = null
    })
  }
  surface.addEventListener('contextmenu', (e) => e.preventDefault())
}

function upgrade(key) {
  if (active(s) || popup.open) return
  const p = s.profile
  const before = metrics(p, key)
  if (!buy(p, key)) return
  save()
  unlock()
  audio.play('buy')
  const btn = el(key)
  btn.classList.remove('upgraded')
  requestAnimationFrame(() => btn.classList.add('upgraded'))
  const stat = stats.find((v) => v.key === key)
  toast(stat.title + ' Lv.' + p.levels[key] + '　' + before + ' → ' + metrics(p, key))
  refresh()
}
function next() {
  const r = state.profile.round
  if (s.phase === 'result') start(r.stage + Number(cleared(r)))
}
el('play').onclick = activate
el('play').disabled = false
el('next').onclick = next
el('retry').onclick = () => start(state.profile.round.stage)
el('lineup').onclick = el('road').onclick = () => panel.open('rivals')
el('menu').onclick = () => panel.open('menu')
el('help').onclick = () => panel.open('help')
el('sound').onclick = () => {
  state.profile.sound = !state.profile.sound
  if (online)
    try {
      localStorage.setItem('oyatsu.sound', String(state.profile.sound))
    } catch {}
  unlock()
  audio.play('click')
  save()
  update(s)
}
for (const stat of stats) el(stat.key).onclick = () => upgrade(stat.key)
el('clip').onclick = async () => {
  const button = el('clip')
  if (button.disabled || !s.log.length) return
  button.disabled = true
  const label = button.querySelector('span')
  label.textContent = '作成中'
  try {
    await saveGif(s, (n) => (label.textContent = n + '%'))
  } catch {
    toast('リプレイを保存できませんでした')
  } finally {
    button.disabled = false
    label.textContent = 'リプレイ'
  }
}
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || popup.open) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!e.repeat) panel.open('menu')
    e.preventDefault()
    return
  }
  if (e.code.startsWith('Arrow') && aimable()) {
    e.preventDefault()
    if (!held.has(e.code)) {
      held.add(e.code)
      moveKeys(15)
    }
    return
  }
  if (e.code !== 'Space' && e.code !== 'Enter') return
  if (e.target.closest?.('button,a')) return
  e.preventDefault()
  if (e.repeat) return
  if (s.phase === 'ready') activate()
  else if (s.phase === 'result') next()
  else {
    advance()
    swingOrSkip()
  }
})
window.addEventListener('keyup', (e) => held.delete(e.code))
function unattended() {
  if (active(s) && !popup.open) panel.open('menu')
  held.clear()
  touchId = null
}
window.addEventListener('blur', unattended)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) unattended()
  else resetTime()
})
window.addEventListener('pagehide', unattended)
// A restored tab must not overwrite points earned in another tab.
function syncSave() {
  if (state.mode !== 'local') return
  let raw
  try {
    raw = localStorage.getItem(SAVE_KEY)
  } catch {
    return
  }
  if (!raw || raw === JSON.stringify(state.profile)) return
  const current = decode(raw)
  if (!current) return
  panel.close(false)
  state.profile = current
  s = session(current)
  resetTime()
  readSound()
  refresh()
  toast('別のタブの育成記録を反映しました')
}
window.addEventListener('storage', (event) => {
  if (event.key === SAVE_KEY) syncSave()
  if (event.key === 'oyatsu.sound') {
    readSound()
    if (!state.profile.sound) audio.unlock(false)
    update(s)
  }
})
window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return
  syncSave()
  readSound()
  update(s)
})
window.addEventListener('resize', resize)
new ResizeObserver(resize).observe(canvas)
resize()
warn()
refresh()
document.fonts.ready.then(draw)
requestAnimationFrame(loop)
