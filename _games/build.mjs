import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from 'node:fs'
import catalog, { standalone } from './catalog.mjs'
import { prepareAds, placement } from './ads.mjs'
const ad = prepareAds(JSON.parse(read('_games/ads.json', 'utf8')))
const partner = placement(JSON.parse(read('_games/partner.json', 'utf8')))
const base = 'https://www.codetas.com/games/',
  brand = 'スキマプレイ'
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
const logo = `<a class="logo" href="/games/"><img src="/games/art/logo.svg?v=2" width="50" height="50" alt=""><span>${brand}</span></a>`
const card = ([id, name, , , , unit]) =>
  `<article data-id="${id}" data-unit="${unit}"><a href="/games/${id}/"><img src="/games/covers/${id}.webp?v=5" alt="" width="768" height="448"><div><h3>${name}</h3><small class="best" hidden></small></div></a><button class="like" aria-label="${name}のお気に入りを切り替え" aria-pressed="false">${icon('heart')}</button></article>`
// Standalone pages keep their own layout and game loop.
const gallery = [...standalone, ...catalog]
const urls = standalone.map(([id]) => base + id + '/')
const pitch =
  '<a class="sponsor" href="/games/partners/">広告掲載・ゲーム制作のご相談 ↗</a>'
function page(slug, title, desc, content, art = 'yoidama', game = null) {
  const url = base + slug,
    img = base + 'covers/' + art + '.webp?v=5'
  urls.push(url)
  mkdirSync('games/' + slug, { recursive: true })
  write(
    'games/' + slug + 'index.html',
    `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | CodeTas</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><link rel="icon" href="/games/art/logo.svg?v=2">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:site_name" content="${brand}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}"><meta property="og:image" content="${img}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#f7f8fc">
<link rel="preload" href="/games/art/jp.woff2?v=5" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/games/style.css?v=5">
${game ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: game[1], description: desc, genre: game[2], playMode: 'SinglePlayer', url, image: img, gamePlatform: 'Web browser', inLanguage: 'ja', isAccessibleForFree: true })}</script>` : ''}
<script type="module" src="/games/ui.js?v=5${slug ? "" : "-iiwake"}"></script></head>
<body><header><div class="wrap">${logo}<nav>
<a href="/games/#list">${icon('grid')}<span>ゲーム一覧</span></a><a href="/games/#likes">${icon('heart')}<span>お気に入り</span></a>
<a href="/games/#records">${icon('cup')}<span>自己ベスト</span></a>
<button id="sound" aria-label="効果音" aria-pressed="false">${icon('sound')}${icon('mute')}</button>
</nav></div></header>
<main class="wrap">${content}</main>
<footer><div class="wrap">${logo}<div><a href="/games/about/">運営・お問い合わせ</a><a href="/games/partners/">広告掲載</a><a href="/games/terms/">利用規約</a><a href="/games/privacy/">プライバシー</a><button id="settings">計測設定</button></div><a href="/">© CodeTas</a></div></footer>
<dialog id="prefs"><form method="dialog"><h2>アクセス解析の設定</h2><p>ゲームの改善に役立てるため、Google アナリティクスで閲覧やプレイの状況を計測してもいいですか？ 選択はこのブラウザに保存されます。</p><a href="/games/privacy/">プライバシーポリシー</a><div class="row"><button class="sub" value="no">許可しない</button><button class="primary" value="yes">許可する</button></div></form></dialog>
<noscript>遊ぶにはブラウザのJavaScriptを有効にしてください。</noscript>
</body></html>\n`,
  )
}
page(
  '',
  brand + '｜無料で遊べるブラウザゲーム',
  '登録不要で今すぐ遊べる無料のブラウザゲーム集。宵玉花火、ネオンシフトほか、スマホとPCに対応。',
  `
<section class="hero">
<img src="/games/covers/festival.webp" width="1536" height="1024" alt="夜空に弾ける花火と色とりどりの玉" fetchpriority="high">
<div><b class="pick"><i></i> 新作</b><h1>宵玉花火</h1><p>${catalog[0][3]}</p>${go('yoidama', '今すぐ遊ぶ')}</div>
</section>
<section id="list"><div class="listHead"><h2><span>ゲーム一覧</span> <small id="count">${gallery.length}</small></h2>
<a class="daily" href="/games/yoidama/?daily=1">${icon('star')}今日のチャレンジ</a></div>
<div class="grid">${gallery.map(card).join('')}</div>
<p id="empty" hidden></p><a class="sub" id="all" href="#list" hidden>一覧に戻る</a>
</section>
${partner}
<section class="note"><h2>スキマ時間に、ひと勝負。</h2><p>全${gallery.length}本が無料。登録もインストールも不要です。お気に入りと自己ベストはこのブラウザに保存されます。日替わりのチャレンジは日本時間の午前0時に更新します。</p><button id="opt" hidden>プレイ状況の分析に協力する</button>${pitch}</section>${ad}`,
)
const instructions = `<ol class="steps"><li>左右に動かし、離して落とします。タップだけでもOK。同じ玉を重ねると、ひと回り大きな玉に変わります。</li>
<li>左下で、次の玉と毎回一度だけ入れ替えられます。</li>
<li>合体で火薬が満ちたら「打ち上げる」を押し、玉をひとつ選択。同じ色が一斉に消えます。上部の得点を見て色を選ぶこともできます。左上のお題の色なら打ち上げ点が3倍。</li>
<li>最後の金色まで育てると自動で大輪が開き、5,000点のボーナス。連鎖中は合体点が最大5倍になります。</li>
<li>赤い線を2.5秒超えるか、100玉を使い切ると終了。一時停止から途中で得点を確定できます。上限は15分です。</li></ol>`
catalog.forEach((game, i) => {
  const [id, name, cat, desc, how, unit] = game
  const related = catalog
    .filter((g) => g !== game)
    .sort((a, b) => Number(b[2] === cat) - Number(a[2] === cat))
    .slice(0, 4)
  const next = catalog[(i + 1) % catalog.length]
  page(
    id + '/',
    name + '｜' + brand,
    desc + ' ' + how,
    `
<div class="crumb"><a href="/games/#list">${icon('back')} 一覧へ</a><button class="daily" id="mode">今日のチャレンジ</button></div>
<div class="playpage">
<section id="machine" data-game="${id}" data-unit="${unit}">
<div id="duel" hidden></div><div class="hud"><div>今回 <b id="score">0${unit}</b></div><div class="pb"><span class="pblabel">自己ベスト</span> <b id="personal">—</b></div><span id="time"></span>${id === 'yoidama' ? '<button id="chime" aria-label="効果音の切り替え" aria-pressed="false">' + icon('sound') + icon('mute') + '</button>' : ''}<button id="pause"  disabled aria-label="一時停止">Ⅱ</button></div>
<div class="stage"><canvas width="720" height="${id === 'yoidama' ? 1080 : 840}" aria-label="${name}のゲーム画面"></canvas>
${id === 'neon' ? '<img id="city" src="/games/art/city.png" hidden alt=""><img id="jet" src="/games/art/jet.png" hidden alt="">' : ''}
${
  id === 'yoidama'
    ? `<img id="river" alt="" hidden src="/games/yoidama/river.webp">
<div class="panel" id="intro">
<img class="poster" src="/games/covers/festival.webp" alt="">
<div class="introCopy"><small>よいだまはなび</small><h1>宵玉花火</h1>
<p>同じ色の玉を合わせて、大きく育てる。<br>火薬が満ちたら、好きな色を夜空へ。</p></div>
<button class="primary" id="start" disabled>${icon('play')}はじめる</button>
<button class="load" hidden id="continue">続きから遊ぶ</button>
<div class="bookRow"><button class="helpLink">遊び方</button><button class="bookLink"></button></div></div>`
    : `<div class="panel" id="intro"><img src="/games/covers/${id}.webp?v=5" alt=""><h1>${name}</h1><p>${how}</p><button class="primary" id="start" disabled>${icon('play')}スタート</button></div>`
}
<div class="panel" id="paused" hidden><h2>一時停止中</h2><button class="primary" id="resume">続ける</button>${id === 'yoidama' ? '<button id="bank" class="sub">ここまでの得点で終える</button>' : ''}${id === 'yoidama' ? '<button class="helpLink">遊び方</button>' : ''}<button class="sub retry">やり直す</button></div>
<div class="panel" aria-live="polite" id="result" hidden>
<h2 id="message"></h2>
<div class="result-scores"><div>今回の記録<strong id="total"></strong></div><div class="pb"><span class="pblabel">自己ベスト</span><strong id="high"></strong></div></div>
<div class="rank"><span id="record"></span><b id="badge"></b></div><p id="summary"></p>${id === 'yoidama' ? '<button class="bookLink"></button>' : ''}<button class="primary retry">もう一度遊ぶ</button><a class="share" id="share" target="_blank" rel="noopener noreferrer">X で結果をシェア</a>
<div id="tools"><button id="copy">挑戦リンクをコピー</button><button id="picture">結果画像を保存</button></div>
<input id="manual" readonly hidden aria-label="挑戦リンク">
<a class="next" href="/games/${next[0]}/">次のゲーム　${next[1]} →</a>
</div></div></section>
<section class="guide"><h2>${name}</h2><p>${desc}</p><h3>遊び方</h3>${id === 'yoidama' ? instructions : `<p>${how}</p>`}</section></div>
${id === 'yoidama' ? `<dialog id="album"><h2>花火帳</h2><p>「打ち上げる」で選んだ色を集めよう。最後の一つは、最大の玉を作ると開く特別な花火。</p><div id="shelf"></div><form method="dialog"><button class="primary">閉じる</button></form></dialog><dialog id="help"><h2>宵玉花火の遊び方</h2>${instructions}<form method="dialog"><button class="primary">閉じる</button></form></dialog>` : ''}
<h2>ほかのゲーム</h2><div class="grid">${related.map(card).join('')}</div>${pitch}`,
    id,
    game,
  )
})
for (const [id, title, body] of [
  [
    'partners',
    '広告掲載・ゲーム制作のご相談',
    '<p>スキマプレイでは、企業やブランドのキャンペーンに合わせたブラウザゲームの制作と、スポンサー掲載のご相談を受け付けています。</p><h2>日替わりチャレンジの協賛</h2><p>ゲーム一覧で協賛と明記し、ブランド名とキャンペーンへのリンクを掲載します。プレイエリアから離して配置します。</p><h2>オリジナルゲームの制作</h2><p>商品をモチーフにしたパズルや、イベント会場でQRコードから参加できるスコアチャレンジなど、目的と期間に応じてご提案します。</p><p>ご希望の内容、掲載時期、ご予算の目安をお知らせください。費用は個別にお見積もりします。</p><p><a id="lead" href="mailto:support@codetas.com?subject=スキマプレイの掲載・制作相談&amp;body=会社名・お名前%0A%0Aご相談内容%0A%0A希望時期%0A%0Aご予算%0A">support@codetas.com に相談する ↗</a></p>',
  ],

  [
    'about',
    '運営・お問い合わせ',
    '<p>スキマプレイは、<a href="/">CodeTas</a> が企画・開発・運営するブラウザゲーム集です。移動中や休み時間に、登録なしですぐ遊べるゲームを作っています。</p><h2>ゲームについてのご連絡</h2><p><a href="mailto:support@codetas.com?subject=スキマプレイ">support@codetas.com</a> までご連絡ください。不具合の場合は、ゲーム名、機種、ブラウザ、発生したときの操作があると助かります。パスワードなどは送らないでください。</p>',
  ],
  [
    'terms',
    '利用規約',
    '<h2>遊び方と共有</h2><p>個人で無料で遊べます。結果画像はSNSなどで共有できます。挑戦リンクや画像のQRコードを開くと、同じ初期条件で遊べます。目標の得点はリンクに記載された値で、公式記録ではありません。</p><h2>お願い</h2><p>イラストやプログラムの無断転載・再配布、運営を妨げるアクセスはご遠慮ください。ゲームの更新・終了に伴い、記録が利用できなくなる場合があります。記録に金銭的な価値はありません。</p><h2>使用フォント</h2><p>Noto Sans JP と <a href="/games/yoidama/OFL.txt">Noto Serif JP</a> の一部を使用しています。<a href="/games/art/OFL.txt">SIL Open Font License</a></p>',
  ],
  [
    'privacy',
    'プライバシーポリシー',
    '<p>CodeTas が運営するスキマプレイ（/games/ 以下）での情報の扱いです。</p><h2>ブラウザに保存する情報</h2><p>ベスト記録、その検算用と中断再開用のゲーム内の操作履歴、お気に入り、音と計測の設定はブラウザのローカルストレージに保存します。検算用の操作履歴はブラウザ内でのみ使用します。サイトデータを消去すると記録も削除されます。共有はご自身の操作で行います。挑戦リンクと結果画像のQRコードには、ゲームを再現するための初期値と目標の得点が含まれます。</p><h2>「その言い訳、通る？」について</h2><p>ひとりプレイと今日のお題の会話、手札、成績、試遊の集計はブラウザに保存します。設定からプレイデータをリセットできます。回答を運営に自動送信することはありません。友達対戦は別サイトで開き、対戦中の会話をサーバーに一時保存します。詳しくは<a href="https://uso-battle-r39x.auralblackbird32.chatgpt.site/privacy" rel="noreferrer">対戦サイトのプライバシーポリシー</a>をご覧ください。</p><h2>配信とアクセス解析</h2><p>ページの配信には <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub Pages</a> を使用し、配信元がIPアドレス等を扱います。許可を選んだ場合に限り、Google アナリティクスを読み込み、Cookie を使用して閲覧ページ、端末情報、ゲームの開始・終了・得点・共有操作などを Google に送信し、利用状況の把握とサービス改善に使います。下部の計測設定でいつでも変更できます。<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google による情報の利用</a></p><h2>お問い合わせ</h2><p>メールの情報はお問い合わせへの対応に利用します。連絡先は <a href="mailto:support@codetas.com">support@codetas.com</a> です。</p>',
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
