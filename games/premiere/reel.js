import { isArcade } from '../rules.js?v=11'
import { fieldHeight } from '../shorts/pointer.js'
import { createRun, hz } from '../replay.js?v=11'
import {
  paint,
  paper,
  night,
  amber,
  vermilion,
  clamp,
  round,
  min,
  max,
  floor,
  abs,
} from './paint.js?v=7'
import { synthesizer } from './effects.js?v=11'
import { offset } from './brake.js?v=7'
import { challengeCode } from '../challenge.js?v=11'

// Derive the highlight from the actual round. Replay forward from its seed
// on demand instead of recording a full game or retaining a frame history.
export function moment(id, s, record) {
  const end = record.frame / hz
  if (s.report && isArcade(id)) {
    const t = s.report.focus
    const start = max(0, min(t - 5, end - 7.2))
    return {
      start,
      finish: min(end, start + 7.2),
      photo: t,
      intro: s.report.intro,
      caption: s.report.caption,
    }
  }
  if (s.report) {
    // Keep the set-up and reveal together. Only the press conference is
    // long enough to need a cut, from its first tap through the photo.
    const press = id === 'ojigi'
    const t = s.report.focus
    return {
      start: press ? max(0, t - 3) : 0,
      finish: press ? min(end, t + 1.1) : end,
      photo: t,
      intro: s.report.intro,
      caption: s.report.caption,
    }
  }
  if (id === 'brake') {
    const best = [...s.stops].sort((a, b) => abs(a.cm) - abs(b.cm))[0]
    const t = best?.time ?? end
    return {
      start: max(0, t - 4.5),
      finish: min(end, t + 2.7),
      photo: min(end, t + 0.18),
      caption: best ? best.name + '　' + offset(best.cm) : '終電の運転記録',
    }
  }
  if (id === 'haul') {
    const t = s.history.at(-1)?.contact ?? end
    return {
      start: max(0, end - 7),
      finish: end,
      photo: max(0, t - 0.14),
      caption: s.loss
        ? s.loss.def.name + 'が落ちた！'
        : '積載 ' + record.value + ' 個！',
    }
  }
  const t = s.history.at(-1)?.time ?? max(0, end - 2)
  return {
    start: max(0, end - 7),
    finish: end,
    photo: min(end, t + 0.09),
    caption: s.shattered
      ? '国宝粉砕　' + record.value + ' 個を防いだ'
      : '3分間、守り切った！',
  }
}
export function replayFrames(record) {
  const run = createRun(record.id, record.seed, undefined, true, record.rules)
  const { inputs } = record
  let index = 0
  return (frame, effect) => {
    run.g.effect = effect
    while (run.frame < min(record.frame, frame) && !run.end) {
      while (inputs[index]?.[0] === run.frame) run.input(...inputs[index++].slice(1))
      run.step()
    }
    return run
  }
}
export function still(record, focus, view) {
  const canvas = document.createElement('canvas')
  canvas.width = 720
  canvas.height = 1080
  const c = canvas.getContext('2d')
  c.scale(2, 2)
  c.lineJoin = c.lineCap = 'round'
  const r = replayFrames(record)(round(focus.photo * hz))
  view.render(r.g, r.round, c)
  return canvas
}

export function reel({ view, record, focus, title, score, detail, link, endCard }) {
  let code
  // The last frame still has a readable address if the QR module cannot load.
  if (link)
    challengeCode(link)
      .then((result) => {
        code = result
      })
      .catch(() => {})
  const duration = clamp(focus.finish - focus.start, 4.8, endCard ? 7.5 : 9)
  const from = round(hz * focus.start),
    to = round(hz * focus.finish)
  const simulate = replayFrames(record)
  simulate(from)
  return {
    seconds: duration + (endCard ? 2.8 : 2.25),
    draw(canvas, t, effect) {
      const c = canvas.getContext('2d')
      const { text, rect, tag } = paint(c)
      const run = simulate(from + floor(clamp(t / duration) * (to - from)), effect)
      c.save()
      c.scale(2, 2)
      c.lineJoin = c.lineCap = 'round'
      rect(0, 0, 360, 640, night)
      if (endCard && t >= duration) {
        endCard(c, code)
        c.restore()
        return
      }
      c.save()
      rect(0, 50, 360, 540, night)
      c.beginPath()
      c.rect(0, 50, 360, 540)
      c.clip()
      const arcade = isArcade(record.id)
      const top = arcade ? (640 - fieldHeight) / 2 : 50
      if (arcade) {
        text(focus.intro, 180, 89, 20, amber, 'center', 850, 335)
        text(run.round.view.indicator, 180, 550, 18, paper, 'center', 750, 332)
        c.beginPath()
        c.rect(0, top, 360, fieldHeight)
        c.clip()
      }
      c.translate(0, top)
      view.render(run.g, run.round, c)
      c.restore()
      rect(0, 0, 360, 50, night)
      rect(0, 590, 360, 50, night)
      rect(15, 17, 3, 17, vermilion)
      text(title, 26, 25, 18, paper, 'left', 800, 230)
      tag('CodeTas', 344, 25, 17, paper, 'right')
      rect(0, 587, 360 * clamp(t / duration), 3, vermilion)
      const caption = arcade
        ? 'スキマプレイ　｜　codetas.com'
        : focus.intro && run.g.t < focus.photo
          ? focus.intro
          : focus.caption
      text(caption, 180, 614, 15, amber, 'center', 750, 336)
      if (t >= duration) {
        rect(0, 50, 360, 537, '#070d13df')
        text(title, 180, 173, 24)
        text(score, 180, 238, 44, amber, 'center', 850, 322)
        text(detail, 180, 297, 15, paper, 'center', 700, 334)
        rect(35, 346, 290, 1, '#66727e')
        if (code)
          c.drawImage(
            code,
            35,
            Math.round(427 - code.height / 4),
            code.width / 2,
            code.height / 2,
          )
        const x = code ? 136 : 180,
          align = code ? 'left' : 'center'
        text('同じ条件で挑戦', x, 408, 17, paper, align)
        tag('codetas.com/games/' + record.id + '/', x, 442, 14, paper, align)
      }
      c.restore()
    },
  }
}
const codecs = [
  'video/mp4;codecs=avc1.42E01F',
  'video/mp4',
  'video/webm;codecs=vp8',
  'video/webm',
]
export function canRecord() {
  return (
    window.MediaRecorder?.isTypeSupported &&
    HTMLCanvasElement.prototype.captureStream &&
    codecs.find((type) => MediaRecorder.isTypeSupported(type))
  )
}
export function clipControls(options) {
  const $ = (id) => document.getElementById(id)
  const dialog = $('clip'),
    screen = $('clipScreen'),
    link = $('saveClip')
  const note = $('clipStatus'),
    sound = $('sound'),
    share = $('shareClip')
  let raf,
    capture,
    objectUrl,
    generation = 0,
    audio
  function endAudio() {
    if (audio) audio.close().catch(() => {})
    audio = null
  }
  function stop() {
    generation++
    cancelAnimationFrame(raf)
    if (capture?.state === 'recording') capture.stop()
    capture?.stream?.getTracks().forEach((track) => track.stop())
    capture = null
    endAudio()
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = null
    link.hidden = true
    link.removeAttribute('href')
    share.hidden = true
    share.onclick = null
  }
  dialog.onclose = stop
  function offerShare(blob, ext) {
    if (!navigator.canShare || !navigator.share || !window.File) return
    const file = new File([blob], link.download, { type: 'video/' + ext })
    const payload = {
      files: [file],
      title: options.title,
      text: options.title + '　' + options.score + '　同じ条件で挑戦！ #スキマプレイ',
      url: options.link.href,
    }
    if (!navigator.canShare(payload)) return
    share.hidden = false
    share.onclick = async () => {
      try {
        await navigator.share(payload)
        options.onShare()
      } catch (error) {
        if (error.name !== 'AbortError')
          note.textContent = '動画を保存してから共有してください'
      }
    }
  }
  function play() {
    stop()
    const current = generation
    const film = reel(options)
    let effect
    const supported = canRecord()
    note.textContent = 'ハイライト再生中'
    if (supported) {
      let stream
      try {
        stream = screen.captureStream(30)
        if (window.AudioContext && sound.getAttribute('aria-pressed') === 'true') {
          audio = new AudioContext()
          const mix = audio.createMediaStreamDestination()
          const bus = audio.createGain()
          bus.connect(mix)
          bus.connect(audio.destination)
          // Keep the audio clock active through silent frames and the end card.
          // Otherwise WebKit can receive a last audio timestamp before the video.
          const silence = audio.createConstantSource()
          silence.offset.value = 0
          silence.connect(mix)
          silence.start()
          stream.addTrack(mix.stream.getAudioTracks()[0])
          effect = synthesizer(audio, bus)
        }
        const withSound = [
          'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
          'video/mp4;codecs=avc1.42E01F,opus',
          'video/mp4',
          'video/webm',
        ]
        const type =
          (effect && withSound.find((item) => MediaRecorder.isTypeSupported(item))) ||
          supported
        const chunks = []
        const recorder = new MediaRecorder(stream, {
          mimeType: type,
          videoBitsPerSecond: 4200000,
        })
        capture = recorder
        recorder.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data)
        }
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop())
          if (current !== generation) return
          endAudio()
          const file = new Blob(chunks, { type: recorder.mimeType || type })
          if (file.size < 1024) {
            note.textContent = 'この端末では再生のみ対応しています'
            return
          }
          const ext = file.type.includes('mp4') ? 'mp4' : 'webm'
          objectUrl = URL.createObjectURL(file)
          link.download = options.record.id + '-' + options.record.value + '.' + ext
          link.href = objectUrl
          link.hidden = false
          note.textContent = '端末に保存できます'
          offerShare(file, ext)
        }
        recorder.onerror = () => {
          if (current === generation)
            note.textContent = 'この端末では再生のみ対応しています'
        }
        recorder.start()
        note.textContent = '再生後に動画を保存できます'
      } catch {
        stream?.getTracks().forEach((track) => track.stop())
        endAudio()
        effect = undefined
        capture = null
      }
    }
    const start = performance.now()
    function frame(now) {
      const t = (now - start) / 1000
      film.draw(screen, t, effect)
      if (t < film.seconds) raf = requestAnimationFrame(frame)
      else {
        if (capture?.state === 'recording') capture.stop()
        else {
          endAudio()
          note.textContent = 'この端末では再生のみ対応しています'
        }
      }
    }
    frame(start)
  }
  $('clipOpen').onclick = () => {
    dialog.showModal()
    play()
  }
  $('clipAgain').onclick = play
  link.onclick = options.onSave
}

// A compact record of the decisive actions for the result screen and share card.
export function breakdown(id, s) {
  if (s.report) return s.report.rows
  if (id === 'brake')
    return s.stops.map((r) => [
      r.name,
      (r.cm > 0 ? '＋' : r.cm < 0 ? '−' : '') + abs(r.cm) + 'cm',
    ])
  if (id === 'guard')
    return [
      ['最大連続', s.bestStreak + '個'],
      ['金の盾', s.bursts + '回'],
      ['連鎖', s.rebounds + '回'],
    ]
  return [
    ['ピタッと', s.perfect + '個'],
    ['最大連続', s.bestStreak + '個'],
    ['固定', s.locked + '回'],
  ]
}
