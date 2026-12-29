import { icon } from './retired-lobby.mjs'

export const firstMove = {
  duck: '浮き輪を狙って発射！ 飛んでいる間にもう一度押すとジャンプ。',
  daruma: 'だるまを選んで叩こう。青いだるまは大爆発！',
  gummy: '好きなグミを押して消そう。落ちて4つつながると連鎖！',
  neko: '長押しでねこを呼んで、指を離して撮影。顔が枠に収まる一瞬を狙おう。',
  ojigi: 'タップでおじぎ。3秒後のシャッターに合わせ、緑の角度を狙おう。',
  nigaoe: '3秒で顔を覚えて、パーツを置こう。置いたパーツは完成まで見えません。',
}
const arrows = '矢印で狙い、スペースで決定。R でやり直し。'
export const keyboardHelp = {
  duck: '矢印で狙い、スペースで発射・ジャンプ。R でやり直し。',
  daruma: arrows,
  gummy: arrows,
  neko: 'スペースを長押し。← → で位置を調整して、離すと撮影。',
  ojigi: 'スペースでおじぎ。続けて押すと、より深くおじぎします。',
  nigaoe: '矢印で位置を選び、スペースで置きます。Shift と矢印で微調整。',
}
export const instructions = {
  duck: [
    '銭湯からどこまで飛べる？',
    '浮き輪にカーソルを合わせてクリック。押したまま狙い直してもOK。',
    '落ちてきたら、どこでもクリックでジャンプ！ 浮き輪をくぐると加速します。',
    '天井と水面に当たると失速。跳ねる直前にもうひと押し！',
  ],
  daruma: [
    'ハンマー3発で全28体を吹き飛ばせ！',
    '狙っただるまをクリック。光った範囲をまとめて吹き飛ばします。',
    '青は花火！ 周りを巻き込んで爆発します。金の王様は倒すと350点追加。',
    '土台を崩して連発を狙おう。崩れている間も叩けます。全員倒すとボーナス！',
  ],
  gummy: [
    '5手でどこまで連鎖する？',
    '好きなグミをクリック。ひと粒でも、上下左右でつながった同じ色でも消せます。',
    '落ちたグミが同じ色で4つ以上つながると連鎖！ 2連鎖で得点が2倍、3連鎖で3倍に。',
    '狙ったときに星が光ると連鎖確定。連鎖中に押すと早送りします。',
  ],
  neko: [
    '今日のお客さまは、じっとしてくれない3匹。',
    '画面のどこでも長押し。おもちゃにつられて、ねこが近づいてきます。',
    '押したまま左右に動かして、顔を枠の真ん中へ。緑になったら離して撮影！ 長押ししすぎると自動でシャッターが切れます。',
    '顔の位置・大きさ・目の開き具合で1匹100点。3枚並べた証明写真を友達に送れます。',
  ],
  ojigi: [
    '社長に代わって、3件の不祥事をおわび。',
    'タップで会見開始。押すたびにおじぎが深くなり、待つと体が起き上がります。',
    '3秒後の撮影に合わせて、赤い針を緑の目印へ。勢い余って一回転すると、その会見は0点です。',
    '目標との差が2度以内なら100点。3件終わると、あなたの謝罪が新聞の一面に。',
  ],
  nigaoe: [
    '記憶だけで仕上げる、ちょっと変わった福笑い。',
    'お手本が見えるのは3秒だけ。目、鼻、口、ほくろの位置を覚えます。',
    '顔の上をタップして、画面の左の目から順番に配置。押したまま動かしてもOK。離すとパーツが隠れます。',
    '5つ置いたら完成。位置が近いほどそっくり度が上がります。お手本と並べて見比べよう。',
  ],
}

export function shortResult(id, next) {
  const other = {
    duck: '別のコース',
    daruma: '別の並び',
    gummy: '別のグミ',
    neko: '別のねこで',
    ojigi: '別の会見へ',
    nigaoe: '別の顔へ',
  }[id]
  return `<div class="panel" aria-live="polite" id="result" hidden>
    <h2 id="message"></h2>
    <button class="print" id="preview" aria-label="結果画像を拡大"><canvas id="print" width="1200" height="790"></canvas>${icon('zoom')}</button>
    <div class="totals"><b id="total"></b><div><span class="pblabel">自己ベスト</span> <strong id="high"></strong></div></div>
    <div class="rank"><span id="record"></span><b id="badge"></b></div>
    <div class="sr-only"><div id="breakdown"></div><p id="summary"></p></div>
    <div class="row rematch"><button class="primary retry">もう一度</button><button class="sub" id="another">${other}</button></div>
    <div id="tools">
      <div class="row"><button id="nativeShare" hidden>${icon('share')}共有</button><button id="copy">結果リンクをコピー</button></div>
      <div class="row links"><button id="picture">画像を保存</button>
      <a id="share" target="_blank" rel="noopener noreferrer">Xでシェア</a>
      <button id="clipOpen" hidden>${icon('clip')}<span>ハイライト</span></button></div>
    </div>
    <input id="manual" readonly hidden aria-label="結果リンク">
    <a class="next" href="/games/${next[0]}/">次のゲーム&#x3000;${next[1]} →</a>
  </div>`
}
export const lightbox = `<dialog id="artwork" aria-label="結果画像">
<form method="dialog"><button aria-label="閉じる">${icon('close')}</button></form>
<img alt="" width="1200" height="790">
</dialog>`
