import { duck } from './shorts/duck.js'
import { daruma } from './shorts/daruma.js'
import { gummy } from './shorts/gummy.js'
import { neko } from './shorts/neko.js'
import { ojigi } from './shorts/ojigi.js'
import { nigaoe } from './shorts/nigaoe.js'
import { brake } from './premiere/brake.js?v=7'
import { haul } from './premiere/haul.js?v=7'
import { guard } from './premiere/guard.js?v=8'
import { yoidama } from './yoidama/model.js?v=7'
import { neon } from './neon.js?v=7'
import {
  c,
  ink,
  red,
  gold,
  mint,
  cream,
  pink,
  palette,
  box,
  dot,
  poly,
  label,
  shine,
  button,
  cat,
  fish,
  truck,
  sprite,
  scene,
  gradient,
} from './paint.js?v=7'
const { min, max, abs, round, floor, sin } = Math
const clamp = (v, a, b) => min(b, max(a, v))
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const grid = (cols, rows, left, top, dx, dy = dx) =>
  list(cols * rows, (i) => [left + (i % cols) * dx, top + floor(i / cols) * dy])
const hit = (cells, x, y, w, h = w) =>
  cells.findIndex(([a, b]) => abs(x - a) <= w / 2 && abs(y - b) <= h / 2)
const title = (s, y = 32) => {
  box(0, y - 34, 360, 61, '#10151acc', 0, 0)
  label(s, 180, y, 18, '#fff9ef')
}
function pudding(g) {
  let collected = 0,
    saves = 0,
    passed = 0,
    buffered = -1
  const jump = () => {
    if (h) extra = false
    v = h ? 355 : 480
    buffered = -1
    g.beep(390)
  }
  let distance = 0,
    h = 0,
    v = 0,
    cones = [470],
    extra = true,
    shield = false,
    cherries = 0,
    fruit = 470,
    height = 103
  return {
    bg: '#98e2ff',
    highlight: () =>
      'コーン突破 ' +
      passed +
      '本　チェリー ' +
      collected +
      '個' +
      (saves ? '　救出 ' + saves + '回' : ''),
    tap() {
      if (!h || extra) jump()
      else if (!g.legacy && v < 0) buffered = g.t + 0.105
    },
    tick(dt) {
      const delta = dt * min(395, 207 + g.t * 5)
      h = max(0, h + v * dt)
      v = h ? v - 1170 * dt : 0
      if (!h) {
        extra = true
        if (g.t <= buffered) jump()
      }
      distance += delta
      if (fruit - distance < 50) {
        fruit = cones.find((x) => x > distance + 160) ?? distance + 350
        height = g.int(2) ? 100 : 150
      }
      if (abs(fruit - distance - 80) < 30 && abs(h - height) < 30) {
        fruit = -1
        collected++
        g.pop?.(cherries === 2 ? 'バリア！' : '+1', 95, 249 - h)
        g.beep(890)
        if (++cherries === 3) {
          shield = true
          cherries = 0
        }
      }
      g.score = floor(distance / 12)
      if (cones.at(-1) - distance < 390) cones.push(cones.at(-1) + 310 + g.int(155))
      if (cones[0] < distance - 25) {
        cones.shift()
        passed++
      }
      if (cones.some((x) => abs(x - distance - 92) < 47 && h < 29)) {
        if (!shield) return g.finish('プリンが飛び出した！')
        shield = false
        saves++
        passed++
        g.pop?.('セーフ！', 100, 260)
        cones.shift()
        g.beep(220)
      }
    },
    draw() {
      box(0, 296, 360, 12, '#bbb0a0', 0, 0)
      box(
        0,
        306,
        360,
        114,
        gradient(0, 306, 0, 420, '#615a5a', '#444253', '#312f42'),
        0,
        0,
      )
      for (let i = 0; i < 8; i++) {
        const x = i * 68 - ((distance * 0.71) % 68)
        box(x, 265, 6, 43, '#554f56', 0, 0)
        box(x, 265, 2, 43, '#e9e2d1', 0, 0)
      }
      box(0, 267, 360, 8, '#a19f9c', 0, 0)
      box(0, 267, 360, 3, '#fff6dc', 0, 0)
      box(0, 311, 360, 3, '#ffebbf', 0, 0)
      for (let i = 0; i < 6; i++)
        box(i * 85 - (distance % 85), 373, 46, 6, '#eee1c5', 1, 0)
      box(0, 403, 360, 5, '#e8a757', 0, 0)
      for (const pos of cones) {
        const x = pos - distance
        dot(x, 346, 19, '#110e189f', 0, 4)
        sprite('cone', x, 328, 33, 42)
      }
      dot(92, 348, 49 - h / 6, '#15121b90', 0, 6)
      if (fruit > 0) {
        const x = fruit - distance,
          y = 305 - height + Math.sin(g.t * 6) * 2
        dot(x, y, 21, '#ffefad8a')
        sprite('cherry', x, y, 25, 34)
      }
      if (shield) dot(92, 305 - h, 64, '#a2f7ec66', 2)
      truck(346 - h, g.t, v)
      box(0, 0, 360, 49, '#10151abc', 0, 0)
      label(
        shield ? 'バリア ON' : 'チェリー ' + cherries + ' / 3',
        80,
        25,
        15,
        shield ? mint : cream,
      )
      label(extra ? '2段ジャンプ可' : '着地待ち', 282, 25, 14, cream)
      if (g.t < 1.12 && !h) button('コーンを跳び越そう', 180, 127, 208, 40)
      if (extra && h > 36 && !passed && v < 0)
        button('もう一度タップで2段ジャンプ', 180, 88, 255, 36, gold, 15)
      if (h > 12 && v > 0 && !g.reduced)
        for (let i = 0; i < 3; i++) {
          const t = (g.t * 4 + i / 3) % 1
          dot(55 - i * 6 - t * 30, 330 - h + 36 * t, 5 + 6 * t, '#ffffff80')
        }
    },
  }
}
function sushi(g) {
  let stack = [{ x: 180, w: 146 }],
    x = g.legacy ? 55 : 77,
    dir = 1,
    drop = null,
    streak = 0,
    rescue = false,
    wind = 0,
    perfect = 0,
    saves = 0
  const offcuts = []
  function piece(x, y, w, index) {
    c.save()
    c.beginPath()
    c.rect(x - w / 2, y - 7, w, 38)
    c.clip()
    sprite(['salmon', 'maguro', 'egg'][index % 3], x, y + 12, max(112, w), 37)
    c.restore()
  }
  return {
    bg: '#ffd4c2',
    highlight: () => 'ど真ん中 ' + perfect + '回　救済 ' + saves + '回',
    tap() {
      if (drop === null) drop = 73
    },
    tick(dt) {
      const prev = stack.at(-1)
      if (drop === null) {
        const edge = prev.w / 2 + 4
        x += dir * dt * min(360, 130 + g.score * 14)
        if (x < edge || x > 360 - edge) {
          x = clamp(x, edge, 360 - edge)
          dir *= -1
        }
      } else {
        drop +=
          (g.legacy ? 1150 : min(1150, (342 - min(7, stack.length) * 36 - 73) / 0.13)) *
          dt
        x = clamp(x + wind * dt, prev.w / 2 + 4, 356 - prev.w / 2)
        if (drop < 342 - min(7, stack.length) * 36) return
        const diff = abs(x - prev.x),
          w = prev.w - diff
        if (w < 10) {
          if (rescue) {
            rescue = false
            saves++
            g.pop?.('救済！', 180, 217)
            drop = null
            x = 180
            streak = 0
            g.beep(250)
            return
          }
          g.finish(x < prev.x ? '左にずれた！' : '右にずれた！')
          return
        }
        if (g.watch && diff >= 6) {
          const side = Math.sign(x - prev.x)
          offcuts.push({
            x: x + (side * w) / 2,
            y: drop,
            side,
            w: diff,
            index: stack.length,
            t: g.t,
          })
          if (offcuts.length > 5) offcuts.shift()
        }
        if (diff < 9) {
          perfect++
          g.pop?.(
            streak === 1 ? '救済ゲット！' : diff < 6 ? 'ぴったり！ 幅＋6' : 'ナイス！',
            prev.x,
            max(90, drop - 16),
          )
          if (++streak === 2) {
            rescue = true
            streak = 0
          }
        } else streak = 0
        stack.push(
          diff < 6
            ? {
                x: prev.x,
                w: min(prev.w + 6, prev.x * 2 - 6, 714 - prev.x * 2),
              }
            : { x: (prev.x + x) / 2, w },
        )
        g.score++
        wind = g.score >= 5 ? (g.int(3) - 1) * 80 : 0
        g.beep(410 + g.score * 20)
        drop = null
        x = stack.at(-1).w / 2 + 4
        dir = 1
      }
    },
    draw() {
      title(rescue ? '救済あり' : streak ? 'あと1回で救済' : 'タップで落とす', 28)
      if (wind) {
        box(262, 12, 83, 31, '#95452b', 5, 0)
        label(wind > 0 ? '風 →' : '← 風', 304, 28, 15, cream)
      }
      box(0, 368, 360, 52, gradient(0, 368, 0, 420, '#9f663d', '#3b2319'), 0, 0)
      box(30, 368, 300, 15, '#965630', 3, 0)
      box(28, 368, 304, 5, '#edbe82', 3, 0)
      for (const p of offcuts) {
        const t = g.t - p.t
        if (t > 0.9) continue
        scene(p.x + p.side * t * 73, p.y + 765 * t * t, 1, () => {
          c.rotate(p.side * t * 4)
          piece(0, 0, p.w, p.index)
        })
      }
      const view = stack.slice(-7)
      view.forEach((p, i) =>
        piece(p.x, 342 - i * 36, p.w, stack.length - view.length + i),
      )
      const top = stack.at(-1)
      if (drop === null) {
        const land = 342 - view.length * 36
        box(top.x - 1, land + 4, 2, 24, '#fcd58f', 1, 0)
        if (land > 115) {
          const left = max(x, top.x) - top.w / 2
          const fitted = max(0, top.w - abs(top.x - x))
          const hit = abs(x - top.x) < 9
          if (!g.score || hit) {
            box(
              top.x - top.w / 2,
              104,
              top.w,
              land - 76,
              hit ? '#56edb336' : '#fff5bd21',
              2,
              0,
            )
            box(top.x - 1, 106, 2, land - 90, hit ? mint : '#ffe9a785', 1, 0)
          }
          if (fitted) box(left, land + 25, fitted, 4, hit ? mint : gold, 2, 0)
        }
      }
      piece(x, drop ?? 73, top.w, stack.length)
      label(g.score + '段　幅 ' + round(top.w), 180, 397, 15, cream)
    },
  }
}
function soda(g) {
  const pours = []
  let target,
    speed,
    level,
    phase,
    wait,
    n = 0,
    pts
  function reset() {
    target = 55 + g.int(40)
    speed = 36 + g.int(47)
    level = 0
    phase = 'ready'
  }
  reset()
  return {
    bg: '#c2f2ff',
    highlight: () =>
      pours.length ? '5杯の得点　' + pours.join('・') : 'まだグラスは空っぽ',
    tap() {
      if (phase === 'ready') phase = 'pour'
    },
    release() {
      if (phase === 'pour') phase = 'coast'
    },
    tick(dt) {
      if (phase === 'pour' || phase === 'coast') {
        if (phase === 'pour' && n >= 2)
          speed = clamp(speed + Math.sin(level * 0.11 + n) * 2 * dt * 60, 30, 103)
        level = min(110, level + speed * dt)
        if (phase === 'coast') speed = max(0, speed - dt * 220)
        if (!speed || level === 110) {
          pts = max(0, 100 - round(abs(target - level) * 4))
          g.score += pts
          pours.push(pts)
          n++
          phase = 'done'
          wait = g.t + 1
          g.beep(300 + pts * 5)
        }
      } else if (phase === 'done' && g.t > wait)
        n === 5 ? g.finish('5杯できあがり！') : reset()
    },
    draw() {
      title(
        phase === 'done' ? '＋' + pts + '点' : n + 1 + ' 杯目 ・ ' + target + '% まで',
      )
      box(0, 312, 360, 108, gradient(0, 312, 0, 420, '#ad7753', '#593526'), 0, 0)
      dot(180, 327, 93, '#311e2085', 0, 15)
      box(
        104,
        78,
        152,
        250,
        gradient(104, 0, 256, 0, '#dfeaf7d6', '#d7ebfb86', '#a6c6d488', '#b0dcf8dd'),
        17,
      )
      const height = level * 2.1
      if (height > 0) {
        box(
          110,
          322 - height,
          140,
          height,
          gradient(0, 322 - height, 0, 322, '#66ebed', '#00a8da', '#147faf'),
          10,
          0,
        )
        for (let i = 0; i < 23; i++) {
          const y = 319 - ((g.t * 61 + i * 15) % height)
          dot(116 + ((i * 47) % 127), y, min(height * 0.4, 1 + (i % 3)), '#d7fdffd9')
        }
        dot(180, 323 - height, 68, '#c8fbff', 0, 4)
      }
      if (phase === 'pour') {
        box(172, 53, 16, 269 - height, '#cdfbffe0', 3, 0)
        box(176, 53, 5, 269 - height, '#4dcfe2c7', 1, 0)
      }
      dot(180, 83, 75, '#ffffffab', 0, 9)
      dot(180, 83, 69, '#6287a6a3', 0, 6)
      box(115, 96, 8, 208, '#ffffffe0', 4, 0)
      box(242, 102, 2, 202, '#ffffff99', 1, 0)
      for (let i = 0; i < 10; i++) box(226, 301 - i * 21, 10, 1, '#2341559e', 0, 0)
      if (phase === 'pour' && n < 2) {
        const rest = level + speed * (speed / 440 + 1 / 240)
        const y = 322 - 2.1 * min(rest, 110)
        poly(
          [
            [256, y],
            [269, y - 6],
            [269, y + 6],
          ],
          ink,
          0,
        )
        box(272, y - 15, 82, 29, '#192736e9', 4, 0)
        label('止まる位置', 313, y, 13, cream)
      }
      if (phase === 'done') {
        const gap = (level - target).toFixed(1)
        if (pts < 100) {
          box(98, 104, 164, 34, '#141c26ea', 6, 0)
          label(gap > 0 ? '少し早く離そう' : 'もう少し長押し', 180, 121, 15, cream)
        }
        label(
          pts === 100 ? 'ぴったり！' : (gap > 0 ? '＋' : '') + gap + '%',
          180,
          287,
          19,
        )
      }
      box(267, 253, 66, 33, '#13212dee', 5, 0)
      label((n >= 2 && phase !== 'done') || n > 2 ? '変速' : '等速', 300, 270, 16, cream)
      label(
        phase === 'done' ? level.toFixed(1) + '%' : Math.round(speed) + ' /秒',
        180,
        242,
        20,
      )
      box(87, 320 - target * 2.1, 186, 4, red, 2, 0)
      box(23, 307 - target * 2.1, 61, 30, '#922b23', 4, 0)
      label('目標', 53, 322 - target * 2.1, 15, cream)
      button(
        {
          ready: '長押しで注ぐ',
          pour: '離してストップ',
          coast: 'しゅわしゅわ…',
          done: n === 5 ? '集計中…' : '次のグラスを準備中',
        }[phase],
        180,
        373,
        222,
        50,
        gold,
      )
    },
  }
}
function donuts(g) {
  const cells = grid(3, 4, 82, 94, 98, 89),
    deck = g.shuffle(list(12, (i) => i % 6)),
    done = new Set()
  const reveal = () => !g.legacy && g.t < 1.6
  let pairs = 0,
    longest = 0,
    chain = 0,
    open = [],
    wait = 0
  return {
    limit: 45,
    bg: '#ece0ff',
    highlight: () =>
      done.size / 2 +
      '組発見　最長' +
      longest +
      '連続　ミス' +
      (pairs - done.size / 2) +
      '回',
    tap(x, y) {
      const i = hit(cells, x, y, 86, 80)
      if (reveal() || i < 0 || g.t < wait || open.includes(i) || done.has(i)) return
      open.push(i)
      g.beep(415 + deck[i] * 55)
      if (open.length === 2) {
        pairs++
        if (deck[open[0]] === deck[i]) {
          open.forEach((n) => done.add(n))
          open = []
          g.pop?.('＋' + (100 + 20 * chain), ...cells[i])
          g.score += 100 + 20 * chain++
          longest = max(longest, chain)
          if (done.size === 12) {
            g.score += floor((45 - g.t) * 10)
            g.finish('全ペア発見！')
          }
        } else {
          chain = 0
          wait = g.t + 0.68
        }
      }
    },
    tick() {
      if (open.length === 2 && g.t >= wait) open = []
    },
    draw() {
      title(
        reveal()
          ? '配置を覚えよう！'
          : 'ペア ' + done.size / 2 + ' / 6　' + chain + ' 連続',
        29,
      )
      if (reveal()) box(0, 50, 360 * max(0, 1 - g.t / 1.6), 4, gold, 1, 0)
      cells.forEach(([x, y], i) => {
        if (!reveal() && !done.has(i) && !open.includes(i)) {
          box(x - 42, y - 39, 84, 78, '#ffd691', 7, 0)
          box(x - 41, y - 38, 82, 76, '#1b3d45', 7, 0)
          dot(x, y, 22, '#29545b')
          label('？', x, y, 25, '#f9d6a0')
          return
        }
        const wrong = open.length === 2 && open.includes(i)
        box(
          x - 41,
          y - 38,
          82,
          76,
          wrong ? '#ff9685' : done.has(i) ? '#bceacb' : cream,
          7,
        )
        if (done.has(i)) label('✓', x + 29, y - 26, 14, '#135246')
        sprite('ring' + deck[i], x, y - 8, 52, 52)
        label(deck[i] + 1, x, y + 26, 14)
      })
    },
  }
}
function taiyaki(g) {
  let catches = 0,
    black = 0,
    fevers = 0,
    pos = 180,
    streak = 0,
    fever = 0,
    items = [],
    next = 0
  const move = (x) => (pos = clamp(x, 30, 330))
  return {
    limit: 25,
    bg: '#c1f4da',
    highlight: () =>
      'フィーバー ' + fevers + '回　魚 ' + catches + '匹　黒 ' + black + '匹',
    tap: move,
    move,
    tick(dt) {
      if (g.t >= next) {
        items.push({
          x: 30 + g.int(300),
          y: -15,
          bad: g.random() < 0.25,
          v: 155 + g.int(65) + g.t * 4,
        })
        next = g.t + 0.57 - g.t * 0.009
      }
      items = items.filter((f) => {
        f.y += dt * f.v
        if (abs(pos - f.x) < 42 && f.y > 310 && f.y < 350) {
          if (f.bad) {
            streak = 0
            black++
          } else {
            catches++
            if (++streak === 5) {
              fevers++
              fever = g.t + 4
              streak = 0
            }
          }
          g.pop?.(f.bad ? '−2' : g.t < fever ? '＋2' : '＋1', pos, 300, f.bad)
          g.score = max(0, g.score + (f.bad ? -2 : g.t < fever ? 2 : 1))
          g.beep(f.bad ? 160 : 690)
          return false
        }
        if (!f.bad && !f.missed && f.y >= (g.legacy ? 430 : 350)) {
          streak = 0
          f.missed = true
        }
        return f.y < 430
      })
    },
    draw() {
      if (g.t < fever) {
        for (let i = 0; i < 9; i++)
          dot(24 + i * 39, 16 + 8 * sin(g.t * 6 + i), 7, gold, 1)
      }
      box(0, 375, 360, 45, g.t < fever ? gold : '#161a1ef5', 0)
      box(pos - 42, 308, 84, 3, cream, 2, 0)
      cat(pos, 338)
      label(
        g.t < fever
          ? '2倍！ 残り ' + (fever - g.t).toFixed(1) + '秒'
          : '連続 ' + streak + ' / 5　黒は −2',
        180,
        396,
        16,
        g.t < fever ? ink : cream,
      )
      for (const f of items) {
        if (f.y > 212 && f.y < 310)
          box(f.x - 25, 302, 50, 5, f.bad ? '#ef5039bf' : '#ffda8dec', 2, 0)
        fish(f.x, f.y, f.bad)
      }
    },
  }
}
function toast(g) {
  let start = null,
    mid = null,
    elapsedFinal = null
  return {
    bg: '#ffdab6',
    highlight: () =>
      elapsedFinal === null
        ? '焦げる前にもう一度！'
        : '合計のズレ ' +
          (
            (abs(round(elapsedFinal * 100) - 1000) + abs(round(mid * 100) - 500)) /
            100
          ).toFixed(2) +
          '秒',
    tap() {
      if (start === null) {
        start = g.t
        g.beep()
      } else {
        const elapsed = g.t - start
        if (mid === null) {
          mid = elapsed
          g.beep(720)
          return
        }
        elapsedFinal = elapsed
        g.score =
          max(0, 500 - abs(round(elapsed * 100) - 1000)) +
          max(0, 500 - abs(round(mid * 100) - 500))
        g.finish(
          (round(mid * 100) / 100).toFixed(2) +
            '秒 ／ ' +
            (round(elapsed * 100) / 100).toFixed(2) +
            '秒',
        )
      }
    },
    tick() {
      if (start !== null && g.t - start > 20) g.finish('焼きすぎちゃった！')
    },
    draw() {
      const elapsed = start === null ? 0 : g.t - start
      title(mid === null ? '5秒で裏返す' : '開始から10秒で取り出す')
      if (start === null) {
        box(98, 72, 164, 4, gold, 1, 0)
      }
      box(97, 73, 166, 56, '#18181adc', 8, 0)
      label(elapsed < 3 ? elapsed.toFixed(2) : '？？？', 180, 100, 35, gold)
      const flip = mid === null ? 1 : min(1, (elapsed - mid) / 0.38)
      if (start !== null && elapsed < 3)
        box(99, 123, 162 * (1 - elapsed / 3), 4, gold, 1, 0)
      if (mid !== null && elapsed - mid < 0.75) {
        box(83, 73, 194, 56, ink, 8, 0)
        label('裏返した！', 180, 100, 21, cream)
      }
      const y = start === null ? 202 : 246 - 82 * sin(flip * Math.PI)
      c.save()
      c.translate(180, y)
      c.scale(Math.max(0.03, abs(Math.cos(flip * Math.PI))), 1)
      sprite('toast', 0, 0, 121, 126)
      c.restore()
      dot(180, 322, 121, '#180f186b', 0, 15)
      sprite('toaster', 180, 275, 236, 119)
      if (start !== null) {
        c.save()
        for (let j = 0; j < 3; j++) {
          const t = (g.t * 0.72 + j / 3) % 1
          c.globalAlpha = 0.8 * (1 - t)
          label('∫', 134 + j * 45 + sin(g.t * 5 + j) * 4, 205 - t * 58, 32, cream)
        }
        c.restore()
      }
      button(
        start === null ? 'タップで焼く' : mid === null ? '裏返す' : '取り出す',
        180,
        372,
        220,
        50,
      )
    },
  }
}
function melon(g) {
  const results = []
  let at,
    n = 0,
    wait = 0,
    note = ''
  function next() {
    at = g.t + 1.35 + g.random() * 2.6
  }
  next()
  function slice(ms) {
    n++
    results.push(ms)
    note = ms < 0 ? 'フライング！' : ms >= 1200 ? '時間切れ' : ms + ' ms'
    if (ms >= 0) g.score += max(0, 1000 - ms)
    wait = g.t + 1.1
    g.beep(ms < 0 ? 130 : 660)
  }
  return {
    bg: '#b3eaff',
    highlight: () =>
      results
        .map((ms) => (ms < 0 ? '早押し' : ms >= 1200 ? '時間切れ' : ms + 'ms'))
        .join(' ／ '),
    tap() {
      if (!wait) slice(!g.legacy && g.t < at ? -1 : round(1000 * (g.t - at)))
    },
    tick() {
      if (wait && g.t > wait) {
        wait = 0
        if (n === 3) g.finish('3回の合計！')
        else next()
      } else if (!wait && g.t - at > 1.2) slice(1200)
    },
    draw() {
      const go = g.t >= at && !wait
      if (go) {
        box(0, 0, 360, 420, '#ffba2e63', 0, 0)
        if (!g.reduced)
          for (let j = 0; j < 20; j++) {
            const a = (Math.PI * j) / 10
            scene(180, 217, 1, () => {
              c.rotate(a)
              box(107 + (((g.t - at) * 180 + j * 7) % 53), -2, 54, 4, '#fff4abbd', 2, 0)
            })
          }
      }
      title(n + Number(!wait) + ' / 3 回目')
      dot(180, 302, 110, '#533d2366', 0, 20)
      if (wait && results.at(-1) >= 0 && results.at(-1) < 1200) {
        const d = min(1, (1.1 - wait + g.t) * 4)
        for (const side of [-1, 1]) {
          c.save()
          c.translate(180 + side * d * 47, 225 + 21 * d)
          c.rotate(side * d * 0.5)
          c.beginPath()
          c.rect(side === 1 ? 0 : -100, -100, 100, 200)
          c.clip()
          sprite('inside', 0, 0, 178, 178)
          c.restore()
        }
        for (let j = 0; j < 27; j++) {
          const r = j * 1.41
          dot(
            180 + Math.sin(r) * 86 * d,
            215 - Math.cos(r) * 63 * d - 103 * d + 102 * d * d,
            1 + (j % 4),
            j % 3 ? red : '#302522',
          )
        }
      } else sprite('watermelon', 180, 217, 180, 188)
      button(
        wait
          ? note
          : go
            ? 'いま！'
            : n > 0 && at - g.t < 0.95 && at - g.t > 0.57
              ? 'まだ！'
              : '待って…',
        180,
        361,
        240,
        58,
        go ? mint : n > 0 && at - g.t < 0.95 && at - g.t > 0.57 && !wait ? pink : cream,
        27,
      )
    },
  }
}
function ice(g) {
  const seq = [g.int(4), g.int(4)],
    cells = grid(2, 2, 104, 161, 152, 149)
  let start = 0.5,
    index = 0,
    last = -1,
    flash = 0,
    played = -1,
    reverse = 0,
    answer = null
  const showing = () => g.t < start + seq.length * 0.75
  return {
    bg: '#ffdfeb',
    highlight: () => '逆順成功 ' + reverse + '回' + (answer ? '　正解は ' + answer : ''),
    tick() {
      const n = floor((g.t - start) / 0.75)
      if (n >= 0 && n < seq.length && n !== played) {
        g.beep(350 + 130 * seq[n], 0.28)
        played = n
      }
    },
    limit: 90,
    tap(x, y) {
      const i = hit(cells, x, y, 135)
      if (i < 0 || showing()) return
      const target = seq[seq.length % 3 === 0 ? seq.length - index - 1 : index]
      if (i !== target) {
        answer = target + 1
        return g.finish(index + 1 + 'つ目でミス！')
      }
      g.beep(350 + 130 * i)
      last = i
      flash = g.t + 0.23
      if (++index === seq.length) {
        g.score = index
        played = -1
        if (index % 3 === 0) reverse++
        g.pop?.(index + '個成功！', 180, 230)
        seq.push(g.int(4))
        index = 0
        start = g.t + 0.85
      }
    },
    draw() {
      const t = g.t - start
      title(
        (showing() ? '記憶中　' : '入力　') +
          (seq.length % 3 === 0 ? '逆順で！' : '光った順に'),
        31,
      )
      box(91, 52, 178, 30, ink, 6, 0)
      const count = showing() ? max(0, floor(t / 0.75) + 1) : index
      const reverseOrder = seq.length % 3 === 0
      label(
        (showing() ? '覚える' : reverseOrder ? '逆から' : 'あなた') +
          '　' +
          count +
          ' / ' +
          seq.length,
        180,
        67,
        14,
        reverseOrder ? gold : cream,
      )
      for (let j = 0; j < seq.length; j++)
        box(
          180 + (j - seq.length / 2) * 14,
          84,
          10,
          4,
          j < count ? gold : '#23252de6',
          2,
          0,
        )
      const on =
        g.t < flash ? last : t >= 0 && t % 0.75 < 0.53 ? seq[floor(t / 0.75)] : -1
      cells.forEach(([x, y], i) => {
        const chosen = on === i
        box(x - 66, y - 66, 132, 132, chosen ? gold : '#122636ca', 10, 0)
        sprite('scoop' + i, x, y + 2, chosen ? 87 : 73, chosen ? 119 : 106)
        dot(x - 45, y - 45, 12, chosen ? ink : '#ffffff2b')
        label(i + 1, x - 45, y - 45, 14, cream)
      })
    },
  }
}
function rice(g) {
  const cells = grid(3, 3, 70, 109, 110, 113)
  let bonus = false,
    combo = 0,
    best = 0,
    golden = 0,
    where = -1,
    bad = false,
    special = false,
    next = 0
  return {
    limit: 15,
    bg: '#bef09d',
    highlight: () => '最長 ' + best + '連続　金のおむすび ' + golden + '個',
    tap(x, y) {
      if (where >= 0 && where === hit(cells, x, y, 100, 100)) {
        g.score = max(0, g.score + (bad ? -1 : special ? 3 : 1))
        if (special) golden++
        combo = bad ? 0 : combo + 1
        best = max(best, combo)
        bonus = !g.legacy && combo > 0 && combo % 5 === 0
        g.pop?.(bad ? '−1' : special ? '金 ＋3' : '＋1', x, y, bad)
        g.beep(bad ? 120 : 640 + min(10, combo) * 45)
        where = -1
        next = g.t + 0.13
      }
    },
    tick() {
      if (g.t >= next) {
        if (where >= 0 && !bad) combo = 0
        where = g.int(9)
        bad = g.random() < 0.2
        special = !bad && g.int(5) === 0
        if (bonus) {
          special = true
          bad = false
          bonus = false
        }
        next = g.t + (special ? 0.42 : 0.86 - 0.03 * g.t)
      }
    },
    draw() {
      title(
        combo >= 2
          ? combo + ' 連続！　' + (combo % 5 === 4 ? '次で金が出る！' : '金は＋3')
          : '金は＋3　梅は−1',
        31,
      )
      if (where >= 0) {
        const maximum = special ? 0.42 : 0.86 - 0.03 * g.t
        box(
          0,
          55,
          360 * clamp((next - g.t) / maximum, 0, 1),
          4,
          bad ? red : special ? gold : mint,
          1,
          0,
        )
      }
      cells.forEach(([x, y], i) => {
        dot(x, y + 19, 47, '#f0b866', 1, 22)
        dot(x, y + 16, 47, '#3b261bd9', 1, 22)
        if (i !== where) return
        if (bad) {
          dot(
            x,
            y - 1,
            31,
            gradient(x - 19, y - 21, x + 20, y + 30, '#ff9e74', '#cc452e', '#80221f'),
            1,
          )
          label('×', x, y, 33, cream)
        } else {
          if (special) dot(x, y, 45 + sin(g.t * 19) * 3, gold)
          sprite('onigiri', x, y - 1, 77, 77)
          if (special) {
            dot(x + 25, y - 28, 14, gold, 1)
            label('＋3', x + 25, y - 28, 12, ink)
          }
        }
      })
    },
  }
}
function dango(g) {
  let n,
    stage = 1,
    phase,
    wait,
    note,
    taken = 0,
    took = -1
  const results = []
  const buttons = grid(3, 1, 70, 365, 110)
  function reset() {
    n = 8 + g.int(3) * 4 + 1 + g.int(3) + (stage % 2 === 0 ? 1 : 0)
    phase = 'you'
    note = '何個取る？'
  }
  reset()
  function take(count) {
    const player = phase === 'you'
    n -= count
    taken = count
    took = g.t
    g.beep(player ? 660 : 380)
    phase = player ? 'cat' : 'you'
    note = (player ? 'あなた' : 'ねこ') + 'が' + count + '個取った！'
    wait = g.t + (g.legacy ? 0.9 : 0.57)
    if (!n) {
      phase = 'done'
      const won = stage % 2 === 0 ? !player : player
      note = won ? 'あなたの勝ち！' : 'ねこの勝ち！'
      results.push(won ? '○' : '×')
      if (won) g.score++
      wait = g.t + 1.35
    }
  }
  return {
    bg: '#ffe6d6',
    highlight: () => '対ねこ戦　' + (results.join(' ') || '対戦中'),
    tap(x, y) {
      const count = hit(buttons, x, y, 98, 70) + 1
      if (phase === 'you' && count && count <= n) take(count)
    },
    tick() {
      if (g.t >= wait && phase === 'cat') {
        const takeBest = (n - (stage % 2 === 0 ? 1 : 0)) % 4
        take(takeBest && g.int(5) < stage ? takeBest : 1 + g.int(min(3, n)))
      }
      if (g.t >= wait && phase === 'done') {
        if (++stage > 5) g.finish('5戦おつかれさま！')
        else reset()
      }
    },
    draw() {
      title('第' + stage + '戦　残り ' + n + ' 個')
      box(150, 77, 144, 35, stage % 2 === 0 ? '#ad4932' : '#244e42', 4, 0)
      cat(90, 92)
      label(stage % 2 === 0 ? '最後で負け' : '最後で勝ち', 222, 94, 17, cream)
      for (let i = 0; i < n; i++) {
        const x = 43 + (i % 7) * 46,
          y = 161 + floor(i / 7) * 46
        const shades = [
          ['#fbe1db', '#f8a7a3', '#c45e61'],
          ['#fffbed', '#fff0cd', '#b79368'],
          ['#d7dfa9', '#94bd66', '#526933'],
        ][i % 3]
        dot(x, y + 6, 20, '#2314157d', 0, 17)
        dot(x, y, 21, gradient(x - 9, y - 21, x + 12, y + 21, ...shades), 1)
        shine(x, y, 0.76)
      }
      if (!g.reduced && g.t - took < 0.39) {
        const f = (g.t - took) / 0.39
        c.save()
        c.globalAlpha = 1 - f
        for (let j = 0; j < taken; j++) {
          const k = n + j,
            sign = phase === 'cat' ? 1 : -1
          dot(
            43 + (k % 7) * 46,
            161 + floor(k / 7) * 46 + sign * f * 50,
            19 - f * 7,
            [pink, cream, mint][k % 3],
          )
        }
        c.restore()
      }
      if (results.length) label(results.join(' '), 234, 63, 15, cream)
      title(phase === 'you' && note !== '何個取る？' ? note + '　次はあなた' : note, 300)
      buttons.forEach(([x, y], i) =>
        button(i + 1 + '個', x, y, 94, 60, phase === 'you' && i < n ? gold : '#92857a'),
      )
    },
  }
}
function coffee(g) {
  let path,
    cells,
    order,
    size,
    checkpoint,
    backs = 0,
    dragging = false
  function reset() {
    size = 3 + g.score
    const step = 295 / size
    cells = grid(
      size,
      size,
      180 - (step * (size - 1)) / 2,
      202 - (step * (size - 1)) / 2,
      step,
    )
    // Rotate a suffix at a neighbour of the endpoint to vary the maze
    // while preserving a known complete walk through the square.
    const swap = g.int(2),
      flip = g.int(2),
      mirror = g.int(2)
    order = cells.map((_, i) => {
      let x = i % size,
        y = floor(i / size)
      if ((y + flip) % 2) x = size - 1 - x
      if (mirror) y = size - 1 - y
      return swap ? x * size + y : y * size + x
    })
    if (!g.legacy && size > 3) {
      for (let step = 0; step < size * 2; step++) {
        const end = order.at(-1)
        const pivots = order
          .slice(0, -2)
          .filter(
            (i) =>
              abs((i % size) - (end % size)) +
                abs(floor(i / size) - floor(end / size)) ===
              1,
          )
        if (pivots.length) {
          const start = order.indexOf(pivots[g.int(pivots.length)]) + 1
          order.splice(start, order.length - start, ...order.slice(start).reverse())
        }
      }
    }
    path = [order[0]]
    checkpoint = order[floor(order.length / 2)]
  }
  reset()
  return {
    limit: 80,
    bg: '#ffdcac',
    neighbour(dx, dy) {
      const last = path.at(-1),
        x = (last % size) + dx,
        y = floor(last / size) + dy
      if (x < 0 || x >= size || y < 0 || y >= size) return
      return cells[x + y * size].map(round)
    },
    highlight: () => '戻した回数 ' + backs + '回　' + g.t.toFixed(1) + '秒',
    move(x, y) {
      if (!dragging || y >= 356) return
      const dest = hit(cells, x, y, 295 / size),
        src = path.at(-1)
      if (dest < 0 || dest === src) return
      // Fill cells skipped between two sampled pointer positions along a row or column.
      if (dest % size !== src % size && floor(dest / size) !== floor(src / size)) return
      const stride = Math.sign(dest - src) * (dest % size === src % size ? size : 1)
      for (let i = src + stride; dragging; i += stride) {
        this.tap(...cells[i], true)
        if (i === dest || path.at(-1) !== i) break
      }
    },
    release() {
      dragging = false
    },
    tap(x, y, draggingNow = false) {
      if (!draggingNow) dragging = y < 356
      const i = hit(cells, x, y, 295 / size)
      if (y > 362 && (g.legacy || abs(x - 180) < 84) && path.length > 1) {
        backs++
        path.pop()
        return
      }
      if (i < 0) return
      if (i === path.at(-2)) {
        backs++
        path.pop()
        return
      }
      const last = path.at(-1)
      if (
        path.includes(i) ||
        abs((i % size) - (last % size)) + abs(floor(i / size) - floor(last / size)) !== 1
      )
        return
      if (i === order.at(-1) && path.length !== cells.length - 1) {
        g.pop?.('豆が残っています', 180, 347, true)
        return
      }
      if (
        g.score > 0 &&
        (i === checkpoint) !== (path.length === floor(order.length / 2))
      ) {
        g.pop?.('星は' + floor(order.length / 2) + '歩目', 180, 347, true)
        return
      }
      path.push(i)
      g.beep(370 + path.length * 18)
      if (path.length === cells.length) {
        dragging = false
        g.pop?.('完成！', 180, 196)
        if (++g.score === 3) g.finish('コーヒー完成！')
        else reset()
      }
    },
    draw() {
      title(
        g.score === 0
          ? '豆をすべて通ってカップへ'
          : '星は' + floor(order.length / 2) + '歩目　今 ' + (path.length - 1) + '歩',
        28,
      )
      const w = 295 / size - 5
      cells.forEach(([x, y], i) =>
        box(x - w / 2, y - w / 2, w, w, path.includes(i) ? '#ffbf79' : '#f7ecddf0'),
      )
      c.beginPath()
      path.forEach((i) => c.lineTo(...cells[i]))
      c.lineWidth = 6
      c.strokeStyle = '#472316'
      c.stroke()
      cells.forEach(([x, y], i) => {
        if (i === path.at(-1)) {
          dot(x, y, 19, gold, 2)
          if (path.length === 1) label('始', x, y, 17, ink)
          else shine(x, y, 0.8)
        } else if (i === order.at(-1)) {
          dot(x, y - 9, 15, '#80452f', 2, 5)
          sprite('cup', x + 4, y, 45, 40)
        } else if (g.score && i === checkpoint && !path.includes(i))
          label('★', x, y, 29, '#be511b')
        else if (!path.includes(i)) {
          const last = path.at(-1)
          const near =
            abs(floor(i / size) - floor(last / size)) +
              abs((i % size) - (last % size)) ===
            1
          if (near && (!g.score || path.length !== floor(order.length / 2))) {
            dot(x, y, min(22, w * 0.39), '#ffca6d9e')
          }
          sprite('bean', x, y, 27, 33)
        }
      })
      button('ひとつ戻る', 180, 383, 158, 44)
    },
  }
}
function pancake(g) {
  const cells = grid(1, 6, 180, 94, 0, 47),
    cakes = [1, 2, 3, 4, 5, 6]
  const solved = () => cakes.every((v, i) => v === i + 1)
  do {
    g.shuffle(cakes)
  } while (solved())
  let moves = 0,
    flawless = true,
    flipped = 0,
    flash = -1
  const correct = () => {
    let n = 0
    while (n < 6 && cakes[5 - n] === 6 - n) n++
    return n
  }
  return {
    limit: 60,
    bg: '#bfe8ff',
    highlight: () =>
      moves +
      '手　' +
      (flawless && solved() ? '整列キープ成功' : correct() + '枚整列') +
      '　' +
      g.t.toFixed(1) +
      '秒',
    tap(x, y) {
      const i = hit(cells, x, y, 320, 47)
      if (i === 0) g.pop?.('2段目から下をタップ', 180, 111)
      if (i <= 0) return
      if (cakes.slice(i).every((v, k) => v === i + k + 1)) flawless = false
      cakes.splice(0, i + 1, ...cakes.slice(0, i + 1).reverse())
      moves++
      flipped = i
      flash = g.t + 0.18
      g.beep(430 + i * 40)
      if (solved()) {
        g.score =
          (flawless ? 700 : 500) + max(0, 300 - moves * 10) + floor((60 - g.t) * 5)
        g.finish(moves + '手で完成！')
      }
    },
    draw() {
      title(moves ? '上から 1 → 6 に整えよう' : '押した段から上をひっくり返す')
      const over = g.cursor ? hit(cells, ...g.cursor, 320, 47) : -1
      if (over > 0) box(15, 69, 330, 47 * (1 + over), '#ffefbd33', 6, 0)
      dot(180, 357, 165, '#713b2077', 0, 24)
      dot(180, 353, 162, cream, 1, 16)
      cakes.forEach((v, i) => {
        const w = 62 + v * 39
        const fixed = i >= 6 - correct()
        const flipping = g.t < flash && i <= flipped
        const u = flipping ? 1 - (flash - g.t) / 0.18 : 1
        const y =
          flipping && !g.reduced
            ? cells[flipped - i][1] +
              ((cells[i][1] - cells[flipped - i][1]) * (1 - Math.cos(Math.PI * u))) / 2
            : cells[i][1]
        const stretch = flipping && !g.reduced ? 1 - 0.4 * Math.sin(u * Math.PI) : 1
        dot(180, y + 16, w / 2, '#3d1c1466', 0, 6)
        sprite('pancake', 180, y, w, 42 * stretch)
        if (fixed) box(180 - w / 2 + 5, y + 15, w - 10, 4, mint, 2, 0)
        dot(180, y, 15, fixed ? mint : '#25160ad6')
        label(v, 180, y, 17, fixed ? ink : cream)
        if (fixed) label('✓', 180 + w / 2 - 24, y, 17, ink)
      })
      box(36, 378, 288, 35, '#111316d6', 7, 0)
      label(
        moves
          ? moves + ' 手　' + (flawless ? '整列キープ ＋200' : '整列ボーナスなし')
          : '上から 1 → 6 に整えよう',
        180,
        397,
        16,
        cream,
      )
    },
  }
}
function bento(g) {
  const cells = grid(3, 3, 73, 153, 107, 94)
  let prices,
    target,
    selected,
    needed,
    spent = 0,
    fastest = Infinity,
    since = 0
  function reset() {
    prices = g.shuffle(list(17, (i) => 40 + i * 10)).slice(0, 9)
    needed = 3 + g.int(2)
    target = prices.slice(0, needed).reduce((a, b) => a + b)
    g.shuffle(prices)
    selected = new Set()
  }
  reset()
  const sum = () => [...selected].reduce((a, i) => a + prices[i], 0)
  return {
    limit: 45,
    bg: '#ffdeda',
    highlight: () =>
      '合計 ' + spent + '円' + (spent ? '　最速 ' + fastest.toFixed(1) + '秒' : ''),

    tap(x, y) {
      const i = hit(cells, x, y, 98, 88)
      if (i < 0) return
      if (selected.has(i)) selected.delete(i)
      else if (!g.legacy && selected.size === needed) {
        g.pop?.('選んだ品を外そう', 180, 100, true)
        return
      } else selected.add(i)
      g.beep()
      if (sum() === target && selected.size === needed) {
        g.score++
        spent += target
        fastest = min(fastest, g.t - since)
        since = g.t
        g.pop?.('完成！ ＋1箱', 180, 105)
        g.beep(910)
        reset()
      }
    },
    draw() {
      title('予算 ' + target + '円　' + selected.size + ' / ' + needed + '品', 32)
      box(27, 55, 306, 40, '#201713db', 7, 0)
      label(
        '合計 ' +
          sum() +
          '円　' +
          (sum() <= target ? 'あと ' + (target - sum()) : '超過 ' + (sum() - target)) +
          '円',
        180,
        75,
        21,
        sum() > target ? '#ff9677' : cream,
      )
      cells.forEach(([x, y], i) => {
        const full = selected.size === needed
        box(x - 48, y - 43, 96, 86, selected.has(i) ? (full ? '#ff9c79' : gold) : cream)
        if (selected.has(i)) {
          dot(x + 34, y - 29, 11, ink)
          label(full ? '×' : '✓', x + 34, y - 29, 13, cream)
        }
        const meal = [
          'fishcake',
          'tamago',
          'tomato',
          'broccoli',
          'chicken',
          'shrimp',
          'onigiri',
          'egg',
          'salmon',
        ][i]
        const w = [66, 61, 37, 46, 53, 48, 52, 72, 71][i]
        sprite(meal, x, y - 12, w, 43)
        label(prices[i] + '円', x, y + 23, 16)
      })
    },
  }
}
function popcorn(g) {
  let x,
    y,
    vx,
    vy,
    paddle = 180,
    lives = 3,
    launch
  const cells = grid(6, 5, 40, 72, 56, 32),
    gone = new Set(),
    armor = new Set([2, 3, 8, 9, 14, 15]),
    drops = []
  let wide = 0,
    combo = 0,
    best = 0,
    broken = 0
  function reset() {
    x = paddle
    y = 345
    vx = g.int(2) ? 127 : -127
    vy = -240
    combo = 0
    launch = g.t + 0.72
  }
  reset()
  const move = (a) => (paddle = clamp(a, 42, 318))
  return {
    bg: '#ecdafa',
    highlight: () => '最長 ' + best + '連続　強化破壊 ' + broken + '個',
    limit: 90,
    move,
    tap: move,
    tick(dt) {
      for (const d of drops) {
        d.y += dt * 133
        if (abs(d.y - 360) < 11 && abs(paddle - d.x) < (g.t < wide ? 70 : 46)) {
          wide = g.t + 7
          d.y = 500
          g.beep(800)
        }
      }
      while (drops.length && drops[0].y > 420) drops.shift()
      if (g.t < launch) {
        x = paddle
        return
      }
      const prev = y,
        prevX = x
      x += vx * dt
      y += vy * dt
      if (x < 9 || x > 351) {
        x = clamp(x, 9, 351)
        vx *= -1
      }
      if (y < 9) {
        y = 9
        vy = abs(vy)
      }
      if (vy > 0 && prev < 353 && y >= 353 && abs(x - paddle) < (g.t < wide ? 72 : 49)) {
        combo = 0
        const direction = Math.sign(vx) || 1
        vx = clamp((x - paddle) * 4.8, -235, 235)
        if (!g.legacy && abs(vx) < 48) vx = 48 * direction
        vy = -Math.sqrt(82000 - vx * vx)
        g.beep(420)
      }
      if (y > 424) {
        if (--lives === 0) g.finish('ポップコーン終了！')
        else reset()
        return
      }
      const i = cells.findIndex(
        ([a, b], i) => !gone.has(i) && abs(a - x) < 34 && abs(b - y) < 21,
      )
      if (i >= 0) {
        if (abs(prev - cells[i][1]) >= 21) {
          vy *= -1
          if (!g.legacy) y = prev
        } else {
          vx *= -1
          if (!g.legacy) x = prevX
        }
        if (armor.delete(i)) {
          broken++
          g.pop?.('ヒビ！', ...cells[i])
          g.beep(185)
          return
        }
        if (i % 5 === 2) drops.push({ x: cells[i][0], y: cells[i][1] })
        gone.add(i)
        combo++
        best = max(combo, best)
        g.pop?.(combo >= 2 ? combo + '連続！' : '＋1', ...cells[i])
        g.score++
        g.beep(600 + g.score * 9)
        if (gone.size === cells.length) g.finish('全消し成功！')
      }
    },
    draw() {
      box(0, 0, 360, 48, '#0d1520cd', 0, 0)
      label(
        '残り ' +
          lives +
          ' 球　' +
          (g.t < wide
            ? 'ワイド ' + Math.ceil(wide - g.t) + '秒'
            : 30 - gone.size + ' 個'),
        180,
        26,
        17,
        cream,
      )
      if (g.t < launch)
        for (let j = 1; j <= 6; j++)
          dot(paddle + j * vx * 0.06, 345 + j * vy * 0.06, 3, cream)
      else
        for (let j = 1; j <= 5; j++)
          dot(x - vx * j * 0.019, y - vy * j * 0.019, 8 - j, '#ffa71270')
      cells.forEach(([a, b], i) => {
        if (!gone.has(i)) {
          const shade = palette[floor(i / 6)]
          box(a - 25, b - 13, 50, 26, shade, 4, 1)
          box(a - 22, b - 11, 44, 2, '#fffee7ab', 1, 0)
          box(a - 23, b + 7, 46, 4, '#0a142641', 1, 0)
          if (armor.has(i)) label('Ⅱ', a, b, 14)
        }
      })
      if (vy > 0 && y > 240 && y < 353) {
        const projected = x + (vx * (353 - y)) / vy
        const landing =
          projected < 9 ? 18 - projected : projected > 351 ? 702 - projected : projected
        box(
          landing - 8,
          351,
          16,
          5,
          abs(landing - paddle) < (g.t < wide ? 72 : 49) ? mint : red,
          2,
          0,
        )
      }
      for (const d of drops) {
        dot(d.x, d.y, 13, mint)
        label('＋', d.x, d.y, 16, ink)
      }
      if (g.t < wide) box(paddle - 66, 359, 132, 14, mint)
      box(paddle - 42, 362, 84, 32, cream, 8)
      for (let i = -1; i <= 1; i++) box(paddle + i * 25 - 6, 364, 12, 28, red, 1, 0)
      box(paddle - 43, 360, 86, 9, cream)
      dot(x, y, 13, '#ffd57d42')
      sprite('popcorn', x, y, 22, 22)
    },
  }
}
function candy(g) {
  const cells = grid(4, 4, 69, 116, 74)
  let board,
    diagonal,
    original,
    moves = 0,
    resets = 0,
    lit = [],
    pulse = 0
  function affected(i, j) {
    return diagonal
      ? i === j ||
          (abs((i % 4) - (j % 4)) === 1 && abs(floor(i / 4) - floor(j / 4)) === 1)
      : abs((i % 4) - (j % 4)) + abs(floor(i / 4) - floor(j / 4)) <= 1
  }
  function toggle(i) {
    for (let j = 0; j < 16; j++) if (affected(i, j)) board[j] = !board[j]
  }
  function reset() {
    do {
      diagonal = g.score % 2 === 1
      board = Array(16).fill(false)
      g.shuffle(list(16, (i) => i))
        .slice(0, 2 + g.score)
        .forEach(toggle)
    } while (!board.some(Boolean))
    original = board.slice()
    lit = []
  }
  reset()
  return {
    bg: '#bcebef',
    highlight: () => moves + '手　リセット ' + resets + '回　' + g.t.toFixed(1) + '秒',
    limit: 90,
    tap(x, y) {
      if (!g.legacy && y >= 375 && x >= 234) {
        board = original.slice()
        resets++
        lit = []
        g.beep(280)
        return
      }
      const i = hit(cells, x, y, 74)
      if (i < 0) return
      const previous = board.slice()
      toggle(i)
      moves++
      pulse = g.t + 0.27
      lit = board.map((v, j) => v !== previous[j])
      g.beep(630)
      if (!board.some(Boolean)) {
        if (++g.score === 5) g.finish('全5面クリア！')
        else {
          g.pop?.('全消し！', 180, 210)
          reset()
        }
      }
    },
    draw() {
      title(
        '第' +
          (1 + g.score) +
          '面　残り ' +
          board.filter(Boolean).length +
          '個　' +
          moves +
          '手',
      )
      const hover = g.cursor ? hit(cells, ...g.cursor, 74) : -1
      const selected = hover >= 0 ? hover : g.prompt ? 5 : -1
      cells.forEach(([x, y], i) => {
        if (selected >= 0 && affected(selected, i))
          box(x - 36, y - 36, 72, 72, selected === i ? mint : gold, 8, 0)
        box(
          x - 34,
          y - 34,
          68,
          68,
          g.t < pulse && lit[i] ? gold : board[i] ? '#fff3dddf' : '#091e21a8',
        )
        if (board[i]) {
          const tint = palette[i % 6]
          dot(
            x,
            y,
            26,
            gradient(x - 24, y - 23, x + 12, y + 23, '#fff5ea', tint, '#622425'),
            1,
          )
          c.save()
          c.translate(x, y)
          c.rotate(i * 1.437)
          for (let k = 0; k < 6; k++) {
            c.rotate(Math.PI / 3)
            c.beginPath()
            c.moveTo(0, 0)
            c.quadraticCurveTo(8, -14, 0, -23)
            c.quadraticCurveTo(8, -23, 14, -18)
            c.quadraticCurveTo(19, -6, 0, 0)
            c.fillStyle = '#fff6e8db'
            c.fill()
          }
          c.restore()
          shine(x, y, 1.5)
        } else dot(x, y, 4, '#c2d2c36f')
      })
      label(diagonal ? '× 斜めも反転' : '＋ 上下左右も反転', 115, 394, 16, cream)
      label('全部消そう', 180, 61, 14, cream)
      button('やり直す', 291, 392, 112, 38, cream, 16)
    },
  }
}
function cake(g) {
  const cuts = []
  let x,
    w,
    cut,
    wait = 0,
    n = 0,
    pts
  function reset() {
    w = g.legacy ? 172 + g.int(127) : max(145, 233 - 22 * n) + g.int(58)
    x = 18 + g.int(324 - w)
    // Preserve stage layouts in existing challenges.
    for (let i = 0; i < 4; i++) g.random()
    wait = 0
  }
  reset()
  return {
    bg: '#ffdfe9',
    highlight: () =>
      cuts.length
        ? '最小のズレ ' +
          min(...cuts.map((d) => d.error)).toFixed(1) +
          '%　満点 ' +
          cuts.filter((d) => d.pts === 100).length +
          '回'
        : '最初の一切れに挑戦',
    tap(a) {
      if (wait) return
      if (a < x || a > x + w) {
        g.pop?.('ケーキの上をタップ', 180, 102, true)
        return
      }
      cut = a
      cuts.push({
        error: abs((a - x) / w - 0.5) * 100,
        pts: round(100 - 200 * abs((a - x) / w - 0.5)),
      })
      pts = round(100 - 200 * abs((a - x) / w - 0.5))
      n++
      g.score += pts
      g.beep(380 + pts * 4)
      wait = g.t + 1.25
    },
    tick(dt) {
      if (!wait && n >= 2) {
        const dx =
          clamp(x + dt * (42 + n * 14) * Math.cos(g.t * (n - 1)), 10, 350 - w) - x
        x += dx
      }
      if (wait && g.t >= wait) {
        if (n === 5) g.finish('5つ切れたよ！')
        else reset()
      }
    },
    draw() {
      title(wait ? '＋' + pts + ' 点' : n + 1 + ' / 5　半分の位置をタップ')
      dot(180, 301, 166, '#50302578', 0, 29)
      dot(180, 292, 164, cream, 1, 26)
      dot(180, 290, 151, '#e6ceb1', 0, 20)
      if (wait) {
        const t = min(1, max(0, (1.25 - wait + g.t) * 3.2))
        const gap = t * min(14, x - 3, 357 - x - w)
        for (const side of [-1, 1]) {
          c.save()
          c.translate(side * gap, 0)
          c.beginPath()
          c.rect(side < 0 ? x : cut, 112, side < 0 ? cut - x : x + w - cut, 196)
          c.clip()
          sprite('cake', x + w / 2, 221, w, 149)
          c.restore()
        }
        box(cut - 1, 121, 2, 182, '#ffd78b', 1, 0)
        box(73, 58, 214, 36, '#251818bd', 6, 0)
        box(46, 347, 268, 48, '#201715cd', 6, 0)
        const percent = round(((cut - x) / w) * 1000) / 10
        poly(
          [
            [x + w / 2 - 8, 107],
            [x + w / 2 + 8, 107],
            [x + w / 2, 120],
          ],
          red,
        )
        label(
          pts === 100 ? 'ぴったり！' : cut < x + w / 2 ? 'もう少し右 →' : '← もう少し左',
          180,
          77,
          17,
          cream,
        )
        label(percent + '% ／ ' + (100 - percent).toFixed(1) + '%', 180, 372, 21, cream)
      } else {
        sprite('cake', x + w / 2, 221, w, 149)
        const pointer = g.cursor?.[0]
        if (pointer >= x && pointer <= x + w) {
          box(pointer - 1, 116, 2, 184, '#fff3a3', 1, 0)
          poly(
            [
              [pointer - 7, 108],
              [pointer + 7, 108],
              [pointer, 119],
            ],
            cream,
          )
        }
        box(42, 348, 276, 46, '#1e1415d9', 6, 0)
        label(
          n >= 2 ? '動くケーキを半分に！' : 'ここだ！と思ったらタップ',
          180,
          372,
          17,
          cream,
        )
      }
    },
  }
}
export const games = {
  duck,
  daruma,
  gummy,
  neko,
  ojigi,
  nigaoe,
  brake,
  haul,
  guard,
  yoidama,
  neon,
  pudding,
  sushi,
  soda,
  donuts,
  taiyaki,
  toast,
  melon,
  ice,
  rice,
  dango,
  coffee,
  pancake,
  bento,
  popcorn,
  candy,
  cake,
}
