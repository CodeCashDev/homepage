import { published } from './catalog.mjs'

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  heart: 'M12 21 3.6 12.6C-3 5.5 6 0 12 6.7 18 0 27 5.5 20.4 12.6Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  cup: 'M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 5 7m10-7h5q0 7-5 7m-5 3v6m-4 0h8',
  play: 'M6 4 20 12 6 20z',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  star: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',
}
export const icon = (k) =>
  `<svg class="i icon-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
export const logo =
  '<a class="logo" href="/games/"><img src="/games/art/pad.svg" width="74" height="60" alt=""><span>スキマプレイ</span></a>'
export const nav = `<nav aria-label="メニュー">
  <a href="/games/" aria-label="ゲーム一覧">${icon('grid')}<span>ゲーム一覧</span></a>
  <a href="/games/#likes" aria-label="お気に入り">${icon('heart')}<span>お気に入り</span></a>
  <a href="/games/#records" aria-label="自己ベスト">${icon('cup')}<span>自己ベスト</span></a>
  <button id="sound" disabled aria-label="効果音" aria-pressed="false">${icon('sound')}${icon('mute')}</button>
</nav>`

const favorite = (name) =>
  `<button class="like" disabled aria-label="${name}のお気に入りを切り替え" aria-pressed="false">${icon('heart')}</button>`
function entry([id, name, , pitch, , unit]) {
  const link = '/games/' + id + '/'
  return `<article data-id="${id}" data-unit="${unit}">
    <a href="${link}" class="box-link">
      <h3 class="sr-only">${name}</h3>
      <div class="sleeve"><img src="/games/covers/${id}-title.webp" width="1100" height="650" alt=""></div>
      <p>${pitch}</p>
    </a>
    <div class="controls">
      <a class="play" href="${link}" aria-label="${name}をあそぶ">${icon('play')}あそぶ</a>
      ${favorite(name)}
    </div>
    <small class="best" hidden></small>
  </article>`
}
export const shelf = `<h1 class="sr-only">スキマプレイ　無料ブラウザゲーム</h1>
<section id="list">
  <div class="listHead"><h2>ゲーム一覧</h2><a class="daily" href="/games/iiwake/#daily" aria-label="その言い訳、通る？の今日のお題">${icon('star')}今日のお題${icon('arrow')}</a></div>
  <div class="lineup">${published.map(entry).join('')}</div>
  <p id="empty" role="status" hidden></p><a class="sub" id="all" hidden href="/games/">ゲーム一覧に戻る</a>
</section>`
