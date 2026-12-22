const $ = (s) => document.querySelector(s)
export const get = (k, d = null) => {
  try {
    return JSON.parse(localStorage.getItem('oyatsu.' + k)) ?? d
  } catch {
    return d
  }
}
export const set = (k, v) => {
  try {
    localStorage.setItem('oyatsu.' + k, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
export const today = () =>
  new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)
const prod = location.hostname === 'www.codetas.com'
const analytics = 'G-29S2N31R45'
function enable() {
  if (!prod || window.gtag || get('stats') !== 'yes') return
  window.dataLayer = window.dataLayer || []
  window.gtag = function () {
    window.dataLayer.push(arguments)
  }
  gtag('js', new Date())
  gtag('config', analytics, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  const script = document.createElement('script')
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + analytics
  document.head.append(script)
}
enable()
export function track(event, data) {
  if (get('stats') === 'yes') window.gtag?.('event', event, data)
}
const prefs = $('#prefs')
$('#settings').onclick = () => {
  prefs.returnValue = ''
  prefs.showModal()
}
if ($('#consent')) $('#consent').onclick = $('#settings').onclick
prefs.onclose = () => {
  if (!prefs.returnValue) return
  set('stats', prefs.returnValue)
  if ($('#consent')) $('#consent').hidden = true
  window['ga-disable-' + analytics] = prefs.returnValue !== 'yes'
  enable()
}
let audio
const speaker = $('#sound')
function soundState() {
  speaker.setAttribute('aria-pressed', get('sound', false))
}
soundState()
export function beep(hz = 550, length = 0.1) {
  if (speaker.ariaPressed !== 'true' || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const wave = audio.createOscillator(),
    amp = audio.createGain()
  wave.frequency.value = hz
  amp.gain.value = 0.08
  amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + length)
  wave.connect(amp).connect(audio.destination)
  wave.start()
  wave.stop(audio.currentTime + length)
}
speaker.onclick = () => {
  speaker.setAttribute('aria-pressed', speaker.ariaPressed !== 'true')
  set('sound', speaker.ariaPressed === 'true')
  beep()
}
const cards = [...document.querySelectorAll('article')]
const likes = () => location.hash === '#likes',
  records = () => location.hash === '#records'
function render(filter = 'すべて') {
  let count = 0
  for (const card of cards) {
    const id = card.dataset.id,
      liked = get('like.' + id, false),
      best = get('best.' + id)
    card.querySelector('.like').setAttribute('aria-pressed', liked)
    card.querySelector('.best').textContent = best
      ? 'ベスト ' + best.value + best.unit
      : ''
    if (!$('#list')) continue
    card.hidden =
      (likes() && !liked) ||
      (records() && !best) ||
      (filter !== 'すべて' && filter !== card.dataset.kind)
    if (!card.hidden) count++
  }
  if (!$('#list')) return
  $('#list h2 span').textContent = likes()
    ? 'お気に入り'
    : records()
      ? 'きろく'
      : 'ゲーム一覧'
  $('#count').textContent = count + '本'
  $('#empty').hidden = !!count
  $('#empty').textContent = likes()
    ? 'ハートを押すと、ここにゲームが並びます。'
    : 'ゲームを最後まで遊ぶと、ベスト記録がここに並びます。'
  $('#filters').hidden = likes() || records()
  $('#all').hidden = !$('#filters').hidden
  for (const btn of document.querySelectorAll('#filters button')) {
    btn.setAttribute('aria-pressed', btn.textContent === filter)
    btn.onclick = () => render(btn.textContent)
  }
}
for (const card of cards)
  card.querySelector('.like').onclick = () => {
    const k = 'like.' + card.dataset.id
    if (!set(k, !get(k, false)))
      return alert('保存にはブラウザのサイトデータを有効にしてください。')
    beep()
    render($('#filters [aria-pressed=true]')?.textContent)
  }
function refresh() {
  soundState()
  render()
  if ($('#list')) {
    $('.daily').href =
      cards[
        Math.floor(Date.parse(today()) / 86400000) % cards.length
      ].querySelector('a').href + '?daily=1'
    if (likes() || records()) $('#list').scrollIntoView()
  }
}
refresh()
window.addEventListener('hashchange', refresh)
window.addEventListener('pageshow', refresh)
if ($('#machine'))
  import('./engine.js').catch(() => {
    $('#start').textContent = '再読み込み'
    $('#start').onclick = () => location.reload()
  })
// Only generated for a manually approved, consent-configured catalog.
const slot = $('.catalog-ad ins')
if (prod && slot) {
  const script = document.createElement('script')
  script.crossOrigin = 'anonymous'
  script.async = true
  script.src =
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
    slot.dataset.adClient
  document.head.append(script)
  ;(window.adsbygoogle = window.adsbygoogle || []).push({})
}
