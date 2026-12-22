import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from 'node:fs'
import catalog from './catalog.mjs'
import { prepareAds } from './ads.mjs'
const ad = prepareAds(JSON.parse(read('_games/ads.json', 'utf8')))
const base = 'https://www.codetas.com/games/',
  brand = 'おやつゲーム部'
const paths = {
  heart: 'M12 21 3.6 12.6C-3 5.5 6 0 12 6.7 18 0 27 5.5 20.4 12.6Z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  cup: 'M7 3h10v7a5 5 0 0 1-10 0zM7 5H2q0 7 5 7m10-7h5q0 7-5 7m-5 3v6m-4 0h8',
  play: 'M6 4 20 12 6 20z',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  pad: 'M7 5h10q4 0 5 10t-6 1H8q-7 9-6-1T7 5M6 11h4M8 9v4m7-2h.1m3-2h.1',
  back: 'M21 12H3m7-7-7 7 7 7',
  star: 'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',
}
const icon = (k) =>
  `<svg class="i ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const go = (slug, text) =>
  `<a class="primary" href="/games/${slug}/">${icon('play')}${text}</a>`
const logo = `<a class="logo" href="/games/"><img src="/games/art/logo.svg" width="50" height="50" alt=""><span>${brand}<small>by CodeTas</small></span></a>`
const card = ([id, name, cat]) => {
  const i = catalog.findIndex((item) => item[0] === id)
  return `<article data-id="${id}" data-kind="${cat}"><a href="/games/${id}/"><img src="/games/art/${i}.webp" alt="" width="378" height="250" ${i > 3 ? 'loading="lazy"' : ''}><div><small class="tag t${types.indexOf(cat)}">${cat}</small><h3>${name}</h3><small class="best"></small></div></a><button class="like" aria-label="${name}のお気に入りを切り替え" aria-pressed="false">${icon('heart')}</button></article>`
}
const types = [...new Set(catalog.map((g) => g[2]))],
  urls = []
function page(slug, title, desc, content, art = 'drive', game = null) {
  const url = base + slug,
    img = base + 'art/' + art + '.webp'
  urls.push(url)
  mkdirSync('games/' + slug, { recursive: true })
  write(
    'games/' + slug + 'index.html',
    `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | CodeTas</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><link rel="icon" href="/games/art/logo.svg">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:site_name" content="${brand}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#fffbef">
<link rel="preload" href="/games/art/rounded.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/games/style.css">
${game ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: game[1], description: desc, genre: game[2], playMode: 'SinglePlayer', url, image: img, gamePlatform: 'Web browser', inLanguage: 'ja', isAccessibleForFree: true })}</script>` : ''}
<script type="module" src="/games/ui.js"></script></head>
<body><header><div class="wrap">${logo}<nav>
<a href="/games/#list">${icon('grid')}<span>ゲーム一覧</span></a><a href="/games/#likes">${icon('heart')}<span>お気に入り</span></a>
<a href="/games/#records">${icon('cup')}<span>きろく</span></a>
<button id="sound" aria-label="効果音" aria-pressed="false">${icon('sound')}${icon('mute')}</button>
</nav></div></header>
<main class="wrap">${content}</main>
<footer><div class="wrap">${logo}<div><a href="/games/about/">運営・お問い合わせ</a><a href="/games/terms/">利用規約</a><a href="/games/privacy/">プライバシー</a><button id="settings">計測設定</button></div><a href="/">© CodeTas</a></div></footer>
<dialog id="prefs"><form method="dialog"><h2>アクセス解析の設定</h2><p>ゲームの改善に役立てるため、Google アナリティクスで閲覧やプレイの状況を計測してもいいですか？ 選択はこのブラウザに保存されます。</p><a href="/games/privacy/">プライバシーポリシー</a><div class="row"><button class="sub" value="no">許可しない</button><button class="primary" value="yes">許可する</button></div></form></dialog>
<noscript>遊ぶにはブラウザのJavaScriptを有効にしてください。</noscript>
</body></html>\n`,
  )
}
page(
  '',
  brand + '｜無料で遊べるブラウザゲーム',
  'スマホやPCからすぐに遊べる無料ミニゲーム集。プリン輸送株式会社、おすしタワーなど、登録不要でお楽しみください。',
  `
<section class="hero">
<img src="/games/art/drive.webp" width="1376" height="688" alt="ねこが運転する赤いトラックで海沿いを走るプリン" fetchpriority="high">
<div><b class="pick">${icon('star')} おすすめゲーム</b><h1>プリン輸送株式会社</h1><p>${catalog[0][3]}</p>${go('pudding', '今すぐあそぶ')}</div>
</section>
<section id="list"><div class="listHead"><h2>${icon('pad')}<span>ゲーム一覧</span> <small id="count">${catalog.length}本</small></h2><a class="daily" href="/games/pudding/?daily=1">${icon('star')}今日のチャレンジ →</a></div>
<div id="filters">${['すべて', ...types].map((t, i) => `<button aria-pressed="${!i}">${t}</button>`).join('')}</div>
<div class="grid">${catalog.map(card).join('')}</div>
<p id="empty" hidden></p><a class="sub" id="all" href="#list" hidden>ゲーム一覧に戻る</a>
</section>
<section class="note"><h2>おやつの時間に、ひと勝負。</h2><p>全${catalog.length}本が無料。登録もインストールもいりません。お気に入りとベスト記録は、このブラウザに残ります。今日のチャレンジでは、同じ日にみんなが同じ出題や配置に挑戦できます。お題は日本時間の午前0時に切り替わります。</p></section>${ad}`,
)
catalog.forEach((game, i) => {
  const [id, name, cat, desc, how, tip, q, a, unit] = game
  const related = catalog
    .filter((g) => g !== game)
    .sort((a, b) => Number(b[2] === cat) - Number(a[2] === cat))
    .slice(0, 4)
  page(
    id + '/',
    name + '｜' + brand,
    desc + ' ' + how,
    `
<div class="crumb"><a href="/games/#list">${icon('back')} 一覧に戻る</a><button class="daily" id="mode">今日のチャレンジ</button></div>
<div class="playpage">
<section id="machine" data-game="${id}" data-unit="${unit}">
<div class="hud"><span id="score">0${unit}</span><span id="time"></span><button id="pause" disabled>一時停止</button></div>
<div class="stage"><canvas width="720" height="840" aria-label="${name}のゲーム画面"></canvas>
<div class="panel" id="intro"><img src="/games/art/${i}.webp" alt=""><h1>${name}</h1><p>${how}</p><button class="primary" id="start">${icon('play')}スタート</button></div>
<div class="panel" id="paused" hidden><h2>ひとやすみ</h2><button class="primary" id="resume">つづける</button><button class="sub retry">やり直す</button></div>
<div class="panel" aria-live="polite" id="result" hidden><h2 id="message"></h2><strong id="total"></strong><span id="record"></span><div class="row"><button class="primary retry">もう一度</button><button class="sub" id="share">結果をシェア</button></div><a href="/games/${related[0][0]}/">次は「${related[0][1]}」→</a><button id="consent">アクセス解析へのご協力のお願い</button></div>
</div></section>
<section class="guide"><small class="tag t${types.indexOf(cat)}">${cat}</small><h2>${name}</h2><p>${desc}</p><h3>遊び方</h3><p>${how}</p><h3>高得点のコツ</h3><p>${tip}</p><details><summary>${q}</summary><p>${a}</p></details><p id="personal"></p></section></div>
<h2>ほかのゲーム</h2><div class="grid">${related.map(card).join('')}</div>`,
    i,
    game,
  )
})
for (const [id, title, body] of [
  [
    'about',
    '運営・お問い合わせ',
    '<p>おやつゲーム部は、<a href="/">CodeTas</a> が企画・開発・運営するブラウザゲーム集です。喫茶店で過ごすひと休みのように、短い時間で気分転換できる遊びを作っています。</p><h2>ゲームについてのご連絡</h2><p><a href="mailto:support@codetas.com?subject=おやつゲーム部">support@codetas.com</a> までご連絡ください。不具合の場合は、ゲーム名、機種、ブラウザ、発生したときの操作があると助かります。パスワードなどは送らないでください。</p>',
  ],
  [
    'terms',
    '利用規約',
    '<h2>遊び方と共有</h2><p>個人で無料で遊べます。スコアを共有する際は、ゲーム名とページへのリンクを添えてください。</p><h2>お願い</h2><p>イラストやプログラムの無断転載・再配布、運営を妨げるアクセスはご遠慮ください。ゲームの更新・終了に伴い、記録が利用できなくなる場合があります。記録に金銭的な価値はありません。</p><h2>使用フォント</h2><p>M PLUS Rounded 1c の一部を使用しています。<a href="/games/art/OFL.txt">SIL Open Font License</a></p>',
  ],
  [
    'privacy',
    'プライバシーポリシー',
    '<p>CodeTas が運営するおやつゲーム部（/games/ 以下）での情報の扱いです。</p><h2>ブラウザに保存する情報</h2><p>ベスト記録、お気に入り、音と計測の設定はブラウザのローカルストレージに保存します。サイトデータを消去すると記録も削除されます。共有はご自身の操作で行います。</p><h2>配信とアクセス解析</h2><p>ページの配信には <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub Pages</a> を使用し、配信元がIPアドレス等を扱います。許可を選んだ場合に限り、Google アナリティクスを読み込み、Cookie を使用して閲覧ページ、端末情報、ゲームの開始・終了・得点・共有操作などを Google に送信し、利用状況の把握とサービス改善に使います。下部の計測設定でいつでも変更できます。<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google による情報の利用</a></p><h2>お問い合わせ</h2><p>メールの情報はお問い合わせへの対応に利用します。連絡先は <a href="mailto:support@codetas.com">support@codetas.com</a> です。</p>',
  ],
])
  page(
    id + '/',
    title + '｜' + brand,
    brand + 'の' + title,
    `<section class="note info"><h1>${title}</h1>${body}${id === 'privacy' && ad ? '<h2>広告について</h2><p>一覧ページに Google AdSense の広告を掲載します。Google とパートナーは Cookie 等を使用し、当サイトや他サイトの閲覧情報に基づき広告を配信する場合があります。<a href="https://myadcenter.google.com/">広告設定</a> でパーソナライズを管理できます。<a href="https://policies.google.com/technologies/ads?hl=ja">Google の広告ポリシー</a></p>' : ''}<a href="/games/">ゲーム一覧に戻る</a></section>`,
  )
const xml = read('sitemap.xml', 'utf8').replace(
  /^[ \t]*<url><loc>https:\/\/www\.codetas\.com\/games\/[^<]*<\/loc><\/url>\n/gm,
  '',
)
write(
  'sitemap.xml',
  xml.replace(
    '</urlset>',
    urls.map((url) => '  <url><loc>' + url + '</loc></url>').join('\n') +
      '\n</urlset>',
  ),
)
