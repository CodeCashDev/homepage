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

// The gallery only moves when requested, so a visitor can follow a game link at their own pace.
const hero = $('.hero')
const scenes = all('.scenery img')
const links = all('.featured a')
const dots = all('.dots button')
let current = 0
function choose(index) {
  current = (index + scenes.length) % scenes.length
  hero.classList.toggle('night', current === 1)
  hero.classList.toggle('city', current === 2)
  scenes.forEach((scene, i) => {
    scene.classList.toggle('active', i === current)
    dots[i].setAttribute('aria-pressed', String(i === current))
    links[i].hidden = i !== current
  })
}
$('.controls').hidden = false
$('#prev').onclick = () => choose(current - 1)
$('#next').onclick = () => choose(current + 1)
dots.forEach((button, i) => (button.onclick = () => choose(i)))
let start
hero.addEventListener(
  'touchstart',
  ({ touches }) => {
    start = touches.length === 1 ? touches[0] : null
  },
  { passive: true },
)
hero.addEventListener(
  'touchend',
  ({ changedTouches }) => {
    if (!start) return
    const dx = changedTouches[0].clientX - start.clientX,
      dy = changedTouches[0].clientY - start.clientY
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 2)
      choose(current - Math.sign(dx))
    start = null
  },
  { passive: true },
)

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
  dots.forEach((button, i) =>
    button.setAttribute('aria-label', links[i].textContent),
  )
  $('#email').href =
    'mailto:support@codetas.com?subject=' +
    encodeURIComponent(
      lang === 'ja' ? 'ゲーム制作のご相談' : 'Game development inquiry',
    )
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
const mascot = $('.wordmark img')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
function describeJump() {
  const time = modes[selected].duration.toFixed(2)
  $('output').textContent =
    language === 'ja'
      ? '滞空時間 ' + time + ' 秒'
      : 'Time in the air  ' + time + ' s'
}
function draw(t) {
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const ink = '#101d42',
    leaf = '#1a967c'
  rect(0, 0, 480, 236, '#8eebff')
  for (const [x, y] of [
    [25, 38],
    [119, 71],
    [347, 41],
    [435, 102],
  ]) {
    rect(x, y, 70, 9, '#fff')
    rect(x + 12, y - 9, 44, 9, '#fff')
    rect(x + 28, y - 16, 22, 7, '#fff')
  }
  for (let x = 0; x < 480; x += 8) {
    const hill = 172 - 17 * Math.cos(x * 0.027) - 15 * Math.cos(x * 0.048)
    rect(x, hill, 8, 68, '#51cbb6')
    rect(x, hill + 12, 8, 65, '#4bb9a7')
    rect(x, 187 + 6 * Math.cos(x * 0.06), 8, 28, leaf)
  }
  rect(0, 194, 480, 42, ink)
  rect(0, 197, 480, 12, '#b0ed59')
  rect(0, 205, 480, 6, leaf)
  rect(0, 211, 480, 25, '#965743')
  for (let n = 0; n < 18; n++) {
    rect(28 * n, 200, 10, 5, '#e2ff9c')
    rect(28 * n + 10, 214, 16, 7, '#cd8359')
    rect(28 * n - 4, 224, 15, 7, '#ad6442')
  }
  const h = modes[selected].height
  const arc = (u) => 4 * u * (1 - u) * h
  for (let j = 0; j <= 32; j++)
    rect(57 + j * 11.3, 173 - arc(j / 32), 4, 4, '#142765a0')
  const u = t
  const x = 59 + 362 * u,
    y = 177 - arc(u)
  for (const point of [0.25, 0.5, 0.75]) {
    const cx = 59 + 362 * point,
      cy = 174 - arc(point)
    if (u < point - 0.04) {
      rect(cx - 8, cy - 12, 16, 24, ink)
      rect(cx - 11, cy - 8, 22, 16, ink)
      rect(cx - 6, cy - 9, 12, 18, '#ffcb18')
      rect(cx - 8, cy - 5, 16, 10, '#ffcb18')
      rect(cx - 4, cy - 6, 4, 10, '#fff7b5')
    } else if (u < point + 0.16) {
      rect(cx - 9, cy - 2, 18, 4, '#fff')
      rect(cx - 2, cy - 11, 4, 22, '#fff')
    }
  }
  ctx.imageSmoothingEnabled = false
  if (mascot.naturalWidth)
    ctx.drawImage(mascot, Math.round(x) - 22, Math.round(y) - 22, 44, 40)
}
function jump() {
  cancelAnimationFrame(animation)
  if (reduced.matches) {
    draw(0.5)
    return
  }
  const time = performance.now()
  const frame = (now) => {
    const t = Math.min(
      1,
      Math.max(0, (now - time) / (1000 * modes[selected].duration)),
    )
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
mascot.addEventListener('load', () => draw(0))
try {
  if (localStorage.getItem('codetas-lang') === 'en') language = 'en'
} catch {}
translate(language)
