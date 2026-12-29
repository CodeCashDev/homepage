import { el, icon, title, stageName, face } from './display.js'
import { rivals, stats, allStars, pitcher, baseStats, finished } from './league.js'
import { wallet, spent, decode, unlocked } from './career.js'
import { active } from './match.js'
import { download } from './save.js'
const action = (what, text, cls = '') =>
  '<button data-action="' + what + '" class="' + cls + '">' + text + '</button>'

function guide(s) {
  const id = pitcher(s.profile.round)
  const rival = rivals[id]
  return (
    '<p><b>① 水色の十字がバットの芯。</b><br>マウスを動かして、黄色い輪の中心に合わせます。最初の3人は少し自動で引き寄せます。</p>' +
    '<p><b>② 球が手元に来たらクリック！</b><br>輪が縮み、球と重なる瞬間に振ります。長押しは不要です。少しだけ球の下を狙うと高く上がります。打った後はクリックで早送りできます。</p>' +
    '<p><b>③ 負けても打者は育つ。</b><br>空振りでもポイントが貯まります。試合後、下の能力ボタンを押すと強化できます。メニューから振り直しもできます。</p>' +
    '<div>' +
    stats.map(({ title, hint }) => '<b>' + title + '</b>　' + hint).join('<br>') +
    '</div>' +
    '<p><b>対 ' +
    rival.name +
    '</b>　' +
    rival.tips +
    '</p>' +
    '<small>矢印キーで狙い、スペースで振る。Esc で一時停止。スマホでは狙う位置をタップ、または指で位置を調整して離します。<br>8人全員を倒すと、投手が毎球替わるオールスターに挑戦できます。</small>' +
    action('resume', active(s) ? '打席に戻る' : '閉じる', 'gold')
  )
}
function main(s, mode) {
  const p = s.profile
  const pause = active(s)
  return (
    action('resume', pause ? '試合に戻る' : '打席に戻る', 'gold') +
    '<div class="row">' +
    action('help', '遊び方') +
    action('rivals', '投手一覧') +
    '</div>' +
    (p.round.index && !finished(p.round) ? action('restart', 'この投手と最初から') : '') +
    '<p>通算 <b>' +
    p.homers +
    ' 本</b>　最長 <b>' +
    p.longest +
    ' m</b>　' +
    p.balls +
    ' 打席</p>' +
    (spent(p.levels) ? action('respec', 'ポイントを振り直す') : '') +
    '<hr><small>' +
    (mode === 'local'
      ? '進行と育成はこのブラウザに自動で保存します。'
      : 'このブラウザには保存できません。') +
    '別のブラウザで遊ぶ場合や保存データを移すときは、ファイルに書き出してから読み込んでください。</small>' +
    '<div class="row">' +
    action('export', 'データを書き出す') +
    action('import', '読み込む') +
    '</div>'
  )
}
function list(p) {
  const top = unlocked(p)
  const cards = [...rivals, null].map((r, id) => {
    const extra = id === allStars
    const record = p.records[id]
    const locked = top < id
    const status = record.clears && !extra ? '★ ' : stageName(id) + '　'
    const condition = extra
      ? '3アウトまでの本数勝負'
      : r.count + '球中' + r.goal + '本　' + r.fence + 'm'
    const score = locked
      ? '未解放'
      : record.played
        ? '最高 ' + record.homers + '本 ・ ' + record.longest + 'm'
        : p.round.stage === id
          ? '挑戦中'
          : '挑戦する'
    const current = p.round.stage === id ? ' current' : ''
    return (
      '<button data-stage="' +
      id +
      '" class="foe' +
      current +
      '" ' +
      (locked ? 'disabled' : '') +
      '>' +
      (!extra ? '<canvas width="150" height="140"></canvas>' : '') +
      '<span><b>' +
      status +
      '</b>' +
      title(id) +
      '<small>' +
      condition +
      '<br>' +
      score +
      '</small></span></button>'
    )
  })
  return (
    '<small>目標を達成して最後まで打つと、次の投手が登場します。勝った相手にも何度でも挑戦できます。</small><div class="grid">' +
    cards.join('') +
    '</div>'
  )
}
export function dialogs(handlers) {
  const { getMatch, getState, resume, freeze, start, restore, save, toast } = handlers
  const dialog = el('popup'),
    content = el('content')
  let pending = null,
    choice = null
  function show(head, body) {
    el('dialogTitle').textContent = head
    content.innerHTML = body
    if (!dialog.open) {
      freeze()
      dialog.showModal()
    }
    dialog.scrollTop = 0
    el('close').focus({ preventScroll: true })
  }
  function open(page) {
    const s = getMatch()
    const p = s.profile
    if (page === 'help') show('遊び方', guide(s))
    if (page === 'menu') show(active(s) ? 'タイム！' : 'メニュー', main(s, getState().mode))
    if (page === 'rivals') {
      show('投手一覧', list(p))
      for (const canvas of content.querySelectorAll('canvas')) {
        const id = Number(canvas.parentElement.dataset.stage)
        face(canvas, id, p.records[id].clears ? 'shock' : 'normal')
      }
    }
  }
  function select(id) {
    const p = getMatch().profile
    if (!Number.isInteger(id) || id < 0 || id > unlocked(p)) return
    choice = id
    const r = rivals[id]
    const incomplete = p.round.index && !finished(p.round)
    const text = r
      ? '<b>' +
        r.title +
        '</b>　' +
        r.count +
        '球で' +
        r.goal +
        '本。フェンスは' +
        r.fence +
        'm。<br>' +
        r.tips
      : '1球ごとに相手が交代。ホームランを打つほどフェンスが遠くなる。3アウトまでに何本打てる？'
    show(
      '対 ' + title(id),
      '<p>' +
        text +
        '</p>' +
        (incomplete
          ? '<small>今の試合は終了します。獲得したポイントと能力は残ります。</small>'
          : '') +
        action('begin', '最初から挑む', 'gold') +
        action('rivals', '一覧に戻る'),
    )
  }
  function close(reset = true) {
    if (!dialog.open) return
    dialog.close()
    pending = null
    choice = null
    if (reset) resume()
  }
  el('file').addEventListener('change', async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    try {
      pending = file.size <= 32768 ? decode(await file.text()) : null
    } catch {
      pending = null
    }
    if (!dialog.open) return
    if (!pending)
      return show(
        '読み込めませんでした',
        '<p>潮風ホームランで書き出したデータを選んでください。</p>' +
          action('menu', '戻る'),
      )
    const p = pending
    show(
      'セーブを読み込む',
      '<p>通算 ' +
        p.homers +
        '本、最長 ' +
        p.longest +
        'm、所持 ' +
        wallet(p) +
        ' pt</p><p>今のデータをこの記録で上書きします。よろしいですか？</p>' +
        action('restore', '上書きして読み込む', 'danger') +
        action('menu', 'キャンセル'),
    )
  })
  content.addEventListener('click', (e) => {
    const button = e.target.closest('button')
    if (!button || button.disabled) return
    if (button.dataset.stage !== undefined) return select(Number(button.dataset.stage))
    const s = getMatch()
    const p = s.profile
    switch (button.dataset.action) {
      case 'resume':
        return close()
      case 'restart':
        return select(p.round.stage)
      case 'begin': {
        const id = choice
        close(false)
        return start(id)
      }
      case 'respec':
        return show(
          'ポイントを振り直す',
          '<p>3つの能力が Lv.0 に戻り、これまでに使った <b>' +
            spent(p.levels) +
            ' pt</b> がすべて戻ります。投手のクリア状況と記録は残ります。</p>' +
            action('refund', '振り直す') +
            action('menu', 'キャンセル'),
        )
      case 'refund':
        p.levels = baseStats()
        save()
        close()
        toast('ポイントが戻りました！')
        return
      case 'export':
        return download(
          new Blob([JSON.stringify(p)], { type: 'application/json' }),
          '潮風ホームラン-育成記録.json',
        )
      case 'import':
        return el('file').click()
      case 'restore': {
        if (!pending) return
        const replacement = pending
        close(false)
        restore(replacement)
        return
      }
      default:
        return open(button.dataset.action)
    }
  })
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    close()
  })
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const box = dialog.getBoundingClientRect()
    if (
      e.clientX < box.left ||
      e.clientX > box.right ||
      e.clientY < box.top ||
      e.clientY > box.bottom
    )
      close()
  })
  el('close').onclick = () => close()
  return { open, close }
}
