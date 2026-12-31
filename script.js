const select = (selector) => document.querySelector(selector)
const languageButton = select('.language')
const message = select('#message')
const japaneseTitle = document.title

// Keep the original text so a language change never replaces controls or user input.
const translations = [...document.querySelectorAll('[data-en]')].map((el) => [
  el,
  el.textContent,
])
const labels = [...document.querySelectorAll('[data-en-label]')].map((el) => [
  el,
  el.getAttribute('aria-label'),
])
const japanesePlaceholder = message.placeholder
let language = 'ja'

function translate(lang) {
  language = lang
  const english = language === 'en'
  document.documentElement.lang = language
  document.title = english ? 'CodeTas | Web App and Game Development Studio' : japaneseTitle
  for (const [el, ja] of translations) el.textContent = english ? el.dataset.en : ja
  for (const [el, ja] of labels)
    el.setAttribute('aria-label', english ? el.dataset.enLabel : ja)
  message.placeholder = english ? message.dataset.enPlaceholder : japanesePlaceholder
  languageButton.lang = english ? 'ja' : 'en'
  languageButton.dataset.lang = languageButton.lang
  languageButton.textContent = english ? 'JP' : 'EN'
  languageButton.setAttribute('aria-label', english ? 'JP – 日本語' : 'EN – English')
  message.setCustomValidity('')
  showStatus(statusKey)
  showButtonLabel()
}

languageButton.onclick = () => {
  translate(languageButton.dataset.lang)
  try {
    localStorage.setItem('codetas-lang', language)
  } catch {
    // Language switching also works when the browser blocks persistent storage.
  }
}

const inquiry = select('#inquiry')
const submitButton = select('#send')
const buttonLabel = select('#send span')
const japaneseButtonLabel = buttonLabel.textContent
const statusText = select('#status')
const fields = inquiry.querySelectorAll('input, textarea')
let sending = false
let statusKey = ''

const notices = {
  success: [
    'ご相談を受け付けました。ありがとうございます。',
    'Thank you. Your inquiry was sent.',
  ],
  invalid: [
    '入力内容と返信先メールアドレスをご確認ください。',
    'Check your message and email address.',
  ],
  limited: [
    '送信が集中しています。時間をおいてからお試しください。',
    'Too many requests. Please try again later.',
  ],
  failed: [
    '送信できませんでした。時間をおいて再度お試しいただくか、メールでご連絡ください。',
    'Unable to send. Please try again later or contact us by email.',
  ],
  unknown: [
    '送信結果を確認できませんでした。時間をおいてからお試しください。',
    'We could not confirm delivery. Please try again later.',
  ],
}

function showStatus(key) {
  statusKey = key
  statusText.dataset.state = !key ? '' : key === 'success' ? 'success' : 'error'
  statusText.textContent = key ? notices[key][language === 'en' ? 1 : 0] : ''
}

function showButtonLabel() {
  const english = language === 'en'
  if (sending) buttonLabel.textContent = english ? 'Sending…' : '送信中…'
  else buttonLabel.textContent = english ? buttonLabel.dataset.en : japaneseButtonLabel
}

function setSending(active) {
  sending = active
  for (const field of fields) field.disabled = active
  submitButton.disabled = active
  submitButton.setAttribute('aria-busy', String(active))
  showButtonLabel()
}

function inputChanged() {
  if (sending) return
  message.setCustomValidity('')
  if (statusKey) showStatus('')
}

inquiry.addEventListener('input', inputChanged)
for (const link of document.querySelectorAll('[data-take]')) {
  link.addEventListener('click', () => {
    if (sending) return
    select('#inquiry input[value="' + link.dataset.take + '"]').checked = true
    inputChanged()
  })
}

inquiry.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (sending || !inquiry.hasAttribute('action')) return
  if (!message.value.trim()) {
    message.setCustomValidity(
      language === 'ja' ? 'ご相談内容を入力してください。' : 'Enter a message.',
    )
    message.reportValidity()
    return
  }

  const payload = Object.fromEntries(new FormData(inquiry))
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 30000)
  showStatus('')
  setSending(true)
  try {
    const response = await fetch(inquiry.action, {
      method: 'POST',
      // A simple POST avoids preflight. Apps Script redirects to its JSON response.
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(payload),
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    })
    if (response.status === 429) return showStatus('limited')
    if (response.status === 400 || response.status === 422) return showStatus('invalid')
    if (!response.ok) return showStatus('failed')
    const result = await response.json()
    if (result?.sent !== true) {
      if (result?.code === 'limited' || result?.code === 'invalid')
        return showStatus(result.code)
      return showStatus('failed')
    }
    inquiry.reset()
    showStatus('success')
  } catch {
    // A timeout can occur after the provider accepted the message. Never retry automatically.
    showStatus('unknown')
  } finally {
    clearTimeout(timeout)
    setSending(false)
    // Make wrapped feedback visible on phones if the user is still at the form.
    const button = submitButton.getBoundingClientRect()
    if (button.bottom > 0 && button.top < innerHeight)
      statusText.scrollIntoView({ block: 'nearest' })
  }
})

const viewer = select('#viewer')
const screenshots = [...document.querySelectorAll('.screens a')]
let position = 0
function showScreen(index) {
  position = (index + screenshots.length) % screenshots.length
  const current = screenshots[position]
  const name = current.querySelector('span').textContent
  const image = select('.shot img')
  image.src = current.href
  image.alt = 'TRI CLASH ' + name
  select('#shotName').textContent = name + '　' + (position + 1) + ' / ' + screenshots.length
  select('#shotNote').textContent = current.querySelector('[hidden]').textContent
  viewer.scrollTop = 0
}

if (viewer.showModal) {
  screenshots.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      showScreen(index)
      viewer.showModal()
    })
  })
  select('.dismiss').onclick = () => viewer.close()
  select('.backward').onclick = () => showScreen(position - 1)
  select('.forward').onclick = () => showScreen(position + 1)
  viewer.onkeydown = (event) => {
    if (event.key === 'ArrowRight') showScreen(position + 1)
    if (event.key === 'ArrowLeft') showScreen(position - 1)
  }
  viewer.onclick = (event) => {
    if (event.target !== viewer) return
    const box = viewer.getBoundingClientRect()
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      viewer.close()
  }
}

select('#year').textContent = new Date().getFullYear()
languageButton.hidden = false
inquiry.hidden = !inquiry.hasAttribute('action')
try {
  if (localStorage.getItem('codetas-lang') === 'en') translate('en')
} catch {
  // Japanese is the default when no saved preference is available.
}
