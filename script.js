const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const menu = $('#menu')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  $('#nav').classList.toggle('open', open)
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(min-width:941px)').addEventListener('change', () => setMenu(false))
$('#year').textContent = new Date().getFullYear()

const labels = all('[data-en]').map((el) => [el, el.innerHTML])
const title = document.title
let language = 'ja'
function translate(lang) {
  language = lang
  document.documentElement.lang = lang
  document.title = lang === 'en' ? 'CodeTas | Game Development Studio' : title
  for (const [el, ja] of labels) {
    if (lang === 'ja') el.innerHTML = ja
    else el.textContent = el.dataset.en
  }
  for (const button of all('[data-lang]'))
    button.setAttribute('aria-pressed', String(button.dataset.lang === lang))
  $('#email').href =
    'mailto:support@codetas.com?subject=' +
    encodeURIComponent(lang === 'ja' ? 'ゲーム制作のご相談' : 'Game development inquiry')
  describeJump()
}
for (const button of all('[data-lang]'))
  button.onclick = () => {
    translate(button.dataset.lang)
    try {
      localStorage.setItem('codetas-lang', language)
    } catch {}
  }

// Vary launch velocity and gravity independently to make the controls tangible.
const modes = [
  { height: 68, duration: 0.48 },
  { height: 110, duration: 0.78 },
  { height: 146, duration: 1.24 },
]
const samples = all('.switches button')
let selected = 1,
  animation
const canvas = $('.lab canvas')
const ctx = canvas.getContext('2d')
ctx.scale(2, 2)
const skyline = new Image()
skyline.src = '/games/premiere/brake.webp?v=7'
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
function describeJump() {
  const time = modes[selected].duration.toFixed(2)
  $('output').textContent =
    language === 'ja' ? '滞空時間 ' + time + ' 秒' : 'Time in the air  ' + time + ' s'
}
function draw(t) {
  ctx.fillStyle = '#141b22'
  ctx.fillRect(0, 0, 480, 236)
  if (skyline.naturalWidth) ctx.drawImage(skyline, 0, -58, 480, 320)
  ctx.fillStyle = '#08101882'
  ctx.fillRect(0, 0, 480, 236)
  const h = modes[selected].height
  const arc = (u) => 4 * u * (1 - u) * h
  const y = (u) => 182 - arc(u),
    x = (u) => 45 + 390 * u
  for (const px of [0, 387]) {
    ctx.fillStyle = '#11151c'
    ctx.fillRect(px, 194, 93, 42)
    ctx.fillStyle = '#8ba1af'
    ctx.fillRect(px, 194, 93, 2)
    ctx.fillStyle = '#ffcc76'
    for (let j = 0; j < 5; j++) ctx.fillRect(px + 10 + j * 17, 212, 7, 12)
  }
  for (let j = 0; j <= 36; j++) {
    const u = j / 36
    ctx.fillStyle = u < t ? '#ff6b4e' : '#f4eee6ae'
    ctx.beginPath()
    ctx.arc(x(u), y(u), 1.74, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.save()
  ctx.translate(x(t), y(t))
  ctx.rotate(t * 2 * Math.PI)
  ctx.fillStyle = '#ff5438'
  ctx.fillRect(-12, -12, 24, 24)
  ctx.fillStyle = '#ffddd3'
  ctx.fillRect(-12, -12, 24, 3)
  ctx.restore()
}
function jump() {
  cancelAnimationFrame(animation)
  if (reduced.matches) {
    draw(0.5)
    return
  }
  const time = performance.now()
  const frame = (now) => {
    const t = Math.min(1, Math.max(0, (now - time) / (1000 * modes[selected].duration)))
    draw(t)
    if (t < 1) animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}
samples.forEach(
  (button, i) =>
    (button.onclick = () => {
      selected = i
      samples.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
      describeJump()
      jump()
    }),
)
$('#jump').onclick = jump
if (reduced.matches) $('#jump').hidden = true
reduced.addEventListener('change', () => {
  cancelAnimationFrame(animation)
  $('#jump').hidden = reduced.matches
  draw(0)
})
$('.lab').hidden = false
draw(0)
skyline.addEventListener('load', () => draw(0))
try {
  if (localStorage.getItem('codetas-lang') === 'en') language = 'en'
} catch {}
translate(language)
