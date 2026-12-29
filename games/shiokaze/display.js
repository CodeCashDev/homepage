import { pen } from './art.js'
import { portrait } from './pitchers.js'
import {
  plate,
  aimAt,
  allStars,
  rivals,
  pitchFor,
  cleared,
  stats,
  price,
  statLimit,
  attributes,
} from './league.js'
import { report, advice, swing } from './batting.js'
import { wallet } from './career.js'
import { active } from './match.js'
export const el = (id) => document.getElementById(id)
export const icon = (name) => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>'
export const title = (id) => (id === allStars ? 'オールスター' : rivals[id].name)
export const stageName = (id) => (id === allStars ? 'EX' : '第' + (id + 1) + '投手')
export function face(canvas, id, mood) {
  const c = canvas.getContext('2d')
  c.clearRect(0, 0, canvas.width, canvas.height)
  const long = id === 2 || id === 7
  portrait(pen(c), id, 75, long ? 98 : 78, long ? 0.91 : 1.29, mood)
}
const put = (id, str) => (el(id).textContent = str)
const html = (id, str) => (el(id).innerHTML = str)
const pitchLabel = (n) => '第' + n + '球'
const control = () => (matchMedia('(pointer:coarse)').matches ? '離す' : 'クリック')
export function metrics(p, key) {
  const a = attributes(p.levels)
  if (key === 'power') {
    const stub = { id: 0, fence: 82, x: plate.x, y: plate.y, ability: a, assist: 0 }
    return '芯で ' + swing(stub, plate, 0).distance + 'm'
  }
  if (key === 'meet') return '芯の広さ ' + Math.round((a.radius / 57) * 100) + '%'
  return '体感球速 ' + Math.round(100 / a.vision) + '%'
}

function renderSkills(p, playing) {
  const credit = wallet(p)
  put('balance', credit)
  let any = false,
    max = true
  for (const { key, title, hint } of stats) {
    const lv = p.levels[key],
      full = lv >= statLimit
    const cost = price(lv)
    const btn = el(key)
    const can = !full && credit >= cost
    if (can) any = true
    if (!full) max = false
    btn.disabled = !can || playing
    const benefit = metrics(p, key)
    const next = full ? '' : metrics({ ...p, levels: { ...p.levels, [key]: lv + 1 } }, key)
    btn.title = hint + (next ? '　' + benefit + ' → ' + next : '')
    const note = full ? '最大' : cost + ' pt'
    btn.setAttribute(
      'aria-label',
      title +
        ' レベル' +
        lv +
        '。' +
        benefit +
        '。' +
        hint +
        '。' +
        (full ? '最大' : cost + 'ポイントで強化'),
    )
    btn.querySelector('b').textContent = 'Lv.' + lv
    const [caption, current] = benefit.split(' ')
    const delta = can && !playing ? '→' + next.split(' ').at(-1) : ''
    btn.querySelector('small').innerHTML = '<span>' + caption + '</span> ' + current + delta
    btn.querySelector('i').style.width = (lv / statLimit) * 100 + '%'
    btn.querySelector('.cost').innerHTML = can && !playing ? note + icon('upgrade') : note
  }
  put(
    'buyHint',
    max ? '全能力 MAX' : playing ? '試合後に強化' : any ? '押して強化！' : '負けても貯まる',
  )
}

function intro(s, q) {
  const r = s.profile.round
  const rival = rivals[q.id]
  const end = r.stage === allStars
  const left = rival.count - r.index
  const goal = rival.goal - r.homers
  let mission = end
    ? '<b>3アウト</b>まで打ち続けろ！'
    : goal > 0
      ? '<b>' + left + '球</b>でホームラン<b>' + goal + '本</b>！'
      : 'クリア確定！ 残り<b>' + left + '球</b>'
  if (s.wait) mission = '見送りが続いたので休憩中'
  html('mission', mission)
  el('play').querySelector('span').textContent = r.index
    ? pitchLabel(r.index + 1) + 'から再開'
    : 'プレイボール'
}
function scoreboard(s, pitch) {
  const r = ['swing', 'impact', 'travel'].includes(s.phase) ? s.previous : s.profile.round
  const id = pitch.id
  const rival = rivals[id]
  const extra = r.stage === allStars
  const goal = extra ? ' 本' : r.homers >= rival.goal ? '本 ✓' : ' / ' + rival.goal
  const more = extra ? r.outs : rival.count - r.index
  put('stage', stageName(r.stage) + '　' + pitch.fence + 'm')
  put('name', rival.name)
  face(
    el('rivalIcon'),
    id,
    s.phase === 'reaction' ? (s.last.result === 'hr' ? 'shock' : 'laugh') : 'normal',
  )
  put('homers', r.homers)
  put('goal', goal)
  put('leftCaption', extra ? 'アウト' : '残り')
  put('left', more)
  put('unit', extra ? '/ 3' : '球')
  html(
    'history',
    Array.from(
      { length: extra ? 3 : rival.count },
      (_, i) =>
        '<i class="' + (extra ? (i < r.outs ? 'miss' : '') : r.history[i] || '') + '"></i>',
    ).join(''),
  )
}
function details(s) {
  const r = s.profile.round
  const { stage } = r
  const won = cleared(r)
  const extra = stage === allStars
  const match = extra ? '総当たり' : stageName(stage) + '　対 ' + title(stage)
  el('results').classList.toggle('win', won || extra)
  put('versus', match)
  const head = extra
    ? '記録 ' + r.homers + '本！'
    : won
      ? stage === allStars - 1
        ? '全投手クリア！'
        : r.homers === r.index
          ? '完全勝利！'
          : 'クリア！'
      : 'あと' + (rivals[stage].goal - r.homers) + '本！'
  put('headline', head)
  const numbers = [
    [extra ? '本塁打' : '本塁打・目標' + rivals[stage].goal + '本', r.homers, ' 本'],
    ['最長飛距離', r.longest, ' m'],
    ['獲得ポイント', '+' + r.earned, ' pt'],
  ]
  html(
    'figures',
    numbers
      .map(
        ([what, n, unit]) =>
          '<div><small>' + what + '</small><b>' + n + '</b><span>' + unit + '</span></div>',
      )
      .join(''),
  )
  el('bonus').hidden = !r.bonus
  put('bonus', '初勝利ボーナス ' + r.bonus + ' pt 込み')
  const guidance = won
    ? stage === allStars - 1
      ? 'オールスター解禁！ 3アウトまで勝負だ。'
      : rivals[stage + 1].tips
    : report(r)
  put('coach', guidance)
  html(
    'next',
    won
      ? icon('play') +
          (stage === allStars - 1 ? 'オールスターへ' : title(stage + 1) + 'に挑む')
      : icon('retry') + 'もう一度',
  )
  el('retry').hidden = !won
  el('clip').hidden = !s.log.length
  put('announce', head + ' ' + r.homers + '本、' + r.earned + 'ポイント獲得。' + report(r))
}
function instruction(s, pitch) {
  const stage = s.profile.round.stage
  if (s.phase !== 'pitch' && s.phase !== 'windup') return ''
  if (stage === 0) {
    return '<em>水色の芯</em>を<b>黄色い輪</b>に合わせ、球が重なったら' + control()
  }
  if (s.phase === 'windup' && s.profile.round.index === 0) {
    return stage === allStars
      ? '3アウトで終了。連発するほどフェンスが遠くなる！'
      : rivals[pitch.id].tips
  }
  if (stage <= 2) return '<b>アシスト中</b>　輪が縮んで、球が重なる瞬間に' + control()
  return ''
}

export function display() {
  html(
    'skills',
    stats
      .map(
        ({ key, title }) =>
          '<button class="skill" data-stat="' +
          key +
          '" id="' +
          key +
          '"><span>' +
          icon(key) +
          title +
          '<b></b></span><span class="bar"><i></i></span><small></small><span class="cost"></span></button>',
      )
      .join(''),
  )
  return (s) => {
    const p = s.profile
    const playing = active(s)
    const pitch = s.pitch ?? pitchFor(p.round, p.levels)
    el('game').classList.toggle('playing', playing)
    const ready = s.phase === 'ready'
    const done = s.phase === 'result'
    el('intro').hidden = !ready
    el('results').hidden = !done
    el('board').hidden = done
    el('menu').setAttribute('aria-label', playing ? '一時停止' : 'メニュー')
    html('menu', icon(playing ? 'pause' : 'menu'))
    el('sound').setAttribute('aria-pressed', p.sound)
    html('sound', icon(p.sound ? 'sound' : 'muted'))
    if (!playing) showRoad(p)
    if (ready) intro(s, pitch)
    if (done) details(s)
    if (!done) scoreboard(s, pitch)
    if (s.phase === 'reaction')
      put('announce', advice(s.last) + '　' + s.last.distance + 'm、' + s.gain + 'ポイント')
    const hint = instruction(s, pitch)
    html('hint', hint)
    el('hint').hidden = !hint
    renderSkills(p, playing)
  }
}

// Portrait screens have room below the field for a second touch surface.
// It maps the same plate without covering the approaching ball with a thumb.
export function showRoad(profile) {
  const done = profile.records.slice(0, allStars).filter((r) => r.clears).length
  put('wins', done + ' / ' + allStars + ' 人クリア')
  const rows = rivals.map((r, id) => {
    const cell = document.createElement('span')
    const won = profile.records[id].clears > 0
    cell.classList.toggle('cleared', won)
    cell.classList.toggle('selected', profile.round.stage === id)
    const head = document.createElement('canvas')
    head.width = 150
    head.height = 140
    face(head, id, won ? 'shock' : 'normal')
    cell.append(head, won ? '★' : r.name)
    return cell
  })
  el('rivals').replaceChildren(...rows)
}
function position(el, point) {
  el.style.left = (0.5 + (point.x - plate.x) / plate.w) * 100 + '%'
  el.style.top = (0.5 + (point.y - plate.y) / plate.h) * 100 + '%'
}
export function aimPad(s) {
  const local = el('cursor')
  const mark = el('landing')
  const q = s.pitch
  if (!q) return
  position(local, aimAt(q, s.aim))
  const remaining = q.duration - s.elapsed
  const hidden = s.phase !== 'pitch' || remaining > q.preview
  mark.hidden = hidden
  if (hidden) return
  position(mark, q)
  mark.classList.toggle('now', Math.abs(remaining) <= q.ability.time)
}
