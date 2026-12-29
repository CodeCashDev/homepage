import catalog, { standalone } from './catalog.mjs'
import { isShort, isArcade } from '../games/rules.js'

export const featured = catalog.filter(([id]) => isArcade(id))
const older = catalog.filter(([id]) => !isArcade(id))
export const archive = [...older.slice(0, 3), ...standalone, ...older.slice(3)]
export const count = featured.length + archive.length

const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  close: 'M5 5 19 19M19 5 5 19',
  restart: 'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  pause: 'M8 5v14M16 5v14',
  clip: 'M4 5h16v14H4zM10 9l5 3-5 3z',
  heart: 'M12 21 3.6 12.6C-3 5.5 6 0 12 6.7 18 0 27 5.5 20.4 12.6Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  archive: 'M2 4h20v5H2zM4 9v11h16V9M9 13h6',
  cup: 'M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 5 7m10-7h5q0 7-5 7m-5 3v6m-4 0h8',
  play: 'M6 4 20 12 6 20z',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  back: 'M21 12H3m7-7-7 7 7 7',
  star: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',
  share: 'M12 16V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3',
  zoom: 'M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0M15 15l6 6M7 10h6M10 7v6',
  clock: 'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M12 7v5l4 2',
}
export const icon = (k) =>
  `<svg class="i icon-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
export const logo =
  '<a class="logo" href="/games/"><img src="/games/art/pad.svg" width="74" height="60" alt=""><span>スキマプレイ</span></a>'
export const nav = `<nav aria-label="メニュー">
  <a href="/games/" aria-label="新作ゲーム">${icon('grid')}<span>新作ゲーム</span></a>
  <a href="/games/archive/" aria-label="アーカイブ">${icon('archive')}<span>アーカイブ</span></a>
  <a href="/games/archive/#likes" aria-label="お気に入り">${icon('heart')}<span>お気に入り</span></a>
  <a href="/games/archive/#records" aria-label="自己ベスト">${icon('cup')}<span>自己ベスト</span></a>
  <button id="sound" aria-label="効果音" aria-pressed="false">${icon('sound')}${icon('mute')}</button>
</nav>`

const favorite = (name) =>
  `<button class="like" aria-label="${name}のお気に入りを切り替え" aria-pressed="false">${icon('heart')}</button>`
const times = { duck: 15, daruma: 10, gummy: 15 }
const groups = {
  アクション: ['アクション'],
  パズル: ['パズル', '物理パズル'],
  タイミング: ['タイミング', '瞬発力'],
  '記憶・言葉': ['記憶', '言葉遊び'],
}
export const card = ([id, name, genre, , , unit], i, extra = false) => {
  const group = Object.keys(groups).find((key) => groups[key].includes(genre))
  return `<article data-id="${id}" data-unit="${unit}" data-group="${group}"${extra ? ' data-current hidden' : ''}>
  <a href="/games/${id}/"><div class="cover"><img src="/games/covers/${id}.webp?v=${isShort(id) ? 1 : 7}" alt="" width="800" height="500" loading="${!extra && i < 4 ? 'eager' : 'lazy'}"></div>
  <div class="meta"><h3>${name}</h3><small class="best" hidden></small></div></a>${favorite(name)}</article>`
}

function box([id, name, , pitch, , unit]) {
  return `<article data-id="${id}" data-unit="${unit}">
    <a href="/games/${id}/" class="box-link">
      <h3 class="sr-only">${name}</h3>
      <picture class="sleeve"><source media="(max-width:700px)" srcset="/games/shorts/${id}-wide.webp" width="1200" height="600">
      <img src="/games/shorts/${id}.webp" width="900" height="1000" alt=""></picture>
      <p>${pitch
        .split(/(?<=[、。])/)
        .map((part) => '<span>' + part + '</span>')
        .join('')}</p>
    </a>
    <div class="controls"><a class="play" href="/games/${id}/?play=1" aria-label="${name}をあそぶ">${icon('play')}あそぶ</a>
    <span class="duration">${icon('clock')}約${times[id]}秒</span>${favorite(name)}</div>
    <small class="best" hidden></small>
  </article>`
}
const invitation = `<a class="daily" href="/games/duck/?daily=1">${icon('star')}今日のチャレンジ${icon('arrow')}</a>`

export const shelf = `<h1 class="sr-only">スキマプレイ&#x3000;無料ブラウザゲーム</h1>
<section id="list" data-page="new"><div class="listHead"><h2>新作ゲーム</h2>${invitation}</div>
<div class="lineup">${featured.map(box).join('')}</div>
</section>
<a class="drawer" href="/games/archive/">
  <img src="/games/art/cartridges.svg" width="216" height="122" alt="">
  <div><strong>アーカイブ</strong><span>これまでの${archive.length}作品を遊ぶ</span></div>
  <span class="go">${icon('arrow')}</span>
</a>`
export const library = `<section id="list" data-page="archive">
<div class="listHead"><h1><span>アーカイブ</span> <small id="count">${archive.length}</small></h1>${invitation}</div>
<div class="groups" role="group" aria-label="ジャンル">${['すべて', ...Object.keys(groups)].map((key, i) => `<button aria-pressed="${i === 0}" data-group="${i === 0 ? '' : key}">${key}</button>`).join('')}</div>
<h2 class="sr-only">作品一覧</h2>
<div class="grid">
  ${featured.map((game, i) => card(game, i, true)).join('')}
  ${archive.map((game, i) => card(game, i)).join('')}
</div>
<p id="empty" role="status" hidden></p><a class="sub" id="all" href="/games/">新作ゲームを見る</a>
</section>`
