import { pen, ink, paper } from './ink.js'
import { challengeCode } from '../challenge.js?v=10'
import { createRun } from '../replay.js?v=10'

// Share just the finished composition (6 or 10 bytes), never the replay.
// The fragment stays out of HTTP requests. Received art is presentation
// only and cannot write a best score or influence the player's simulation.
export function attachPrint(link, report) {
  link.hash = 'p=' + report.print.map((v) => v.toString(16).padStart(2, '0')).join('')
}
export function readPrint(id, challenge, hash) {
  if (!challenge || !/^#p=(?:[a-f0-9]{12}|[a-f0-9]{20})$/.test(hash)) return
  const bytes = hash
    .slice(3)
    .match(/../g)
    .map((pair) => parseInt(pair, 16))
  const report = createRun(id, challenge.seed).round.fromPrint(bytes)
  if (report?.score === challenge.goal) return report
}

function draw(button, paint, report) {
  const canvas = button.querySelector('canvas')
  const c = canvas.getContext('2d')
  c.save()
  c.scale(2, 2)
  paint(pen(c), report)
  c.restore()
  canvas.setAttribute('aria-label', report.message + '　' + report.detail)
  button.onclick = () => {
    const dialog = document.getElementById('artwork')
    const image = dialog.querySelector('img')
    image.alt = canvas.getAttribute('aria-label')
    image.src = canvas.toDataURL()
    dialog.showModal()
  }
  button.hidden = false
  return canvas
}
export function showReceived(id, duel, paint) {
  const incoming = readPrint(id, duel, location.hash)
  if (!incoming) return
  draw(document.getElementById('received'), paint, incoming)
  document.querySelector('#intro .poster').hidden = true
}

async function printable(image, link, id) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1030
  const p = pen(canvas.getContext('2d'))
  p.c.drawImage(image, 0, 0)
  p.box(0, 790, 1200, 240, ink)
  p.text('スキマプレイ', 44, 857, 46, paper, 'dela', 500, 'left')
  p.text('同じお題であそぶ　→', 914, 922, 39, '#ffdf56', 'jp', 430, 'right')
  p.text(
    'codetas.com/games/' + id + '/',
    45,
    963,
    34,
    paper,
    'outfit',
    430,
    'left',
    550,
  )
  // A downloaded picture is still useful if the optional QR module is offline.
  try {
    const code = await challengeCode(link, 224)
    p.c.drawImage(code, 1180 - code.width, 910 - code.height / 2)
  } catch {
    p.text('CodeTas', 1070, 909, 43, paper, 'outfit', 175)
  }
  return canvas
}
// End the vertical replay on the same print that the recipient will see.
export function endCard(id, report, score) {
  const print = document.getElementById('print')
  return (context, code) => {
    const p = pen(context)
    const yellow = '#ffde4b'
    p.box(0, 0, 360, 640, ink)
    p.text('スキマプレイ', 180, 55, 18, yellow, 'dela')
    p.text(report.message, 180, 110, 24, paper, 'dela', 326)
    p.c.drawImage(print, 12, 147, 336, 221)
    p.text(score, 180, 411, 35, yellow, 'dela')
    p.line(24, 453, 336, 453, '#625f67', 1)
    if (code) {
      p.c.drawImage(code, 33, 514 - code.height / 4, code.width / 2, code.height / 2)
    }
    const x = code ? 130 : 180
    const align = code ? 'left' : 'center'
    p.text('同じお題であそぶ', x, 497, 19, paper, 'jp', 197, align)
    p.text(
      'codetas.com/games/' + id + '/',
      x,
      529,
      15,
      yellow,
      'outfit',
      204,
      align,
      600,
    )
  }
}
export function finishPrint({
  id,
  paint,
  report,
  link,
  title,
  score,
  intent,
  events,
}) {
  attachPrint(link, report)
  const image = draw(document.getElementById('preview'), paint, report)
  const fileName = id + '-' + report.score + '.png'
  const print = printable(image, link, id)
  const native = document.getElementById('nativeShare')
  const summary = {
    title,
    text: title + '　' + score + '「' + report.message + '」',
    url: link.href,
  }
  let payload = summary
  if (navigator.share) {
    native.hidden = false
    native.onclick = async () => {
      intent('native')
      try {
        await navigator.share(payload)
        events('share', { method: 'native', score: report.score })
      } catch (error) {
        if (error.name !== 'AbortError') {
          // Some browsers advertise file sharing but reject it for a given target.
          payload = summary
          document.getElementById('manual').value = link.href
          document.getElementById('manual').hidden = false
        }
      }
    }
    // Prepare before the tap to preserve transient user activation on iOS.
    if (navigator.canShare && window.File)
      print.then((canvas) => {
        canvas.toBlob((blob) => {
          if (!blob) return
          const files = [new File([blob], fileName, { type: 'image/png' })]
          const data = { ...summary, files }
          if (navigator.canShare(data)) payload = data
        }, 'image/png')
      })
  }
  return async () => {
    const canvas = await print
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = fileName
    a.click()
  }
}
