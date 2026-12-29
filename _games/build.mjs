import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import catalog, { standalone } from './catalog.mjs'
import {
  archive,
  card,
  count,
  featured,
  icon,
  library,
  logo,
  nav,
  shelf,
} from './lobby.mjs'
import * as shorts from './shorts-page.mjs'
import { fieldHeight } from '../games/shorts/pointer.js'
import { isShort, isArcade } from '../games/rules.js'
import { prepareAds, placement } from './ads.mjs'
const ad = prepareAds(JSON.parse(read('_games/ads.json', 'utf8')))
const partner = placement(JSON.parse(read('_games/partner.json', 'utf8')))
const base = 'https://www.codetas.com/games/',
  brand = 'スキマプレイ'
// Update just the two count labels on the bilingual, hand-authored home page.
const home = read('index.html', 'utf8')
const updated = home
  .replace(/全\d+作品/g, '全' + count + '作品')
  .replace(/All \d+ games/g, 'All ' + count + ' games')
if (updated !== home) write('index.html', updated)
const urls = standalone.map(([id]) => base + id + '/')
const pitch =
  '<a class="sponsor" href="/games/partners/">広告掲載・ゲーム制作のご相談 ↗</a>'
function page(slug, title, desc, content, art = 'haul', game = null) {
  const url = base + slug
  const social = !game
    ? slug === 'archive/'
      ? 'archive'
      : 'portal'
    : Object.hasOwn(releases, art)
      ? art
      : null
  const current = !!game && isShort(art)
  const img =
    base +
    (social ? 'social/' + social + '.jpg' : 'covers/' + art + '.webp') +
    (current || !game ? '?v=11' : '?v=7')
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
${social ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg">' : ''}
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#fffcf4">
<link rel="preload" href="/games/art/jp.woff2?v=11" as="font" type="font/woff2" crossorigin>
${game ? '<link rel="modulepreload" href="/games/engine.js?v=11"><link rel="modulepreload" href="/games/replay.js?v=11">' : ''}
${current ? `<link rel="modulepreload" href="/games/shorts/${art}-view.js">` : game && social ? `<link rel="modulepreload" href="/games/premiere/${art}-view.js?v=8"><link rel="preload" href="/games/premiere/${art}.webp?v=7" as="image"><link rel="preload" href="/assets/number.woff2" as="font" type="font/woff2" crossorigin>` : ''}
<link rel="preload" href="/games/shorts/dela.woff2?v=11" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/showcase.css?v=7"><link rel="stylesheet" href="/games/shorts/type.css?v=11">
<link rel="stylesheet" href="/games/style.css?v=11"><link rel="stylesheet" href="/games/lobby.css?v=11">
${current ? '<link rel="stylesheet" href="/games/shorts/page.css?v=11">' : ''}
${isArcade(art) ? '<link rel="stylesheet" href="/games/shorts/arcade.css">' : ''}
${game ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: game[1], description: desc, genre: game[2], playMode: 'SinglePlayer', url, image: img, gamePlatform: 'Web browser', inLanguage: 'ja', isAccessibleForFree: true })}</script>` : ''}
<script type="module" src="/games/ui.js?v=11"></script></head>
<body class="${isArcade(art) ? 'game short arcade' : current ? 'game short' : game ? 'game' : slug === 'archive/' ? 'catalog archive' : slug ? 'document' : 'catalog'}"><header><div class="wrap">${logo}${nav}</div></header>
<main class="wrap">${content}</main>
<footer><div class="wrap">${logo}<div><a href="/games/about/">運営・お問い合わせ</a><a href="/games/partners/">広告掲載</a><a href="/games/terms/">利用規約</a><a href="/games/privacy/">プライバシー</a><button id="settings">計測設定</button></div><a href="/">© CodeTas</a></div></footer>
<dialog id="prefs"><form method="dialog"><h2>アクセス解析の設定</h2><p>ゲームの改善に役立てるため、Google アナリティクスで閲覧やプレイの状況を計測してもいいですか？ 選択はこのブラウザに保存されます。</p><a href="/games/privacy/">プライバシーポリシー</a><div class="row"><button class="sub" value="no">許可しない</button><button class="primary" value="yes">許可する</button></div></form></dialog>
<noscript>遊ぶにはブラウザのJavaScriptを有効にしてください。</noscript>
</body></html>\n`,
  )
}
const firstMove = {
  ...shorts.firstMove,
  brake: '長押しで発車。白い針が緑の真ん中に来たら指を離そう。',
  haul: 'タップで荷物を落とそう。荷台から1個でも落ちたら終了！',
  guard: '指で線を引いて石を弾こう。壺に3回当たると割れてしまう。',
  yoidama: '同じ色の玉をねらって指を離そう。',
  neon: 'タップで上下を切り替えて、赤いゲートを避けよう。',
  pudding: 'コーンの手前でタップしてジャンプ。空中でもう1回跳べる！',
  sushi: '真下のおすしに重なる瞬間にタップ。はみ出すと小さくなるよ。',
  soda: '長押しで注いで、止まる位置の矢印が赤い線に来たら離そう。',
  donuts: '最初に番号を覚えて、同じ番号の2枚をタップ。',
  taiyaki: '左右に指を動かして、黒いたいやき以外をキャッチ。',
  toast: 'タップで開始。5秒で裏返し、10秒で取り出そう。',
  melon: '「いま！」が出たらタップ。おとりの合図に注意！',
  ice: '光った順にアイスをタップ。3個のときは逆の順番！',
  rice: '白と金のおむすびをタップ。赤い梅干しは見送ろう。',
  dango: '1〜3個ずつ交互に取ろう。最初の勝負は最後を取れば勝ち。',
  coffee: 'すべての豆をひと筆でなぞって、最後にカップへ。',
  pancake: '押した1枚とその上がひっくり返る。上から1〜6に並べよう。',
  bento: 'おかずをタップして、注文どおりの金額と品数にしよう。',
  popcorn: '指を左右に動かして球を打ち返し、ブロックを壊そう。',
  candy: 'タップで周りも一緒に反転。すべてのキャンディを消そう。',
  cake: 'ケーキの真ん中をタップ。左右ぴったり半分で100点。',
}
const keyboardHelp = {
  ...shorts.keyboardHelp,
  yoidama: '← → で狙い、スペースキーで落とす。S で入れ替え、F で打ち上げ。',
  neon: 'スペースキーで上下のレーンを切り替えます。',
  pudding: 'スペースキーでジャンプ。空中でもう一度押すと2段ジャンプ。',
  sushi: 'スペースキーでおすしを落とします。',
  soda: 'スペースキーを長押しして注ぎ、離すと止まります。',
  melon: '「いま！」でスペースキーを押します。',
  toast: 'スペースキーで開始、裏返し、取り出し。',
  taiyaki: '← → でねこを動かします。',
  popcorn: '← → でカップを動かします。',
  coffee: '矢印キーで隣のマスに移動。Backspace でひとつ戻ります。',
  dango: '1〜3 で取る数を選びます。',
  pancake: '1〜6 で上から何段返すか選びます。',
  bento: '1〜9 で選択。左上から右下の順です。',
  rice: '1〜9 で穴を選びます。左上から右下の順です。',
  ice: 'アイスに書かれた1〜4の番号を押します。',
  donuts: '矢印キーで移動し、スペースキーでカードをめくります。',
  candy: '矢印キーで移動し、スペースキーで反転。Backspace でその面をやり直します。',
  cake: '← → で位置を選び、スペースキーで切ります。Shift を押しながらで微調整。',

  brake: 'スペースキーを長押しして、緑の真ん中で離す。',
  haul: 'スペースキーで荷物を落とす。',
  guard: 'スペースキーか ↑ で上に、← → で左右に線を引く。',
}
const releases = {
  ...shorts.instructions,
  brake: [
    '3駅連続、誤差0cmで停車できる？',
    '画面のどこでも長押しすると発車。白い針が右へ動きます。',
    '針が緑の真ん中に来たら指を離します。中心に近いほど高得点。長押しで次の駅へ。',
    '1駅1,000点、合計3,000点満点。もう一度遊ぶと、前回離した位置がメーターに残ります。',
  ],
  haul: [
    '軽トラ1台に、どこまで積める？',
    '画面をタップすると荷物が落ちます。次からはクレーンが左右に動きます。',
    '落下先が緑になったらチャンス。中心に3回続けて置くと、ベルトで荷物を固定できます。',
    '軽トラに積んだ個数が記録に。1個でも落とすか、3分間積み続けると終了です。',
  ],
  guard: [
    '石の進路に、指で盾を描こう。',
    '石と壺の間に線を引くと、約1秒間だけ石を弾けます。描ける線は同時に2本まで。',
    '弾いた石は、ほかの石も弾きます。5個連続で守ると金の盾が現れ、しばらく自動でガード。',
    '15個弾くと真横からも石が飛んできます。縦に線を引いて防ごう。壺に3回当たるか、3分間守り切ると終了です。',
  ],
}
const clipDialog = `<dialog id="clip" aria-label="プレイのハイライト">
<form method="dialog"><div><h2>ハイライト</h2><button aria-label="閉じる">${icon('close')}</button></div></form>
<canvas id="clipScreen" width="720" height="1280"></canvas>
<p id="clipStatus" role="status"></p>
<div class="row"><button id="clipAgain" class="sub">もう一度再生</button><a id="saveClip" class="primary" hidden>動画を保存</a><button id="shareClip" class="primary" hidden>動画を共有</button></div>
</dialog>`
page(
  '',
  brand + '｜無料で遊べるブラウザゲーム',
  'ぶっとびアヒル、だるまドカン！、グミ大連鎖。クリックやタップで遊べる無料ブラウザゲーム。結果を画像や動画で友達に送ろう。',
  `${shelf}
${partner}
<section class="note"><h2>スキマプレイについて</h2>
<p>登録もインストールもいらない、CodeTasの無料ブラウザゲームです。<br>お気に入りと自己ベストはこのブラウザに保存されます。<br>今日のチャレンジは日本時間の午前0時に更新します。</p>
<button id="opt" hidden>プレイ状況の分析に協力する</button>${pitch}</section>${ad}`,
)
page(
  'archive/',
  'ゲームアーカイブ｜' + brand,
  'スキマプレイでこれまでに公開した' +
    archive.length +
    '作品。アクション、パズル、記憶ゲームを無料で遊べます。',
  library,
)
const instructions = `<ol class="steps"><li>左右に動かし、離して落とします。タップだけでもOK。同じ玉を重ねると、ひと回り大きな玉に変わります。</li>
<li>左下で、次の玉と毎回一度だけ入れ替えられます。</li>
<li>合体で火薬が満ちたら「打ち上げる」を押し、玉をひとつ選択。同じ色が一斉に消えます。上部の得点を見て色を選ぶこともできます。左上のお題の色なら打ち上げ点が3倍。</li>
<li>最後の金色まで育てると自動で大輪が開き、5,000点のボーナス。連鎖中は合体点が最大5倍になります。</li>
<li>赤い線を2.5秒超えるか、100玉を使い切ると終了。一時停止から途中で得点を確定できます。上限は15分です。</li></ol>`
catalog.forEach((game) => {
  const [id, name, cat, desc, how, unit] = game
  const feature = Object.hasOwn(releases, id)
  const tall = feature || id === 'yoidama'
  const current = isShort(id)
  const arcade = isArcade(id)
  const peers = arcade ? featured : archive
  const related = peers
    .filter((g) => g !== game)
    .sort((a, b) => Number(b[2] === cat) - Number(a[2] === cat))
    .slice(0, 4)
  const next = peers[(peers.indexOf(game) + 1) % peers.length]
  page(
    id + '/',
    name + '｜' + brand,
    desc + ' ' + how,
    `
<h1 class="sr-only">${name}</h1>
<div class="crumb"><a href="${arcade ? '/games/' : '/games/archive/'}">${icon('back')} ${arcade ? '新作一覧へ' : 'アーカイブへ'}</a><button class="daily" id="mode">今日のチャレンジ</button></div>
<div class="playpage">
<section id="machine" class="${tall ? 'tall' : ''}" data-state="intro" data-game="${id}" data-unit="${unit}">
<div id="duel" hidden></div>${current ? '' : `<div class="finish-heading"><img src="/games/covers/${id}.webp?v=7" alt=""><span>RESULT</span><b>${name}</b></div>`}
<div class="hud"><div><span>今回の記録</span> <b id="score">0${unit}</b></div><div class="pb"><span class="pblabel">自己ベスト</span> <b id="personal">—</b></div><span id="time"></span>${arcade ? '<button id="restart" aria-label="最初からやり直す" title="やり直す (R)" aria-keyshortcuts="R">' + icon('restart') + '</button>' : ''}${tall ? '<button id="chime" aria-label="効果音の切り替え" aria-pressed="false">' + icon('sound') + icon('mute') + '</button>' : ''}<button id="pause"  disabled aria-label="一時停止">${icon('pause')}</button></div>
<div class="stage"><canvas tabindex="0" width="720" height="${arcade ? 2 * fieldHeight : tall ? 1080 : 840}" aria-label="${name}のゲーム画面。${firstMove[id]}"></canvas>
${id === 'neon' ? '<img id="city" src="/games/art/city.png" hidden alt=""><img id="jet" src="/games/art/jet.png" hidden alt="">' : ''}
${
  id === 'yoidama'
    ? `<img id="river" alt="" hidden src="/games/yoidama/river.webp">
<div class="panel" id="intro">
<img class="poster" src="/games/covers/yoidama.webp?v=7" alt="">
<div class="introCopy"><small>よいだまはなび</small><h2 aria-hidden="true">宵玉花火</h2>
<p>同じ色の玉をねらって指を離そう。<br>重ねて育てたら、夜空に打ち上げ！</p></div>
<button class="primary" id="start" disabled>${icon('play')}<span>読み込み中…</span></button>
<button class="load" hidden id="continue">続きから遊ぶ</button>
<div class="bookRow"><button class="helpLink">遊び方</button><button class="bookLink"></button></div></div>`
    : `<div class="panel" id="intro">${current ? '<button class="print" id="received" hidden aria-label="届いた結果画像を拡大"><canvas width="1200" height="790"></canvas>' + icon('zoom') + '</button>' : ''}<img class="poster" src="/games/covers/${id}.webp?v=${current ? 1 : 7}" alt="" fetchpriority="high"><div class="introCopy"><h2 aria-hidden="true">${name}</h2><p>${firstMove[id]}</p></div><button class="primary" id="start" disabled>${icon('play')}<span>読み込み中…</span></button></div>`
}
<div class="panel" id="paused" hidden><h2>一時停止中</h2><button class="primary" id="resume">続ける</button>${id === 'yoidama' ? '<button id="bank" class="sub">ここまでの得点で終える</button>' : ''}${id === 'yoidama' ? '<button class="helpLink">遊び方</button>' : ''}<button class="sub retry">やり直す</button></div>
${
  current
    ? shorts.shortResult(id, next)
    : `<div class="panel" aria-live="polite" id="result" hidden>
<h2 id="message"></h2>
<div class="result-scores"><div>今回の記録<strong id="total"></strong></div><div class="pb"><span class="pblabel">自己ベスト</span><strong id="high"></strong></div></div>
<div class="rank"><span id="record"></span><b id="badge"></b></div>${feature ? '<div id="breakdown"></div>' : ''}<p id="summary"></p>${id === 'yoidama' ? '<button class="bookLink"></button>' : ''}<button class="primary retry">${feature ? '同じ条件でもう一度' : 'もう一度遊ぶ'}</button><a class="share" id="share" target="_blank" rel="noopener noreferrer">X で結果をシェア</a>
${feature ? '<button class="clipButton" id="clipOpen" hidden>' + icon('clip') + '<span>ハイライトを見る</span></button>' : ''}
<div id="tools"><button id="copy">挑戦リンクをコピー</button><button id="picture">結果画像を保存</button></div>
<input id="manual" readonly hidden aria-label="挑戦リンク">
<a class="next" href="/games/${next[0]}/">次のゲーム&#x3000;${next[1]} →</a>
</div>`
}</div>${arcade ? '<div id="hint"></div>' : ''}</section>
<section class="guide"><small aria-hidden="true">HOW TO PLAY</small><div class="guideTitle" aria-hidden="true">${name}</div><p>${feature ? releases[id][0] : desc}</p>
<h2>遊び方</h2>${
      feature
        ? `<ol class="steps">${releases[id]
            .slice(1)
            .map((t) => `<li>${t}</li>`)
            .join('')}</ol>`
        : id === 'yoidama'
          ? instructions
          : `<p>${how}</p>`
    }${keyboardHelp[id] ? `<details class="keys"><summary>キーボード操作</summary><p>${keyboardHelp[id]}</p></details>` : ''}</section></div>
${feature ? clipDialog : ''}${current ? shorts.lightbox : ''}
${id === 'yoidama' ? `<dialog id="album"><h2>花火帳</h2><p>「打ち上げる」で選んだ色を集めよう。最後の一つは、最大の玉を作ると開く特別な花火。</p><div id="shelf"></div><form method="dialog"><button class="primary">閉じる</button></form></dialog><dialog id="help"><h2>宵玉花火の遊び方</h2>${instructions}<form method="dialog"><button class="primary">閉じる</button></form></dialog>` : ''}
<h2 class="related">ほかのゲーム</h2><div class="grid">${related.map((item, i) => card(item, i)).join('')}</div>${pitch}`,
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
    '<h2>遊び方と共有</h2><p>個人で無料で遊べます。結果画像やプレイ動画はSNSなどで共有できます。挑戦リンクや画像・動画のQRコードを開くと、同じ初期条件で遊べます。目標の得点はリンクに記載された値で、公式記録ではありません。ぶっとびアヒル、だるまドカン！、グミ大連鎖、ねこの証明写真、謝りすぎ社長、うろおぼえ似顔絵では、共有リンクから送り手の結果も見ることができます。</p><h2>お願い</h2><p>イラストやプログラムの無断転載・再配布、運営を妨げるアクセスはご遠慮ください。ゲームの更新・終了に伴い、記録が利用できなくなる場合があります。記録に金銭的な価値はありません。</p><h2>使用フォント</h2><p><a href="/games/shorts/dela-OFL.txt">Dela Gothic One</a>、<a href="/games/shorts/yuji-OFL.txt">Yuji Syuku</a>、<a href="/games/shorts/yusei-OFL.txt">Yusei Magic</a>、<a href="/assets/outfit-OFL.txt">Outfit</a>、<a href="/assets/number-OFL.txt">Oswald</a>、Noto Sans JP と <a href="/games/yoidama/OFL.txt">Noto Serif JP</a> の一部を使用しています。<a href="/games/art/OFL.txt">SIL Open Font License</a></p>',
  ],
  [
    'privacy',
    'プライバシーポリシー',
    '<p>CodeTas が運営するスキマプレイ（/games/ 以下）での情報の扱いです。</p><h2>ブラウザに保存する情報</h2><p>ベスト記録、その検算用と中断再開用のゲーム内の操作履歴、お気に入り、音と計測の設定はブラウザのローカルストレージに保存します。検算用の操作履歴はブラウザ内でのみ使用します。サイトデータを消去すると記録も削除されます。結果画像やプレイ動画はブラウザ内で作成します。カメラやマイクは使いません。共有はご自身の操作で行います。挑戦リンクと結果画像・動画のQRコードには、ゲームを再現するための初期値と目標の得点が含まれます。ぶっとびアヒル、だるまドカン！、グミ大連鎖、ねこの証明写真、謝りすぎ社長、うろおぼえ似顔絵では、連鎖数や写真のポーズなど、結果の絵を再現する数値も共有リンクの末尾に含まれます。リンクを知っている人は結果を閲覧できます。操作履歴そのものは共有しません。</p><h2>「その言い訳、通る？」について</h2><p>ひとりプレイと今日のお題の会話、手札、成績、試遊の集計はブラウザに保存します。設定からプレイデータをリセットできます。回答を運営に自動送信することはありません。友達対戦は別サイトで開き、対戦中の会話をサーバーに一時保存します。詳しくは<a href="https://uso-battle-r39x.auralblackbird32.chatgpt.site/privacy" rel="noreferrer">対戦サイトのプライバシーポリシー</a>をご覧ください。</p><h2>配信とアクセス解析</h2><p>ページの配信には <a href="https://docs.github.com/ja/site-policy/privacy-policies/github-general-privacy-statement">GitHub Pages</a> を使用し、配信元がIPアドレス等を扱います。許可を選んだ場合に限り、Google アナリティクスを読み込み、Cookie を使用して閲覧ページ、端末情報、ゲームの開始・最初の操作までの大まかな秒数・終了・得点・共有操作などを Google に送信し、利用状況の把握とサービス改善に使います。下部の計測設定でいつでも変更できます。<a href="https://policies.google.com/technologies/partner-sites?hl=ja">Google による情報の利用</a></p><h2>お問い合わせ</h2><p>メールの情報はお問い合わせへの対応に利用します。連絡先は <a href="mailto:support@codetas.com">support@codetas.com</a> です。</p>',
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
