// Reuse the game's own fonts and the freshly captured covers for link previews.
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
  for (const id of Object.keys(catalog)) {
    const html = `<img class="art" src="/assets/${id}.webp"><div class="mask"></div><div class="mark"><img src="/games/art/logo.svg">スキマプレイ</div><h1 class="title">${catalog[id][0]}</h1><div class="desc">${catalog[id][1]}<br>${catalog[id][2]}</div><div class="code">CODETAS ORIGINAL</div>`
    await p.evaluate(async (html) => {
      document.body.innerHTML = '<div id="og">' + html + '</div>'
      await Promise.all([...document.images].map((img) => img.decode()))
      await document.fonts.ready
    }, html)
    const shot = await p.screenshot()
    const filename = dir + 'games/social/' + id + '.jpg'
    await sharp(shot).jpeg({ quality: 91, mozjpeg: true }).toFile(filename)
    console.log('Social preview', id)
  }
}
