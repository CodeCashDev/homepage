import { yoidama } from './yoidama/model.js'
import { neon } from './neon.js'
import {
  c,
  ink,
  red,
  gold,
  mint,
  cream,
  blue,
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
} from './paint.js?v=2'
const { min, max, abs, round, floor, sin } = Math
const clamp = (v, a, b) => min(b, max(a, v))
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const grid = (cols, rows, left, top, dx, dy = dx) =>
  list(cols * rows, (i) => [left + (i % cols) * dx, top + floor(i / cols) * dy])
const hit = (cells, x, y, w, h = w) =>
  cells.findIndex(([a, b]) => abs(x - a) <= w / 2 && abs(y - b) <= h / 2)
const title = (s, y = 38) => label(s, 180, y, 21)
function pudding(g) {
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
    tap() {
      if (!h || extra) {
        if (h) extra = false
        v = h ? 355 : 480
        g.beep(390)
      }
    },
    tick(dt) {
      const delta = dt * min(395, 207 + g.t * 5)
      h = max(0, h + v * dt)
      v = h ? v - 1170 * dt : 0
      if (!h) extra = true
      distance += delta
      if (fruit - distance < 50) {
        fruit = cones.find((x) => x > distance + 160) ?? distance + 350
        height = g.int(2) ? 100 : 150
      }
      if (abs(fruit - distance - 80) < 30 && abs(h - height) < 30) {
        fruit = -1
        g.beep(890)
        if (++cherries === 3) {
          shield = true
          cherries = 0
        }
      }
      g.score = floor(distance / 12)
      if (cones.at(-1) - distance < 390)
        cones.push(cones.at(-1) + 310 + g.int(155))
      if (cones[0] < distance - 25) cones.shift()
      if (cones.some((x) => abs(x - distance - 92) < 47 && h < 29)) {
        if (!shield) return g.finish('プリンが飛び出した！')
        shield = false
        cones.shift()
        g.beep(220)
      }
    },
    draw() {
      for (let i = 0; i < 4; i++) {
        const x = ((145 * i + 600 - ((distance * 0.09) % 600)) % 600) - 70,
          y = 50 + (i % 3) * 38
        dot(x, y, 43, cream, 0, 14)
        dot(x + 5, y - 12, 23, cream)
      }
      dot(308, 57, 28, '#ffe460')
      shine(308, 57)
      box(0, 232, 360, 96, '#30b4ea', 0, 0)
      for (let i = 0; i < 6; i++) {
        const x = ((110 * i + 660 - ((distance * 0.25) % 660)) % 660) - 90
        dot(x, 234, 70, '#66cc88', 0, 48 + (i % 3) * 18)
        box(x, 198, 35, 36, cream, 2, 1.7)
        poly(
          [
            [x - 4, 201],
            [x + 17, 182],
            [x + 39, 201],
          ],
          red,
          1.7,
        )
        box(x + 10, 214, 10, 19, '#9d604b', 1, 1)
        box(x + 5, 259 + (i % 3) * 11, 42, 3, '#ffffffab', 2, 0)
      }
      box(0, 305, 360, 115, '#89d565', 0, 0)
      box(0, 323, 360, 75, '#77737d', 0)
      for (let i = 0; i < 6; i++)
        box(i * 85 - (distance % 85), 369, 46, 6, cream, 2, 0)
      for (const pos of cones) {
        const x = pos - distance
        poly(
          [
            [x, 311],
            [x - 12, 344],
            [x + 12, 344],
          ],
          red,
        )
        box(x - 6, 325, 12, 6, cream, 0, 0)
        box(x - 15, 342, 30, 6, red, 2)
      }
      dot(92, 348, 43 - h / 6, '#34273b50', 0, 6)
      if (fruit > 0) {
        const x = fruit - distance
        box(x, 295 - height, 3, 12, '#007f59', 1, 0)
        dot(x, 308 - height, 9, red, 2)
        dot(x - 3, 305 - height, 3, cream)
      }
      if (shield) dot(92, 300 - h, 65, '#62fff98a', 2)
      truck(346 - h, g.t, v)
      label(shield ? 'バリア ON' : 'チェリー ' + cherries + ' / 3', 84, 30, 16)
      label(extra ? '2段ジャンプ可' : '着地待ち', 282, 30, 15)
      if (g.t < 1.1) button('タップでジャンプ！', 180, 135, 204, 44)
    },
  }
}
function sushi(g) {
  let stack = [{ x: 180, w: 146 }],
    x = 55,
    dir = 1,
    drop = null,
    streak = 0,
    rescue = false,
    wind = 0
  function piece(x, y, w) {
    box(x - w / 2, y, w, 31, cream, 10)
    box(x - w / 2 - 2, y - 5, w + 4, 14, '#ff8066', 7)
    for (let j = 10; j < w; j += 20)
      poly(
        [
          [x - w / 2 + j, y - 3],
          [x - w / 2 + j - 6, y + 7],
          [x - w / 2 + j - 2, y + 7],
        ],
        '#ffd4a7',
        0,
      )
    shine(x, y + 18, min(0.8, w / 40))
  }
  return {
    bg: '#ffd4c2',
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
        drop += 1150 * dt
        x = clamp(x + wind * dt, prev.w / 2 + 4, 356 - prev.w / 2)
        if (drop < 342 - min(7, stack.length) * 36) return
        const diff = abs(x - prev.x),
          w = prev.w - diff
        if (w < 10) {
          if (rescue) {
            rescue = false
            drop = null
            x = 180
            streak = 0
            g.beep(250)
            return
          }
          g.finish('本日のおすし、完売！')
          return
        }
        if (diff < 9) {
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
      title(
        rescue ? '救済あり' : streak ? 'あと1回で救済' : 'タップで落とす',
        28,
      )
      if (wind) label(wind > 0 ? '風 →' : '← 風', 300, 28, 16)
      box(0, 374, 360, 46, '#db9864', 0)
      box(31, 368, 298, 18, cream)
      const view = stack.slice(-7)
      view.forEach((p, i) => piece(p.x, 342 - i * 36, p.w))
      piece(x, drop ?? 73, stack.at(-1).w)
    },
  }
}
function soda(g) {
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
    tap() {
      if (phase === 'ready') phase = 'pour'
    },
    release() {
      if (phase === 'pour') phase = 'coast'
    },
    tick(dt) {
      if (phase === 'pour' || phase === 'coast') {
        if (phase === 'pour' && n >= 2)
          speed = clamp(
            speed + Math.sin(level * 0.11 + n) * 2 * dt * 60,
            30,
            103,
          )
        level = min(110, level + speed * dt)
        if (phase === 'coast') speed = max(0, speed - dt * 220)
        if (!speed || level === 110) {
          pts = max(0, 100 - round(abs(target - level) * 4))
          g.score += pts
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
        phase === 'done'
          ? '＋' + pts + '点'
          : n + 1 + ' 杯目 ・ ' + target + '% まで',
      )
      box(104, 78, 152, 250, cream, 18, 4)
      const height = level * 2.1
      if (height > 0) {
        box(110, 322 - height, 140, height, '#27c7ed', 9, 0)
        for (let i = 0; i < 16; i++)
          dot(
            126 + ((i * 23) % 102),
            319 - ((g.t * 65 + i * 16) % height),
            3,
            cream,
          )
      }
      label(n >= 2 ? '変速' : '等速', 300, 270, 16)
      label(
        phase === 'done' ? level.toFixed(1) + '%' : Math.round(speed) + ' /秒',
        180,
        242,
        20,
      )
      box(87, 320 - target * 2.1, 186, 4, red, 2, 0)
      label('目標', 55, 322 - target * 2.1, 16)
      button(
        {
          ready: '長押しで注ぐ',
          pour: '離してストップ',
          coast: 'しゅわしゅわ…',
          done: 'もう一杯？',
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
  let chain = 0,
    open = [],
    wait = 0
  return {
    limit: 45,
    bg: '#ece0ff',
    tap(x, y) {
      const i = hit(cells, x, y, 86, 80)
      if (i < 0 || g.t < wait || open.includes(i) || done.has(i)) return
      open.push(i)
      g.beep(415 + deck[i] * 55)
      if (open.length === 2) {
        if (deck[open[0]] === deck[i]) {
          open.forEach((n) => done.add(n))
          open = []
          g.score += 100 + 20 * chain++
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
      title('ペア ' + done.size / 2 + ' / 6　' + chain + ' 連続', 29)
      cells.forEach(([x, y], i) => {
        if (!done.has(i) && !open.includes(i))
          return button('？', x, y, 83, 76, '#ffacc0', 32)
        box(x - 41, y - 38, 82, 76, done.has(i) ? '#fff9d5' : cream)
        dot(x, y - 5, 27, '#c06931', 2)
        dot(x, y - 9, 26, palette[deck[i]], 2)
        dot(x, y - 9, 9, cream, 2)
        for (let j = 0; j < 9; j++)
          dot(x + 18 * sin(j * 0.7), y - 9 + 18 * Math.cos(j * 0.7), 2.5, cream)
        label(deck[i] + 1, x, y + 26, 14)
      })
    },
  }
}
function taiyaki(g) {
  let pos = 180,
    streak = 0,
    fever = 0,
    items = [],
    next = 0
  const move = (x) => (pos = clamp(x, 30, 330))
  return {
    limit: 25,
    bg: '#c1f4da',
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
          if (f.bad) streak = 0
          else if (++streak === 5) {
            fever = g.t + 4
            streak = 0
          }
          g.score = max(0, g.score + (f.bad ? -2 : g.t < fever ? 2 : 1))
          g.beep(f.bad ? 160 : 690)
          return false
        }
        if (f.y >= 430 && !f.bad) streak = 0
        return f.y < 430
      })
    },
    draw() {
      box(0, 375, 360, 45, '#74cb73', 0)
      cat(pos, 354)
      label(
        g.t < fever
          ? '2倍！ 残り ' + (fever - g.t).toFixed(1) + '秒'
          : '連続 ' + streak + ' / 5　黒は −2',
        180,
        396,
        16,
      )
      items.forEach((f) => fish(f.x, f.y, f.bad))
    },
  }
}
function toast(g) {
  let start = null,
    mid = null
  return {
    bg: '#ffdab6',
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
        g.score =
          max(0, 500 - abs(round(elapsed * 100) - 1000)) +
          max(0, 500 - abs(round(mid * 100) - 500))
        g.finish(mid.toFixed(2) + '秒 ／ ' + elapsed.toFixed(2) + '秒')
      }
    },
    tick() {
      if (start !== null && g.t - start > 20) g.finish('焼きすぎちゃった！')
    },
    draw() {
      const elapsed = start === null ? 0 : g.t - start
      title(mid === null ? '5秒で裏返す' : '通算10秒で取り出す')
      label(elapsed < 3 ? elapsed.toFixed(2) : '？？？', 180, 103, 42)
      const y = start === null ? 147 : 207
      box(121, y, 118, 140, '#d2803c', 33)
      box(129, y + 8, 102, 130, '#ffe6a2', 28, 0)
      shine(180, y + 33, 1.9)
      box(73, 254, 214, 75, red, 20)
      dot(241, 291, 17, cream, 3)
      box(98, 284, 87, 9, ink)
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
    note = ms < 0 ? 'フライング！' : ms >= 1200 ? '時間切れ' : ms + ' ms'
    if (ms >= 0) g.score += max(0, 1000 - ms)
    wait = g.t + 1.1
    g.beep(ms < 0 ? 130 : 660)
  }
  return {
    bg: '#b3eaff',
    tap() {
      if (!wait) slice(round(1000 * (g.t - at)))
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
      if (go) box(0, 0, 360, 420, gold, 0, 0)
      title(n + Number(!wait) + ' / 3 回目')
      box(0, 276, 360, 144, '#ffe4a7', 0)
      dot(180, 225, 91, '#55c769', 4)
      for (const i of [-1, 1]) box(170 + i * 54, 167, 20, 115, '#148764', 10, 0)
      shine(180, 223, 2)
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
        go
          ? red
          : n > 0 && at - g.t < 0.95 && at - g.t > 0.57 && !wait
            ? pink
            : cream,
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
    flash = 0
  const showing = () => g.t < start + seq.length * 0.75
  return {
    bg: '#ffdfeb',
    limit: 90,
    tap(x, y) {
      const i = hit(cells, x, y, 135)
      if (i < 0 || showing()) return
      if (i !== seq[seq.length % 3 === 0 ? seq.length - index - 1 : index])
        return g.finish('注文と違うみたい！')
      g.beep(350 + 130 * i)
      last = i
      flash = g.t + 0.23
      if (++index === seq.length) {
        g.score = index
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
      label(index + ' / ' + seq.length, 180, 66, 16)
      const on =
        g.t < flash
          ? last
          : t >= 0 && t % 0.75 < 0.53
            ? seq[floor(t / 0.75)]
            : -1
      cells.forEach(([x, y], i) => {
        box(
          x - 66,
          y - 66,
          132,
          132,
          on === i ? gold : cream,
          20,
          on === i ? 5 : 2,
        )
        poly(
          [
            [x - 28, y],
            [x + 28, y],
            [x, y + 54],
          ],
          '#de9951',
        )
        dot(x, y - 12, on === i ? 49 : 38, palette[i], 3)
        shine(x, y - 14, 1.4)
        label(i + 1, x, y - 40, 15)
      })
    },
  }
}
function rice(g) {
  const cells = grid(3, 3, 70, 109, 110, 113)
  let where = -1,
    bad = false,
    special = false,
    next = 0
  return {
    limit: 15,
    bg: '#bef09d',
    tap(x, y) {
      if (where >= 0 && where === hit(cells, x, y, 100, 100)) {
        g.score = max(0, g.score + (bad ? -1 : special ? 3 : 1))
        g.beep(bad ? 120 : 740)
        where = -1
        next = g.t + 0.13
      }
    },
    tick() {
      if (g.t >= next) {
        where = g.int(9)
        bad = g.random() < 0.2
        special = !bad && g.int(5) === 0
        next = g.t + (special ? 0.42 : 0.86 - 0.03 * g.t)
      }
    },
    draw() {
      title('金は＋3　梅は−1', 31)
      cells.forEach(([x, y], i) => {
        dot(x, y + 16, 47, '#986143', 3, 25)
        if (i !== where) return
        if (bad) {
          dot(x, y - 1, 31, red, 3)
          label('×', x, y, 34, cream)
        } else {
          box(x - 33, y - 38, 66, 72, special ? gold : cream, 26)
          shine(x, y - 11, 1.2)
          box(x - 14, y + 9, 28, 25, '#235049', 4)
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
    note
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
    g.beep(player ? 660 : 380)
    phase = player ? 'cat' : 'you'
    note = (player ? 'あなた' : 'ねこ') + 'が' + count + '個取った！'
    wait = g.t + 0.9
    if (!n) {
      phase = 'done'
      const won = stage % 2 === 0 ? !player : player
      note = won ? 'あなたの勝ち！' : 'ねこの勝ち！'
      if (won) g.score++
      wait = g.t + 1.35
    }
  }
  return {
    bg: '#ffe6d6',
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
      cat(99, 98)
      label(stage % 2 === 0 ? '最後で負け' : '最後で勝ち', 222, 94, 18)
      for (let i = 0; i < n; i++) {
        const x = 43 + (i % 7) * 46,
          y = 161 + floor(i / 7) * 46
        dot(x, y, 21, [pink, cream, mint][i % 3], 2)
        shine(x, y, 0.76)
      }
      title(note, 300)
      buttons.forEach(([x, y], i) =>
        button(
          i + 1 + '個',
          x,
          y,
          94,
          60,
          phase === 'you' && i < n ? gold : '#e2d7cf',
        ),
      )
    },
  }
}
function coffee(g) {
  let path, cells, order, size, checkpoint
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
    // Random reflections of a complete serpentine path guarantee reachability.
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
    path = [order[0]]
    checkpoint = order[floor(order.length / 2)]
  }
  reset()
  return {
    limit: 80,
    bg: '#ffdcac',
    tap(x, y) {
      const i = hit(cells, x, y, 295 / size)
      if (y > 362 && path.length > 1) {
        path.pop()
        return
      }
      if (i < 0) return
      if (i === path.at(-2)) {
        path.pop()
        return
      }
      const last = path.at(-1)
      if (
        path.includes(i) ||
        abs((i % size) - (last % size)) +
          abs(floor(i / size) - floor(last / size)) !==
          1
      )
        return
      if (i === order.at(-1) && path.length !== cells.length - 1) return
      if (
        g.score > 0 &&
        (i === checkpoint) !== (path.length === floor(order.length / 2))
      )
        return
      path.push(i)
      g.beep(370 + path.length * 18)
      if (path.length === cells.length) {
        if (++g.score === 3) g.finish('コーヒー完成！')
        else reset()
      }
    },
    draw() {
      title(
        g.score === 0
          ? '豆をすべて通ってカップへ'
          : '星は' +
              floor(order.length / 2) +
              '歩目　今 ' +
              (path.length - 1) +
              '歩',
        28,
      )
      const w = 295 / size - 5
      cells.forEach(([x, y], i) =>
        box(x - w / 2, y - w / 2, w, w, path.includes(i) ? '#d8925b' : cream),
      )
      c.beginPath()
      path.forEach((i) => c.lineTo(...cells[i]))
      c.lineWidth = 9
      c.strokeStyle = ink
      c.stroke()
      cells.forEach(([x, y], i) => {
        if (i === path.at(-1)) {
          dot(x, y, 19, gold, 2)
          shine(x, y, 0.8)
        } else if (i === order.at(-1)) {
          dot(x + 15, y, 8, cream, 3)
          box(x - 16, y - 11, 32, 28, cream, 8)
          dot(x, y - 9, 15, '#80452f', 2, 5)
        } else if (g.score && i === checkpoint && !path.includes(i))
          label('★', x, y, 26, '#cb7813')
        else if (!path.includes(i)) {
          dot(x, y, 12, '#915339', 2, 16)
          label('∫', x, y, 24, cream)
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
    flawless = true
  return {
    limit: 60,
    bg: '#bfe8ff',
    tap(x, y) {
      const i = hit(cells, x, y, 320, 47)
      if (i <= 0) return
      if (cakes.slice(i).every((v, k) => v === i + k + 1)) flawless = false
      cakes.splice(0, i + 1, ...cakes.slice(0, i + 1).reverse())
      moves++
      g.beep(430 + i * 40)
      if (solved()) {
        g.score =
          (flawless ? 700 : 500) +
          max(0, 300 - moves * 10) +
          floor((60 - g.t) * 5)
        g.finish(moves + '手で完成！')
      }
    },
    draw() {
      title('上から 1 → 6 に整えよう')
      box(21, 353, 318, 18, cream)
      cakes.forEach((v, i) => {
        const y = cells[i][1],
          w = 62 + v * 39
        box(180 - w / 2, y - 19, w, 40, '#d97632', 17)
        box(180 - w / 2, y - 19, w, 30, '#ffd36a', 17)
        label(v, 180, y - 4, 20)
      })
      label(
        moves + ' 手　' + (flawless ? '整列キープ ＋200' : '整列ボーナスなし'),
        180,
        397,
        16,
      )
    },
  }
}
function bento(g) {
  const cells = grid(3, 3, 73, 153, 107, 94)
  let prices, target, selected, needed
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
    tap(x, y) {
      const i = hit(cells, x, y, 98, 88)
      if (i < 0) return
      if (selected.has(i)) selected.delete(i)
      else selected.add(i)
      g.beep()
      if (sum() === target && selected.size === needed) {
        g.score++
        g.beep(910)
        reset()
      }
    },
    draw() {
      title(
        '予算 ' + target + '円　' + selected.size + ' / ' + needed + '品',
        32,
      )
      label(
        '合計 ' + sum() + ' 円',
        180,
        76,
        25,
        sum() > target ? '#ac1c21' : ink,
      )
      cells.forEach(([x, y], i) => {
        box(x - 48, y - 43, 96, 86, selected.has(i) ? gold : cream)
        if (i % 3 === 0) fish(x - 3, y - 12, false)
        if (i % 3 === 1) {
          box(x - 27, y - 29, 54, 33, '#ffad46')
          shine(x, y - 15)
        }
        if (i % 3 === 2) {
          dot(x, y - 12, 20, red, 2)
          shine(x, y - 15)
        }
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
  let wide = 0
  function reset() {
    x = paddle
    y = 345
    vx = g.int(2) ? 127 : -127
    vy = -240
    launch = g.t + 0.72
  }
  reset()
  const move = (a) => (paddle = clamp(a, 42, 318))
  return {
    bg: '#ecdafa',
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
      const prev = y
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
      if (
        vy > 0 &&
        prev < 353 &&
        y >= 353 &&
        abs(x - paddle) < (g.t < wide ? 72 : 49)
      ) {
        vx = clamp((x - paddle) * 4.8, -235, 235)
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
        if (abs(prev - cells[i][1]) >= 21) vy *= -1
        else vx *= -1
        if (armor.delete(i)) {
          g.beep(185)
          return
        }
        if (i % 5 === 2) drops.push({ x: cells[i][0], y: cells[i][1] })
        gone.add(i)
        g.score++
        g.beep(600 + g.score * 9)
        if (gone.size === cells.length) g.finish('全消し成功！')
      }
    },
    draw() {
      label('残り ' + lives + ' 球', 180, 26)
      cells.forEach(([a, b], i) => {
        if (!gone.has(i)) {
          box(a - 25, b - 13, 50, 26, palette[floor(i / 6)], 7, 2)
          if (armor.has(i)) label('Ⅱ', a, b, 14)
        }
      })
      for (const d of drops) label('＋', d.x, d.y, 23)
      if (g.t < wide) box(paddle - 66, 359, 132, 14, mint)
      box(paddle - 42, 362, 84, 32, cream, 8)
      for (let i = -1; i <= 1; i++)
        box(paddle + i * 25 - 6, 364, 12, 28, red, 1, 0)
      box(paddle - 43, 360, 86, 9, cream)
      dot(x, y, 10, gold, 2)
      dot(x - 3, y - 3, 4, cream)
    },
  }
}
function candy(g) {
  const cells = grid(4, 4, 69, 116, 74)
  let board, diagonal
  function toggle(i) {
    for (let j = 0; j < 16; j++)
      if (
        diagonal
          ? i === j ||
            (abs((i % 4) - (j % 4)) === 1 &&
              abs(floor(i / 4) - floor(j / 4)) === 1)
          : abs((i % 4) - (j % 4)) + abs(floor(i / 4) - floor(j / 4)) <= 1
      )
        board[j] = !board[j]
  }
  function reset() {
    do {
      diagonal = g.score % 2 === 1
      board = Array(16).fill(false)
      g.shuffle(list(16, (i) => i))
        .slice(0, 2 + g.score)
        .forEach(toggle)
    } while (!board.some(Boolean))
  }
  reset()
  return {
    bg: '#bcebef',
    limit: 90,
    tap(x, y) {
      const i = hit(cells, x, y, 74)
      if (i < 0) return
      toggle(i)
      g.beep(630)
      if (!board.some(Boolean)) {
        if (++g.score === 5) g.finish('全5面クリア！')
        else reset()
      }
    },
    draw() {
      title('第' + (1 + g.score) + '面　全部消そう')
      cells.forEach(([x, y], i) => {
        box(x - 34, y - 34, 68, 68, board[i] ? cream : '#81c2c7')
        if (board[i]) {
          dot(x, y, 26, palette[i % 6], 2)
          dot(x - 7, y - 15, 6, cream)
          shine(x, y + 3)
        } else dot(x, y, 5, '#50959a')
      })
      label(diagonal ? '× 斜め4方向も反転' : '＋ 上下左右も反転', 180, 394, 16)
    },
  }
}
function cake(g) {
  let x,
    w,
    cut,
    wait = 0,
    n = 0,
    pts,
    berries
  function reset() {
    w = 172 + g.int(127)
    x = 18 + g.int(324 - w)
    berries = list(4, (i) => x + (w * (i + 0.25 + g.random() * 0.5)) / 4)
    wait = 0
  }
  reset()
  return {
    bg: '#ffdfe9',
    tap(a) {
      if (wait || a < x || a > x + w) return
      cut = a
      pts = round(100 - 200 * abs((a - x) / w - 0.5))
      n++
      g.score += pts
      g.beep(380 + pts * 4)
      wait = g.t + 1.25
    },
    tick(dt) {
      if (!wait && n >= 2) {
        const dx =
          clamp(x + dt * (42 + n * 14) * Math.cos(g.t * (n - 1)), 10, 350 - w) -
          x
        x += dx
        berries = berries.map((v) => v + dx)
      }
      if (wait && g.t >= wait) {
        if (n === 5) g.finish('5つ切れたよ！')
        else reset()
      }
    },
    draw() {
      title(wait ? '＋' + pts + ' 点' : n + 1 + ' / 5　半分の位置をタップ')
      dot(180, 295, 165, cream, 3, 35)
      box(x, 175, w, 120, '#ffce7a', 9)
      box(x, 223, w, 25, cream, 0, 1)
      box(x, 164, w, 33, cream, 10)
      berries.forEach((b) => {
        dot(b, 153, 14, red, 2, 19)
        dot(b, 137, 9, '#65ba61', 1, 4)
        dot(b - 5, 150, 3, cream)
      })
      shine(x + w * 0.24, 267, 1.2)
      shine(x + w * 0.78, 267, 1.2)
      if (wait) {
        box(cut - 2, 119, 4, 191, ink, 1, 0)
        const percent = round(((cut - x) / w) * 1000) / 10
        label(
          percent + '% ／ ' + (100 - percent).toFixed(1) + '%',
          180,
          372,
          21,
        )
      } else label('ここだ！と思ったらタップ', 180, 372)
    },
  }
}
export const games = {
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
