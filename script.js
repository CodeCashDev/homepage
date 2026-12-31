const select = (selector) => document.querySelector(selector)
const languageButton = select('.language')
const draft = select('.draft')
const message = select('#message')
const manual = select('#manual')
const statusText = select('#status')
const defaultStatus = statusText.textContent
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
  clearDraft()
}

languageButton.onclick = () => {
  translate(languageButton.dataset.lang)
  try {
    localStorage.setItem('codetas-lang', language)
  } catch {
    // Language switching also works when the browser blocks persistent storage.
  }
}

function clearDraft() {
  manual.hidden = true
  manual.value = ''
  statusText.textContent = language === 'en' ? statusText.dataset.en : defaultStatus
}

function createDraft() {
  const topic = select('.draft input:checked').labels[0].textContent.trim()
  const body = message.value.trim()
  return language === 'en'
    ? ['Hello CodeTas,', '', 'Project type: ' + topic, body, '', 'Thank you.'].join('\n')
    : [
        'CodeTas ご担当者様',
        '',
        '開発のご相談です。',
        '希望する内容　' + topic,
        body,
        '',
        'よろしくお願いいたします。',
      ].join('\n')
}

draft.addEventListener('input', clearDraft)
for (const link of document.querySelectorAll('[data-take]')) {
  link.addEventListener('click', () => {
    select('.draft input[value="' + link.dataset.take + '"]').checked = true
    clearDraft()
  })
}

// Never put the message into the URL, web storage or an analytics event.
select('#copyText').onclick = async () => {
  const text = createDraft()
  const english = language === 'en'
  try {
    await navigator.clipboard.writeText(text)
    statusText.textContent = english
      ? 'Copied. Paste the draft into your email to send it.'
      : 'コピーしました。メールに貼り付けてお送りください。'
  } catch {
    manual.value = text
    manual.hidden = false
    manual.focus()
    manual.select()
    statusText.textContent = english
      ? 'Copy the selected draft and paste it into your email.'
      : '下の文をコピーして、メールに貼り付けてください。'
  }
}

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
draft.hidden = false
try {
  if (localStorage.getItem('codetas-lang') === 'en') translate('en')
} catch {
  // Japanese is the default when no saved preference is available.
}
