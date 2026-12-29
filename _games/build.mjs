import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { published } from './catalog.mjs'
import { logo, nav, shelf } from './lobby.mjs'
import { prepareAds, placement } from './ads.mjs'
const count = published.length
const ad = prepareAds(JSON.parse(read('_games/ads.json', 'utf8')))
const partner = placement(JSON.parse(read('_games/partner.json', 'utf8')))
const base = 'https://www.codetas.com/games/',
  brand = 'スキマプレイ'
// Keep the counts on the hand-authored home page in sync with the shelf.
const home = read('index.html', 'utf8')
const updated = home
  .replace(/全\d+作品/g, '全' + count + '作品')
  .replace(/(?:both|all \d+) games/g, (count === 2 ? 'both' : 'all ' + count) + ' games')
if (updated !== home) write('index.html', updated)
const urls = published.map(([id]) => base + id + '/')
const pitch =
  '<a class="sponsor" href="/games/partners/">広告掲載・ゲーム制作のご相談 ↗</a>'
function page(slug, title, desc, content) {
  const url = base + slug
  const img = base + 'social/portal.jpg?v=12'
  urls.push(url)
  mkdirSync('games/' + slug, { recursive: true })
  write(
    'games/' + slug + 'index.html',
    `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title} | CodeTas</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><link rel="icon" href="/games/art/pad.svg">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:site_name" content="${brand}"><meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}"><meta property="og:image" content="${img}"><meta property="og:image:alt" content="${title}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#fffcf4">
<link rel="preload" href="/games/art/jp.woff2?v=12" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/games/shorts/dela.woff2?v=12" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/showcase.css?v=7"><link rel="stylesheet" href="/games/shorts/type.css?v=12">
<link rel="stylesheet" href="/games/style.css?v=12"><link rel="stylesheet" href="/games/lobby.css?v=12">
<script type="module" src="/games/ui.js?v=12"></script></head>
<body class="${slug ? 'document' : 'catalog'}"><header><div class="wrap">${logo}${nav}</div></header>
<main class="wrap">${content}</main>
<footer><div class="wrap">${logo}<div><a href="/games/about/">運営・お問い合わせ</a><a href="/games/partners/">広告掲載</a><a href="/games/terms/">利用規約</a><a href="/games/privacy/">プライバシー</a><button id="settings" disabled>計測設定</button></div><a href="/">© CodeTas</a></div></footer>
<dialog id="prefs"><form method="dialog"><h2>アクセス解析の設定</h2><p>ゲームの改善に役立てるため、Google アナリティクスで閲覧やプレイの状況を計測してもいいですか？ 選択はこのブラウザに保存されます。</p><a href="/games/privacy/">プライバシーポリシー</a><div class="row"><button class="sub" value="no">許可しない</button><button class="primary" value="yes">許可する</button></div></form></dialog>
<noscript>遊ぶにはブラウザのJavaScriptを有効にしてください。</noscript>
</body></html>\n`,
  )
}
page(
  '',
  brand + '｜無料で遊べるブラウザゲーム',
  '潮風ホームランで打者を育てよう。その言い訳、通る？でピンチを切り抜けよう。登録不要の無料ブラウザゲーム。',
  `${shelf}
${partner}
<section class="note"><h2>スキマプレイについて</h2>
<p>登録もインストールもいらない、CodeTasの無料ブラウザゲームです。<br>お気に入りと自己ベストはこのブラウザに保存されます。<br>「その言い訳、通る？」の今日のお題は日本時間の午前0時に更新します。</p>
<button id="opt" hidden>プレイ状況の分析に協力する</button>${pitch}</section>${ad}`,
)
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
    '<h2>遊び方と共有</h2><p>個人で無料で遊べます。結果画像やプレイ動画はSNSなどで共有できます。「潮風ホームラン」のリプレイは端末に保存できます。「その言い訳、通る？」では今日のお題を友達と共有できます。</p><h2>お願い</h2><p>イラストやプログラムの無断転載・再配布、運営を妨げるアクセスはご遠慮ください。ゲームの更新・終了に伴い、記録が利用できなくなる場合があります。記録に金銭的な価値はありません。</p><h2>使用フォント</h2><p><a href="/games/shorts/dela-OFL.txt">Dela Gothic One</a>、<a href="/assets/outfit-OFL.txt">Outfit</a>、<a href="/games/art/OFL.txt">Noto Sans JP</a> の一部を使用しています。</p><h2>ライブラリ</h2><p>リプレイの保存には <a href="/games/vendor/gifenc-LICENSE.txt">gifenc</a> を使用しています。</p>',
  ],
  [
    'privacy',
    'プライバシーポリシー',
    '<p>CodeTas が運営するスキマプレイ（/games/ 以下）での情報の扱いです。</p><h2>ブラウザに保存する情報</h2><p>ベスト記録、お気に入り、音と計測の設定はブラウザのローカルストレージに保存します。サイトデータを消去すると記録も削除されます。結果画像やリプレイはブラウザ内で作成します。カメラやマイクは使いません。共有はご自身の操作で行います。</p><h2>「潮風ホームラン」について</h2><p>試合の進行、成績、打者の能力、獲得ポイントはブラウザに保存します。メニューからデータをファイルに書き出し、別の端末に移せます。読み込み処理はブラウザ内で行います。</p><h2>「その言い訳、通る？」について</h2><p>ひとりプレイと今日のお題の会話、手札、成績、試遊の集計はブラウザに保存します。設定からプレイデータをリセットできます。回答を運営に自動送信することはありません。友達対戦は別サイトで開き、対戦中の会話をサーバーに一時保存します。詳しくは<a href="https://uso-battle-r39x.auralblackbird32.chatgpt.site/privacy" rel="noreferrer">対戦サイトのプライバシーポリシー</a>をご覧ください。</p><h2>配信とアクセス解析</h2><p>ページの配信には <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub Pages</a> を使用し、配信元がIPアドレス等を扱います。許可を選んだ場合に限り、Google アナリティクスを読み込み、Cookie を使用して閲覧ページ、端末情報、一覧から選択されたゲーム、広告掲載の相談ページへの移動などを Google に送信し、利用状況の把握とサービス改善に使います。下部の計測設定でいつでも変更できます。<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google による情報の利用</a></p><h2>お問い合わせ</h2><p>メールの情報はお問い合わせへの対応に利用します。連絡先は <a href="mailto:support@codetas.com">support@codetas.com</a> です。</p>',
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
    urls.map((url) => '  <url><loc>' + url + '</loc></url>').join('\n') + '\n</urlset>',
  ),
)
