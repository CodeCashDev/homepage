import { waitingForPlayer, firstAction } from './opening.js?v=11'
import { recordKey, isShort, isArcade } from './rules.js?v=11'
import { today, get, set, track, beep } from './ui.js?v=11'
import {
  createRun,
  daySeed,
  hz,
  verified,
  savedScore,
  continueRun,
  premiere,
} from './replay.js?v=11'
import {
  achievement,
  challenge,
  invite,
  comparison,
  downloadCard,
} from './challenge.js?v=11'
import {
  c,
  background,
  label,
  box,
  dot,
  ink,
  gold,
  loadClassic,
} from './paint.js?v=7'
const $ = (s) => document.querySelector(s)
const machine = $('#machine'),
  { game: id, unit } = machine.dataset
const params = new URLSearchParams(location.search)
const duel = challenge(params, daySeed(today(), id), id)
const daily = duel ? duel.daily : params.get('daily') === '1'
const friend = duel && !daily
const mode = $('#mode'),
  canvas = $('canvas')
let firstActionWait = null
let state = 'intro',
  run,
  day,
  last,
  raf,
  pointer,
  remainder = 0
const festival = id === 'yoidama'
const feature = premiere(id)
const current = isShort(id)
const arcade = isArcade(id)
const hint = $('#hint')
const tap = window.matchMedia('(hover:none) and (pointer:coarse)').matches
  ? 'タップ'
  : 'クリック'
if (arcade && tap === 'タップ') {
  for (const el of document.querySelectorAll('.guide .steps li'))
    el.textContent = el.textContent
      .replace('にカーソルを合わせてクリック', 'を狙ってタップ')
      .replaceAll('クリック', 'タップ')
}
const actionHints = {
  duck: {
    ready: '浮き輪を狙って' + tap + 'で発射！',
    flying: 'どこでも' + tap + 'でジャンプ！',
  },
  daruma: { ready: 'だるまを' + tap + '！ 青は大爆発' },
  gummy: { ready: 'グミを' + tap + '！ 落ちて4つで連鎖', drop: tap + 'で早送り' },
}[id]
function updateHint(s) {
  const text = actionHints[s.phase] ?? s.indicator
  if (hint.textContent !== text) hint.textContent = text
}
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let scene, movies, effects, keys, prints
if (feature) {
  const [graphics, audio, clips, keyboard] = await Promise.all([
    import('./premiere/view.js?v=11'),
    import('./premiere/effects.js?v=11'),
    import('./premiere/reel.js?v=11'),
    import('./premiere/keys.js?v=11'),
  ])
  scene = await graphics.loadScene(id, c, reduced)
  if (current) {
    const type = id === 'ojigi' ? 'yuji' : 'yusei'
    const [cards] = await Promise.all([
      import('./shorts/prints.js?v=11'),
      ...(arcade ? ['dela', 'jp'] : [type, 'dela', 'jp']).map((name) =>
        document.fonts.load('400 20px ' + name).catch(() => []),
      ),
    ])
    prints = cards
    prints.showReceived(id, duel, scene.print)
    $('#another').hidden = !!duel || daily
    $('#another').onclick = () => start(true)
  }
  movies = clips
  keys = keyboard.controls(id, keyboardRound, pause)
  effects = audio.createAudio($('#sound'))
  $('#sound').addEventListener('click', effects.arm)
  $('#chime').onclick = () => $('#sound').click()
}
function keyboardRound() {
  if (
    state !== 'playing' ||
    pointer != null ||
    document.querySelector('dialog[open]')
  )
    return
  if (arcade) effects.arm()
  advance(performance.now())
  if (state === 'playing') return run
}
if (!festival && !feature) {
  const [keyboard] = await Promise.all([
    import('./classic-keys.js?v=7'),
    loadClassic(id),
  ])
  keys = keyboard.controls(id, keyboardRound, pause)
}
const saveKey = friend
  ? 'autosave.duel'
  : daily
    ? 'autosave.daily3'
    : 'autosave.free3'
let renderFestival, hover, armSound, makeView
if (festival) {
  const [visual, audio] = await Promise.all([
    import('./yoidama/view.js?v=7'),
    import('./yoidama/sound.js'),
  ])
  armSound = audio.armSound
  const names = [
    '金木犀',
    '水鏡',
    '紅梅',
    '若葉',
    '藤しずく',
    '夕映え',
    '瑠璃',
    '千輪菊',
  ]
  let collection = (get('flowers', 0) | 0) & 255
  function update() {
    for (const b of document.querySelectorAll('.bookLink'))
      b.textContent =
        '花火帳　' + collection.toString(2).replaceAll('0', '').length + ' / 8'
  }
  update()
  makeView = (context) =>
    visual.createView(context, (k) => {
      if (collection & (1 << k)) return
      collection |= 1 << k
      set('flowers', collection)
      update()
    })
  for (const b of document.querySelectorAll('.bookLink'))
    b.onclick = () => {
      $('#shelf').replaceChildren()
      names.forEach((name, i) => {
        const cell = document.createElement('div'),
          unlocked = collection & (1 << i)
        const orb = document.createElement('canvas')
        orb.width = orb.height = 160
        const ctx = orb.getContext('2d')
        ctx.globalAlpha = unlocked ? 1 : 0.22
        visual.paintOrb(ctx, 80, 80, i, 72)
        cell.append(orb, unlocked ? name : '？')
        $('#shelf').append(cell)
      })
      $('#album').showModal()
    }
  $('#bank').onclick = () => {
    if (run.input(4)) resume()
  }
  $('#chime').onclick = () => {
    $('#sound').click()
    armSound()
  }
  $('#sound').addEventListener('click', armSound)
  for (const el of document.querySelectorAll('.helpLink'))
    el.onclick = () => $('#help').showModal()
  const pending = continueRun(get(saveKey), daily ? today() : null)
  if (pending && (!friend || pending.record().seed === duel.seed)) {
    $('#continue').hidden = false
    $('#continue').textContent = '続きから　' + pending.round.view.turn + ' / 100 玉'
    $('#continue').onclick = () => {
      if (daily && daySeed(today(), id) !== pending.record().seed)
        return location.reload()
      run = pending
      day = today()
      armSound()
      renderFestival = makeView(c)
      resume()
      events('game_resume')
    }
  }
}
function save() {
  if (!festival || !run || run.end || !run.round.view.turn || run.round.view.stop)
    return
  const record = run.record()
  if (daily) record.day = day
  set(saveKey, record)
}
const key = recordKey(id, friend ? 'duel' : daily ? 'daily' : 'free')
const events = (name, extra = {}) =>
  track(name, {
    game_id: id,
    via_challenge: duel ? 'yes' : 'no',
    mode: friend ? 'duel' : daily ? 'daily' : 'free',
    ...extra,
  })
mode.textContent = duel
  ? '通常に戻る'
  : daily
    ? '日替わり挑戦中　通常に戻る'
    : '今日のチャレンジ'
mode.onclick = () => {
  location.assign(location.pathname + (duel || daily ? '' : '?daily=1'))
}
if (daily)
  for (const el of document.querySelectorAll('.pblabel'))
    el.textContent = '日替ベスト'
const score = (n) => (n == null ? '—' : n.toLocaleString('ja-JP') + unit)
const readBest = () => {
  const raw = get(key)
  if (friend && raw?.seed !== duel.seed) return
  return savedScore(id, raw, daily ? day || today() : null)?.value
}
function target(value) {
  if (!duel) return
  $('#duel').hidden = false
  $('#duel').textContent =
    value == null
      ? '同じ条件で挑戦　目標 ' + score(duel.goal)
      : comparison(value, duel.goal, score)
}
if (friend)
  for (const el of document.querySelectorAll('.pblabel'))
    el.textContent = '挑戦ベスト'
target()
let bestOnEntry
const progressLabel = $('.hud div:first-child span')
function personal() {
  bestOnEntry = readBest()
  $('#personal').textContent = score(bestOnEntry)
  progressLabel.textContent = '今回の記録'
  $('#score').classList.remove('ahead')
}
personal()
function panel(next) {
  state = next
  machine.dataset.state = next
  document.body.classList.toggle('playing', next === 'playing')
  for (const el of document.querySelectorAll('.panel')) el.hidden = next !== el.id
  $('#pause').disabled = state !== 'playing'
  mode.disabled = !arcade && state === 'playing'
}
function finish() {
  if (state !== 'playing') return
  observeInput()
  if (festival) {
    const { bestChain, orders, turn, top } = run.round.view
    $('#summary').textContent =
      turn +
      ' 玉　最大 ' +
      bestChain +
      ' 連鎖　お題 ' +
      orders +
      ' 回達成' +
      (top === 7 ? '　大輪開花！' : '')
    set(saveKey, null)
  } else $('#summary').textContent = run.round.highlight()
  if (feature) $('#breakdown').replaceChildren()
  target(run.g.score)
  panel('result')
  centerGame()
  beep(720, 0.35)
  const record = run.record()
  if (daily) record.day = day
  const ok =
    (!current || run.round.view.report) && verified(id, record, daily ? day : null)
  const best = readBest(),
    value = record.value
  const improved = best == null || value > best
  const saved = ok && (!improved || set(key, record))
  const high = improved && saved ? value : best
  $('#score').textContent = $('#total').textContent = score(value)
  const badge = achievement(id, value, unit)
  $('#badge').textContent = badge.label
  $('#message').textContent = run.end
  $('#high').textContent = score(high)
  const bestLabel = friend ? '挑戦ベスト' : daily ? '日替ベスト' : '自己ベスト'
  $('#record').textContent = !ok
    ? '記録を確認できませんでした'
    : !saved
      ? 'このブラウザに保存できませんでした'
      : best == null
        ? '初記録！'
        : improved
          ? bestLabel + '更新！ ＋' + score(value - best)
          : best === value
            ? bestLabel + 'タイ！'
            : bestLabel + 'まで あと' + score(best - value)
  $('#record').classList.toggle('new', !!saved && improved)
  const share = $('#share')
  let shared = false
  function intent(method) {
    if (!shared) events('share_intent', { method, score: value })
    shared = true
  }
  share.onclick = () => {
    intent('x')
    events('share', { score: value, method: 'x' })
  }
  share.hidden = !ok
  if (feature) $('#clipOpen').hidden = true
  if (current) $('#preview').hidden = !ok
  if (!ok) share.removeAttribute('href')
  $('#manual').hidden = true
  $('#tools').hidden = !ok
  if (ok) {
    const title = $('h1').textContent
    const link = invite(location.origin + location.pathname, record)
    const detail = $('#summary').textContent
    const savePrint =
      current &&
      prints.finishPrint({
        id,
        paint: scene.print,
        report: run.round.view.report,
        link,
        title,
        score: score(value),
        intent,
        events,
      })
    const focus = feature ? movies.moment(id, run.round.view, record) : null
    const rows = feature ? movies.breakdown(id, run.round.view) : null
    if (feature) {
      const box = $('#breakdown')
      box.replaceChildren()
      for (const [name, value] of rows) {
        const cell = document.createElement('div')
        const top = document.createElement('small')
        const bottom = document.createElement('b')
        top.textContent = name
        bottom.textContent = value
        cell.append(top, bottom)
        box.append(cell)
      }
      $('#clipOpen span').textContent = current
        ? '動画を見る'
        : movies.canRecord()
          ? 'ハイライト再生・動画保存'
          : 'ハイライト再生'
    }
    const resultText = () => {
      if (current) {
        const prompt = {
          duck: 'このアヒル、もっと飛ばせる？',
          daruma: '3発で全員吹き飛ばせる？',
          gummy: 'この並び、何連鎖いける？',
          neko: '3匹ともいい顔で撮れる？',
          ojigi: 'この会見、代わりに謝ってみて！',
          nigaoe: '3秒で覚えた顔、どこまで似せられる？',
        }[id]
        return [run.end, '「' + title + '」' + score(value), prompt, ''].join('\n')
      }
      const action =
        id === 'brake'
          ? 'もっとピタッと止められる？'
          : id === 'haul'
            ? '軽トラに何個積める？'
            : '何個まで弾き返せる？'
      return (
        [
          title + '　' + score(value) + ' ' + badge.stars,
          run.end,
          detail,
          action,
        ].join('\n') + '\n'
      )
    }
    if (feature) {
      movies.clipControls({
        record,
        focus,
        title,
        score: score(value),
        view: scene,
        endCard: current && prints.endCard(id, run.round.view.report, score(value)),
        detail,
        link,
        onSave: () => {
          intent('video')
          events('save_clip', { score: value })
        },
        onShare: () => {
          intent('video_share')
          events('share', { score: value, method: 'video' })
        },
      })
      $('#clipOpen').hidden = false
    }
    const text = feature
      ? resultText()
      : [
          badge.stars + (badge.title ? ' ' + badge.title : ''),
          '「' +
            title +
            '」で' +
            score(value) +
            '！' +
            (daily ? '（' + day + '）' : ''),
          detail,
          high == null
            ? ''
            : bestLabel +
              (improved && best != null && saved ? '更新！ ' : ' ') +
              score(high),
          (duel ? comparison(value, duel.goal, score) + ' ' : '') +
            '同じ条件で挑戦してみて！',
        ]
          .filter(Boolean)
          .join('\n') + '\n'
    const copy = $('#copy'),
      picture = $('#picture')
    copy.textContent = current ? '結果リンクをコピー' : '挑戦リンクをコピー'
    picture.textContent = current ? '画像を保存' : '結果画像を保存'
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(link.href)
        copy.textContent = 'コピーしました'
      } catch {
        const input = $('#manual')
        input.value = link.href
        input.hidden = false
        input.select()
        copy.textContent = 'リンクを選択中'
      }
      intent('link')
      events('challenge_link', { score: value })
    }
    picture.onclick = async () => {
      try {
        if (savePrint) await savePrint()
        else
          await downloadCard({
            id,
            title,
            score: score(value),
            detail,
            day: record.day,
            link,
            badge,
            message: run.end,
            rows,
            play: feature ? movies.still(record, focus, scene) : null,
            cover: $('#intro img'),
          })
        intent('image')
        events('save_result', { score: value })
      } catch {
        picture.textContent = '画像保存を再試行'
      }
    }
    const url = new URL(link)
    url.searchParams.set('utm_source', 'x')
    url.searchParams.set('utm_medium', 'social')
    url.searchParams.set('utm_campaign', 'score_' + id)
    share.href =
      'https://x.com/intent/tweet?' +
      new URLSearchParams({
        text,
        url: url.href,
        hashtags:
          'スキマプレイ,' + title.replace(/[^\p{L}\p{N}]/gu, '') + ',ブラウザゲーム',
      })
  }
  $('#personal').textContent = score(high)
  $('#result .retry').focus({ preventScroll: true })
  if (ok)
    events('game_end', {
      score: value,
      seconds: Math.floor(run.g.t),
      new_best: !!saved && improved,
    })
}
function observeInput() {
  if (
    firstActionWait != null &&
    run.hasInput &&
    (!arcade || run.round.view.phase !== 'ready') &&
    (id !== 'guard' || run.round.view.phase !== 'ready') &&
    (id !== 'brake' || run.round.view.ticks >= 15)
  ) {
    // No coordinates, raw key events or input histories are sent to analytics.
    const delay = firstActionWait / 1000
    events('game_first_action', {
      wait_band: delay < 2 ? 'under_2s' : delay < 5 ? '2_to_5s' : 'over_5s',
    })
    firstActionWait = null
  }
}
function advance(now) {
  const delta = Math.max(0, now - last)
  last = now
  if (delta > 1000 && arcade && waitingForPlayer(id, run)) return
  if (delta > 1000) {
    pause()
    return
  }
  if (firstActionWait != null) {
    firstActionWait += delta
    observeInput()
  }
  if (waitingForPlayer(id, run)) {
    remainder = 0
    return
  }
  remainder += delta * hz
  // A fractional display timestamp can otherwise put an exact multiple
  // of 1/120 s one simulation tick behind at the next pointer event.
  while (remainder + (arcade ? 1e-6 : 0) >= 1000 && !run.end) {
    run.step()
    remainder = Math.max(0, remainder - 1000)
    if (waitingForPlayer(id, run)) {
      remainder = 0
      break
    }
  }
  if (run.end) finish()
}
// Visual feedback never consumes the run's random stream.
const pops = []
function drawPops(t) {
  while (pops.length && t - pops[0].t > 0.58) pops.shift()
  for (const p of pops) {
    const f = (t - p.t) / 0.58
    const w = 22 + 16 * p.text.length,
      x = Math.max(w / 2 + 3, Math.min(357 - w / 2, p.x)),
      y = Math.max(19, p.y - (reduced ? 0 : 34 * f))
    c.save()
    c.globalAlpha = Math.min(1, (1 - f) * 4)
    if (!reduced)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          d = 18 + f * 36
        dot(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          4 * (1 - f),
          i % 2 ? gold : '#fff',
          1,
        )
      }
    box(x - w / 2, y - 14, w, 28, p.bad ? '#b03227' : ink, 5, 0)
    label(p.text, x, y, 15, p.bad ? '#fff' : '#ffd48e')
    c.restore()
  }
}
function frame() {
  if (state !== 'playing') return
  advance(performance.now())
  const { g, round } = run
  if (state === 'playing') {
    c.save()
    g.uiTime = performance.now() / 1000
    g.reduced = reduced
    g.prompt = waitingForPlayer(id, run)
    if (feature) {
      scene.render(g, round)
      if (arcade) updateHint(round.view)
    } else if (festival) renderFestival(g, round, hover)
    else {
      background()
      round.draw()
      firstAction(id, c, g)
      drawPops(g.t)
      keys.draw(c, run)
    }
    c.restore()
    raf = requestAnimationFrame(frame)
  }
  const amount = score(g.score)
  if ($('#score').textContent !== amount) {
    $('#score').textContent = amount
    if (arcade && duel && state === 'playing') {
      const diff = duel.goal - g.score
      $('#duel').textContent =
        '目標 ' +
        score(duel.goal) +
        '　' +
        (diff > 0
          ? 'あと ' + score(diff)
          : diff === 0
            ? '追いついた！'
            : '記録を抜いた！')
    }
    const ahead = bestOnEntry != null && g.score > bestOnEntry
    $('#score').classList.toggle('ahead', ahead)
    progressLabel.textContent = ahead ? 'ベスト超え！' : '今回の記録'
  }
  if (!feature)
    $('#time').textContent =
      festival && g.t >= 835
        ? Math.max(0, Math.ceil(895 - g.t)) + '秒'
        : round.limit
          ? Math.max(0, Math.ceil(round.limit - g.t)) + '秒'
          : daily
            ? '日替'
            : ''
}
function centerGame() {
  const bounds = machine.getBoundingClientRect()
  if (bounds.top < 0 || bounds.bottom > innerHeight)
    machine.scrollIntoView({ block: 'center', behavior: 'instant' })
}
// Ignore height-only changes from a mobile browser's collapsing address bar.
let lastWidth = window.innerWidth
window.addEventListener('resize', () => {
  if (lastWidth === window.innerWidth) return
  lastWidth = window.innerWidth
  requestAnimationFrame(() => {
    if (state === 'playing') centerGame()
    if (state === 'paused' || state === 'result') {
      const action = $(state === 'paused' ? '#resume' : '#result .retry')
      const rect = action.getBoundingClientRect()
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        action.scrollIntoView({ block: 'center', behavior: 'instant' })
      }
    }
  })
})
function resume() {
  cancelAnimationFrame(raf)
  panel('playing')
  pointer = null
  centerGame()
  canvas.focus({ preventScroll: true })
  last = performance.now()
  frame()
}
function start(newSet = false) {
  if (duel && daily && daySeed(today(), id) !== duel.seed) return location.reload()
  target()
  const previous = state
  day = today()
  if (festival) {
    set(saveKey, null)
    armSound()
    renderFestival = makeView(c)
    hover = null
  }
  const retry =
    !newSet && feature && run && (!daily || daySeed(day, id) === run.record().seed)
  const previousStops = id === 'brake' && run?.round.view.stops.map((r) => r.position)
  const seed =
    duel?.seed ??
    (retry ? run.record().seed : null) ??
    (daily ? daySeed(day, id) : crypto.getRandomValues(new Uint32Array(1))[0])
  const priorHeight = id === 'duck' && newSet && run?.round.view.home[1]
  run = createRun(id, seed, beep, festival || feature || id === 'sushi')
  // Two distinct courses can start on the very same ring. Flip the most
  // significant seed bit to shift its height by half the first draw's range.
  if (
    priorHeight &&
    !duel &&
    !daily &&
    Math.abs(run.round.view.home[1] - priorHeight) < 15
  ) {
    run = createRun(id, (seed ^ 0x80000000) >>> 0, beep, true)
  }
  keys?.clear()
  if (feature) {
    if (previousStops && retry) run.round.view.previous = previousStops
    if (!arcade || previous !== 'intro' || duel) effects.arm()
    run.g.effect = effects.effect
  }
  pops.length = 0
  run.g.pop = (text, x, y, bad = false) => {
    pops.push({ text, x, y, bad, t: run.g.t })
    if (pops.length > 4) pops.shift()
  }
  remainder = 0
  personal()
  if (arcade) {
    run.g.target = duel?.goal ?? bestOnEntry
  } else beep()
  events(
    previous === 'result'
      ? 'game_retry'
      : previous === 'paused' || previous === 'playing'
        ? 'game_restart'
        : 'game_start',
  )
  if (previous === 'intro' && duel) events('challenge_start')
  firstActionWait = get('stats') === 'yes' ? 0 : null
  resume()
}
function pause() {
  if (state !== 'playing') return
  cancelAnimationFrame(raf)
  panel('paused')
  centerGame()
  $('#resume').focus({ preventScroll: true })
  if (festival) $('#bank').disabled = !run.round.view.turn || !!run.round.view.stop
  keys?.clear(run)
  if (pointer != null) run.input(festival || feature ? 3 : 2)
  save()
  pointer = null
}
$('#pause').onclick = pause
$('#resume').onclick = resume
$('#start').onclick = () => start()
$('#start span').textContent =
  current && duel ? '同じお題で挑戦' : festival ? 'はじめる' : 'スタート'
$('#start').disabled = false
for (const b of document.querySelectorAll('.retry')) b.onclick = () => start()
if (arcade) {
  $('#restart').onclick = () => start()
  window.addEventListener('keydown', (e) => {
    if (
      !e.isTrusted ||
      e.code !== 'KeyR' ||
      e.repeat ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.isComposing ||
      state === 'intro' ||
      pointer != null ||
      e.target.closest('input,textarea,[contenteditable]') ||
      document.querySelector('dialog[open]')
    )
      return
    e.preventDefault()
    start()
  })
}
function suspend() {
  // Between turns the board is frozen. Switching windows shouldn't put
  // an overlay over a board a player has yet to touch.
  if (arcade && state === 'playing' && run.round.view.phase === 'ready') {
    if (pointer != null) run.input(3)
    run.g.cursor = null
    pointer = null
    last = performance.now()
    return
  }
  pause()
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend()
  else if (arcade && state === 'playing') last = performance.now()
})
function position(e, bounds = canvas.getBoundingClientRect()) {
  const coord = (v, size) => Math.max(0, Math.min(size, Math.round(v * size)))
  return [
    coord((e.clientX - bounds.left) / bounds.width, 360),
    coord((e.clientY - bounds.top) / bounds.height, canvas.height / 2),
  ]
}
function send(e, type) {
  if (!e.isTrusted || state !== 'playing') return false
  advance(performance.now())
  if (state !== 'playing') return false
  const bounds = canvas.getBoundingClientRect()
  const outside =
    arcade &&
    type === 5 &&
    (e.clientX < bounds.left - 6 ||
      e.clientX > bounds.right + 6 ||
      e.clientY < bounds.top - 6 ||
      e.clientY > bounds.bottom + 6)
  if (outside) run.g.cursor = null
  const accepted = outside
    ? run.input(3)
    : type >= 2 && type !== 5
      ? run.input(type)
      : run.input(type, ...position(e, bounds))
  if (run.end) finish()
  return accepted
}
canvas.onpointerdown = (e) => {
  if (pointer != null || e.button !== 0 || !e.isTrusted || state !== 'playing') return
  keys?.clear(run)
  if (arcade) {
    effects.arm()
    run.g.cursor = e.pointerType === 'touch' ? null : position(e)
    canvas.focus({ preventScroll: true })
  }
  if (id === 'nigaoe') run.round.view.keyboard = false
  if (!send(e, 0) || state !== 'playing') return
  hover = null
  pointer = e.pointerId
  canvas.setPointerCapture(pointer)
}
function preview(e) {
  if (
    state !== 'playing' ||
    (feature && !arcade) ||
    festival ||
    !['mouse', 'pen'].includes(e.pointerType)
  )
    return
  if (arcade) {
    if (pointer == null || pointer === e.pointerId) run.g.cursor = position(e)
    return
  }
  const bounds = canvas.getBoundingClientRect()
  run.g.cursor = [
    ((e.clientX - bounds.left) * 360) / bounds.width,
    ((e.clientY - bounds.top) * 420) / bounds.height,
  ]
}
canvas.onpointerleave = () => {
  if (run) run.g.cursor = null
}
canvas.onpointermove = (e) => {
  preview(e)
  if (festival && pointer == null && e.pointerType === 'mouse') {
    const r = canvas.getBoundingClientRect()
    hover =
      (e.clientY - r.top) / r.height < 0.85
        ? ((e.clientX - r.left) * 360) / r.width
        : null
  }
  if (pointer === e.pointerId) send(e, 1)
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    (e) => {
      if (e.isTrusted && pointer === e.pointerId) {
        if (festival && e.type === 'pointerup') send(e, 1)
        send(
          e,
          e.type === 'pointerup'
            ? run.round.releaseAt || id === 'guard' || id === 'coffee'
              ? 5
              : 2
            : festival || feature
              ? 3
              : 2,
        )
        if (festival) save()
        pointer = null
      }
    }
canvas.oncontextmenu = (e) => e.preventDefault()
window.addEventListener('blur', suspend)

// The new boards are playable on load. The friend link still opens on
// the received picture so the target and the challenge are visible.
if (
  current &&
  !duel &&
  (arcade || (!daily && params.get('play') === '1' && !document.hidden))
) {
  if (params.has('play')) {
    const url = new URL(location.href)
    url.searchParams.delete('play')
    history.replaceState(null, '', url)
  }
  start()
}

if (festival) {
  window.addEventListener('pagehide', save)
  canvas.onpointerleave = () => {
    hover = null
  }
  window.addEventListener('keydown', (e) => {
    if (
      !e.isTrusted ||
      state !== 'playing' ||
      document.querySelector('dialog[open]') ||
      pointer != null ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey
    )
      return
    if (e.code === 'Escape') {
      pause()
      return
    }
    if (
      !['ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyS', 'KeyF'].includes(e.code)
    )
      return
    e.preventDefault()
    if (e.code.startsWith('Arrow')) {
      hover = Math.max(
        28,
        Math.min(
          332,
          (hover ?? run.round.shot().x) + (e.code === 'ArrowLeft' ? -8 : 8),
        ),
      )
      return
    }
    if (e.repeat) return
    const x = Math.round(hover ?? run.round.shot().x)
    const pick = run.round.balls
      .filter((b) => Math.abs(x - b.x) < b.r + 5)
      .sort((a, b) => a.y - b.y)[0]
    const point =
      e.code === 'KeyS'
        ? [80, 490]
        : e.code === 'KeyF'
          ? [258, 490]
          : run.round.view.fire && pick
            ? [Math.round(pick.x), Math.round(pick.y)]
            : [x, 230]
    if (run.input(0, ...point)) {
      run.input(2)
      save()
    }
  })
}
