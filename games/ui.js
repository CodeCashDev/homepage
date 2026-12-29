import { recordKey } from './rules.js?v=10'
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
speaker.onclick = () => {
  speaker.setAttribute('aria-pressed', speaker.ariaPressed !== 'true')
  set('sound', speaker.ariaPressed === 'true')
  $('#chime')?.setAttribute('aria-pressed', speaker.ariaPressed)
  beep()
}
const cards = [...document.querySelectorAll('article')]
const list = $('#list')
const archive = list?.dataset.page === 'archive'
let group = ''
const likes = () => location.hash === '#likes',
  records = () => location.hash === '#records'
// Only players with a local record need the simulation on the gallery page.
let verifier, loading
function bestFor(id, record, day) {
  if (!record) return
  if (verifier) return verifier(id, record, day)
  loading ??= import('./replay.js?v=10')
    .then((mod) => {
      verifier = mod.savedScore
      render()
    })
    .catch(() => {
      loading = null
      if (records() && $('#empty')) {
        $('#empty').hidden = false
        $('#empty').textContent =
          '記録の確認に失敗しました。ページを再読み込みしてください。'
      }
    })
}
function render() {
  let count = 0
  for (const card of cards) {
    const { id, unit } = card.dataset
    let best, day
    if (id === 'iiwake') {
      // Only display the local streak. Conversation text never enters the catalog.
      try {
        const value = JSON.parse(localStorage.getItem('iiwake.cards.v1'))?.best
        if (Number.isSafeInteger(value) && value > 0) best = { value }
      } catch {}
    } else {
      best = bestFor(id, get(recordKey(id)))
      day = bestFor(id, get(recordKey(id, 'daily')), today())
    }
    card.querySelector('.like').setAttribute('aria-pressed', !!get('like.' + id))
    const pb = card.querySelector('.best')
    const badges = []
    if (best) badges.push('自己ベスト ' + best.value.toLocaleString('ja-JP') + unit)
    if (day) badges.push('日替わり ' + day.value.toLocaleString('ja-JP') + unit)
    pb.hidden = !badges.length
    pb.textContent = badges.join('　')
    if (!archive) continue
    card.hidden = likes()
      ? !get('like.' + id)
      : records()
        ? !badges.length
        : card.hasAttribute('data-current') ||
          (!!group && group !== card.dataset.group)
    if (!card.hidden) count++
  }
  if (!list) return
  const filter = likes() || records()
  if (filter && !archive) {
    // Keep bookmarked filters from the previous catalog working.
    location.replace('/games/archive/' + location.hash)
    return
  }
  for (const link of document.querySelectorAll('nav a')) {
    const active = filter
      ? link.hash === location.hash
      : !link.hash && link.pathname === location.pathname
    if (active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (!archive) return
  $('.groups').hidden = filter
  $('.listHead .daily').hidden = filter
  $('#list h1 span').textContent = likes()
    ? 'お気に入り'
    : records()
      ? '自己ベスト'
      : 'アーカイブ'
  $('#count').textContent = count
  $('#empty').hidden = !!count || !!(records() && loading && !verifier)
  $('#empty').textContent = likes()
    ? 'ハートを押したゲームがここに並びます。'
    : 'プレイ後に、このブラウザでの最高記録が表示されます。'
}
for (const choice of document.querySelectorAll('.groups button')) {
  choice.onclick = () => {
    group = choice.dataset.group
    for (const button of document.querySelectorAll('.groups button'))
      button.setAttribute('aria-pressed', String(button === choice))
    render()
  }
}
for (const card of cards) {
  const { id } = card.dataset
  card.querySelector('.like').onclick = () => {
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
        source: archive ? 'archive' : list ? 'catalog' : 'related',
      })
}
for (const link of document.querySelectorAll('a[href="/games/partners/"],#lead'))
  link.onclick = () =>
    track(link.id === 'lead' ? 'sponsor_contact' : 'sponsor_view', {})
let lastDay
function refresh() {
  lastDay = today()
  soundState()
  render()
  if ($('#list')) {
    const entries = cards.filter((card) => !card.hasAttribute('data-current'))
    const { id } =
      entries[Math.floor(Date.parse(lastDay) / 86400000) % entries.length].dataset
    $('.daily').href =
      '/games/' + id + '/' + (id === 'iiwake' ? '#daily' : '?daily=1')
    if (likes() || records()) window.scrollTo(0, 0)
  }
}
refresh()
window.addEventListener('hashchange', refresh)
if ($('#list')) {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh()
  })
  window.addEventListener('storage', ({ key }) => {
    if (!key || key.startsWith('oyatsu.') || key === 'iiwake.cards.v1') render()
  })
  setInterval(() => {
    if (lastDay !== today()) refresh()
  }, 30000)
}
window.addEventListener('pageshow', (e) => {
  if (e.persisted) refresh()
})
if ($('#machine'))
  import('./engine.js?v=10').catch(() => {
    $('#start').disabled = false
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
