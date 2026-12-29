// A tap is an impulse. Counter-timing the return of the spring lets the
// player hold even a deep bow. Too much momentum tips the whole body over.
const cases = [
  [
    '会議室を昼寝用に予約',
    '冷房の設定を一人で変更',
    '自分だけ大盛りにした',
    '朝礼で二度寝',
    '敬語のつもりが全部タメ口',
  ],
  [
    '全社員に寝言を一斉送信',
    '社歌を勝手にラップに変更',
    '経費で巨大な流しそうめん',
    '社内報が全部自撮り',
    '部下のプリンを完食',
  ],
  [
    '会社のハンコを芋で自作',
    '本社をうっかり出品',
    '社名を愛犬の名前に変更',
    'ボーナスをどんぐりで支給',
    '全社員の椅子がバランスボール',
  ],
]
export const duration = 360
export function verdict(event, angle, flips) {
  const error = Math.abs(angle - event.target)
  const score = flips ? 0 : Math.max(0, 100 - Math.max(0, error - 2) * 3)
  const caption =
    flips >= 2
      ? flips + '回転の謝罪'
      : flips
        ? '謝罪で一回転'
        : angle < 8
          ? '反省の色なし'
          : angle > 101
            ? '床に謝罪'
            : score === 100
              ? '誠意満点'
              : score >= 76
                ? '誠意あり'
                : angle > event.target
                  ? '謝りすぎ'
                  : '軽すぎる'
  return { event, angle, flips, score, caption }
}
function report(shots) {
  if (shots.length !== 3) return
  const score = shots.reduce((sum, shot) => sum + shot.score, 0)
  const flips = shots.reduce((sum, shot) => sum + shot.flips, 0)
  const worst = shots.reduce((a, b) =>
    a.flips > b.flips || (a.flips === b.flips && a.score <= b.score) ? a : b,
  )
  const message = flips
    ? '社長、謝罪で計' + flips + '回転'
    : score === 300
      ? '謝罪会見のお手本に'
      : score >= 240
        ? '見事な謝罪で一件落着'
        : worst.angle > worst.event.target
          ? '深すぎるおじぎが話題に'
          : score === 0
            ? '会見のやり直しが決定'
            : '社長、誠意が足りません'
  return {
    score,
    shots,
    flips,
    worst,
    message,
    detail:
      shots.map((s) => (s.flips ? s.flips + '回転' : s.angle + '°')).join(' → ') +
      '　' +
      worst.caption,
    rows: shots.map((s) => [
      '目標 ' + s.event.target + '°',
      s.flips ? s.flips + '回転' : s.angle + '°',
    ]),
    focus: worst.time,
    intro: '3秒後に' + worst.event.target + '°で謝罪せよ！',
    caption: worst.event.reason + '　' + worst.caption,
    print: shots.flatMap((s) => [s.angle & 255, 2 * s.flips + (s.angle >> 8)]),
  }
}
export function ojigi(g) {
  const events = cases.map((choices, i) => ({
    reason: choices[g.int(choices.length)],
    target: [30, 60, 90][i] + (i === 1 ? (g.int(3) - 1) * 5 : 0),
  }))
  const s = { events, shots: [] }
  function reset() {
    s.event = events[s.shots.length]
    s.phase = 'ready'
    s.angle = s.v = s.ticks = s.flips = s.spin = s.kick = 0
    s.hair = -1
  }
  reset()
  function snap() {
    const shot = verdict(s.event, Math.round(s.angle), s.flips)
    s.shots.push({ ...shot, time: g.t })
    s.phase = 'photo'
    s.ticks = 0
    g.score += shot.score
    s.report = report(s.shots)
    g.effect?.('flash')
  }
  return {
    view: s,
    waiting: () => s.phase === 'ready',
    tap() {
      if (s.phase === 'photo') return
      s.phase = 'live'
      if (s.spin) return
      s.v += 224
      s.kick = 9
      g.effect?.('tap')
    },
    cancel() {},
    tick() {
      if (s.phase === 'ready') return
      s.ticks++
      if (s.phase === 'photo') {
        if (s.ticks >= 133) {
          if (s.report) g.finish(s.report.message)
          else reset()
        }
        return
      }
      s.kick = Math.max(0, s.kick - 1)
      if (s.hair >= 0) s.hair++
      if (s.spin) {
        s.spin--
        s.angle = 112 + (1 - s.spin / 69) * 248
        if (!s.spin) s.angle = 0
      } else {
        s.v -= (s.angle * 13 + s.v * 5) / 120
        s.angle = Math.max(0, s.angle + s.v / 120)
        if (!s.angle) s.v = 0
        if (s.angle >= 112) {
          s.flips++
          s.spin = 69
          s.v = 0
          if (s.hair < 0) s.hair = 0
          g.effect?.('whoosh')
        }
      }
      if (s.ticks === 120 || s.ticks === 240) g.effect?.('tick')
      if (s.ticks >= duration) snap()
    },
    highlight: () => s.report?.detail ?? s.shots.length + '件の会見',
    fromPrint(bytes) {
      if (bytes.length !== 6) return
      const shots = []
      for (let i = 0; i < 3; i++) {
        const code = bytes[i * 2 + 1]
        const angle = bytes[i * 2] + 256 * (code & 1),
          flips = code >> 1
        if (angle >= 360 || flips > 5 || (angle > 112 && !flips)) return
        shots.push(verdict(events[i], angle, flips))
      }
      return report(shots)
    },
  }
}
