// Reuse the game's own fonts and the freshly captured covers for link previews.
import { writeFileSync } from 'node:fs'
export async function previews(p, sharp, dir) {
  await p.setViewportSize({ width: 1200, height: 630 })
  const catalog = {
    brake: ['終電ブレーキ', '長押しで発車、緑で離す。', '3駅連続、誤差0cmを狙え。'],
    haul: ['限界引越し', 'ソファの上に、本マグロ。', '軽トラに何個積める？'],
    guard: ['国宝防衛線', '指で引いた線が盾になる。', '石を弾いて壺を守れ。'],
  }
  await p.evaluate(() => document.fonts.ready)
  await p.addStyleTag({
    content: `
body{width:1200px;height:630px;position:relative;background:#0c0e12}
body>*{display:none}
body>#og{display:block;position:relative;overflow:hidden;width:1200px;height:630px;color:white}
#og *{line-height:1.1}
#og .tile{position:absolute;top:0;bottom:0;width:460px;z-index:1;transform:skew(-11deg);overflow:hidden}
#og .tile img{width:calc(100% + 126px);position:absolute;left:-63px;height:100%;transform:skew(11deg);object-fit:cover}
#og .tile:nth-child(1){left:-45px}
#og .tile:nth-child(1) img{object-position:48% 46%}
#og .tile:nth-child(2){left:421px;width:374px}
#og .tile:nth-child(2) img{object-position:55% 30%}
#og .tile:nth-child(3){left:801px;width:496px}
#og .tile:nth-child(3) img{object-position:58% 46%}
#og .overlay{position:absolute;inset:0;z-index:2;background:linear-gradient(0deg,#080d13 7%,#080d13bb 30%,transparent 65%)}
#og .stamp{display:flex;align-items:center;gap:20px;font-size:102px;letter-spacing:-.055em;font-weight:850;position:absolute;bottom:66px;left:66px;z-index:3}
#og .stamp img{width:136px;height:111px;object-fit:contain}
#og .subhead{position:absolute;right:68px;bottom:78px;z-index:3;text-align:right}
#og .subhead strong{display:block;font-size:33px;letter-spacing:.01em;font-weight:750;margin-bottom:13px}
#og .subhead span{color:#ff865d;font:600 24px outfit;letter-spacing:.075em}
#og .art{height:100%;width:100%;object-fit:cover;object-position:90% center;position:absolute;inset:0}
#og .mark{display:flex;align-items:center;position:absolute;top:58px;left:63px;font-size:35px;font-weight:850;letter-spacing:-.075em;gap:8px}
#og .mark img{width:54px;height:46px}
#og .mask{position:absolute;inset:0;background:linear-gradient(90deg,#0b1017fa,#0b1017d9 22%,#0b101700 74%),linear-gradient(0deg,#0b1017b0,transparent 40%)}
#og .title{position:absolute;top:228px;left:57px;font-size:89px;font-weight:900;text-shadow:0 3px 19px #10101580;letter-spacing:-.04em}
#og .desc{position:absolute;top:353px;left:66px;font-size:31px;font-weight:700;letter-spacing:.014em;line-height:1.58}
#og .code{position:absolute;bottom:53px;left:68px;color:#f7f8f9;font-size:20px;font-weight:600;letter-spacing:.11em;display:flex;gap:16px;align-items:center}
#og .code:before{content:'';display:block;width:30px;height:4px;background:#ff5738}
`,
  })
  for (const id of ['root', 'portal', 'brake', 'haul', 'guard']) {
    const root = id === 'root'
    const html = catalog[id]
      ? `<img class="art" src="/assets/${id}.webp"><div class="mask"></div><div class="mark"><img src="/games/art/logo.svg">スキマプレイ</div><h1 class="title">${catalog[id][0]}</h1><div class="desc">${catalog[id][1]}<br>${catalog[id][2]}</div><div class="code">CODETAS ORIGINAL</div>`
      : `<div class="tile"><img src="/games/covers/brake.webp"></div><div class="tile"><img src="/games/covers/haul.webp"></div><div class="tile"><img src="/games/covers/guard.webp"></div><div class="overlay"></div>
 <div class="stamp" style="font-size:${root ? 102 : 84}px"><img src="${root ? '/favicon.svg' : '/games/art/logo.svg'}">${root ? 'CodeTas' : 'スキマプレイ'}</div><div class="subhead"><strong>${root ? 'ゲーム開発スタジオ' : '登録不要ですぐ遊べる'}</strong><span>${root ? 'CODETAS.COM' : '無料ブラウザゲーム'}</span></div>`
    await p.evaluate(async (html) => {
      document.body.innerHTML = '<div id="og">' + html + '</div>'
      await Promise.all([...document.images].map((img) => img.decode()))
      await document.fonts.ready
    }, html)
    const shot = await p.screenshot()
    const filename = dir + (root ? 'ogp.png' : 'games/social/' + id + '.jpg')
    if (root) writeFileSync(filename, shot)
    else await sharp(shot).jpeg({ quality: 91, mozjpeg: true }).toFile(filename)
    console.log('Social preview', id)
  }
}
