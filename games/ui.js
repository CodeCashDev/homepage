import { load, SAVE_KEY } from './shiokaze/career.js'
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
export const today = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10)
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
    // A shared print is for the recipient, not part of the page address for analytics.
    page_location: location.href.split('#')[0],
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
$('#settings').disabled = false
$('#settings').onclick = () => {
  prefs.returnValue = ''
  prefs.showModal()
}
if ($('#opt')) {
  $('#opt').hidden = !!get('stats')
  $('#opt').onclick = $('#settings').onclick
}
prefs.onclose = () => {
  if (!prefs.returnValue) return
  set('stats', prefs.returnValue)
  if ($('#opt')) $('#opt').hidden = true
  window['ga-disable-' + analytics] = prefs.returnValue !== 'yes'
  enable()
}
let audio
const speaker = $('#sound')
function soundState() {
  speaker.setAttribute('aria-pressed', get('sound', false))
  $('#chime')?.setAttribute('aria-pressed', speaker.ariaPressed)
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
speaker.disabled = false
speaker.onclick = () => {
  speaker.setAttribute('aria-pressed', speaker.ariaPressed !== 'true')
  set('sound', speaker.ariaPressed === 'true')
  $('#chime')?.setAttribute('aria-pressed', speaker.ariaPressed)
  beep()
}
const cards = [...document.querySelectorAll('article')]
const list = $('#list')

// Only numbers are displayed. Player input and play history stay local.
function bestFor(id) {
  if (id === 'shiokaze') return load(1).profile.longest
  if (id !== 'iiwake') return 0
  try {
    const v = JSON.parse(localStorage.getItem('iiwake.cards.v1'))?.best
    return Number.isSafeInteger(v) && v > 0 ? v : 0
  } catch {
    return 0
  }
}
function render() {
  const likes = location.hash === '#likes'
  const records = location.hash === '#records'
  for (const a of document.querySelectorAll('nav a')) {
    const on =
      a.pathname === '/games/' &&
      location.pathname === a.pathname &&
      (likes || records ? a.hash === location.hash : !a.hash)
    if (on) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
  if (!list) return
  let any = false
  for (const card of cards) {
    const { id, unit } = card.dataset
    const liked = !!get('like.' + id)
    const value = bestFor(id)
    card.querySelector('.like').setAttribute('aria-pressed', String(liked))
    const badge = card.querySelector('.best')
    badge.hidden = !value
    badge.textContent = value ? '自己ベスト ' + value.toLocaleString('ja-JP') + unit : ''
    card.hidden = (likes && !liked) || (records && !value)
    if (!card.hidden) any = true
  }
  $('#list h2').textContent = likes ? 'お気に入り' : records ? '自己ベスト' : 'ゲーム一覧'
  $('.daily').hidden = likes || records
  $('#empty').hidden = any
  $('#empty').textContent = likes
    ? 'ハートを押したゲームがここに並びます。'
    : 'ゲームで記録を出すと、ここに自己ベストが表示されます。'
  $('#all').hidden = !likes && !records
}
for (const card of cards) {
  const { id } = card.dataset
  const like = card.querySelector('.like')
  like.disabled = false
  like.onclick = () => {
    const k = 'like.' + id
    if (!set(k, !get(k, false)))
      return alert('記録の保存にはサイトデータを有効にしてください。')
    beep()
    render()
  }
  for (const link of card.querySelectorAll('a'))
    link.onclick = () =>
      track('select_game', {
        game_id: id,
        source: 'catalog',
      })
}
for (const link of document.querySelectorAll('a[href="/games/partners/"],#lead'))
  link.onclick = () => track(link.id === 'lead' ? 'sponsor_contact' : 'sponsor_view', {})

$('.daily')?.addEventListener('click', () =>
  track('select_game', { game_id: 'iiwake', source: 'daily' }),
)
function refresh() {
  soundState()
  render()
}
refresh()
window.addEventListener('hashchange', refresh)
window.addEventListener('pageshow', refresh)
window.addEventListener('storage', ({ key }) => {
  if (!key || key.startsWith('oyatsu.') || key === 'iiwake.cards.v1' || key === SAVE_KEY)
    refresh()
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

const partner = $('#partner')
if (partner) {
  const show = () => {
    const now = today()
    partner.hidden = now < partner.dataset.start || now > partner.dataset.end
  }
  show()
  setInterval(show, 30000)
  window.addEventListener('pageshow', show)
  partner.querySelector('a').onclick = () =>
    track('sponsor_click', { campaign: partner.dataset.start })
}
