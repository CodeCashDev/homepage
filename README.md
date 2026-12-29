# CodeTas Homepage

CodeTasのゲーム開発スタジオサイトです。公開中の作品、ジャンプの操作感を比較できるデモ、ゲーム制作の流れとお問い合わせ先を紹介しています。日本語と英語に対応しています。旧サービス詳細は既存のURLで引き続き閲覧できます。

## ローカル確認

リポジトリのルートでローカルHTTPサーバーを起動します。

```bash
python3 -m http.server 8000
```

`http://localhost:8000` にアクセスします。

トップの本文と英訳は `index.html`、言語切り替えとデモは `script.js` にあります。スタジオの新作スライドには `assets/showcase.js` と `assets/showcase.css` を使い、画面幅に応じて絵の構図を切り替えます。トップの掲載作品を入れ替えるときは、スライド、ピックアップ、OG の説明、構造化データを確認してください。日本語・英語の作品数はビルドで更新します。

## 公開前の確認

- GitHubの `Settings > Pages` でデプロイ元を `main` / `root` に設定する
- 独自ドメインを利用する場合はPages設定とDNSレコードを設定する

## スキマプレイ

[新作一覧](https://www.codetas.com/games/) に3本、[アーカイブ](https://www.codetas.com/games/archive/) に旧作25本があります。作品ごとの URL は変わりません。お気に入りと自己ベストは全28作品が対象で、旧一覧の `#likes` と `#records` からも開けます。

一覧と各ゲームは静的ファイルです。配信に Node.js は不要です。更新時は Node.js 22.12 以降でリポジトリのルートから実行します。

```bash
node _games/build.mjs
node _games/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

- 作品情報は `_games/catalog.mjs`、一覧とナビゲーションは `_games/lobby.mjs`、共通 HTML は `_games/build.mjs` にあります。新作の ID は `games/rules.js` の `releases` を参照します。独立作品は `standalone` に登録します。
- ゲームの登録は `games/games.js`、共通描画は `games/paint.js` にあります。`node _games/pixels.mjs` はネオンシフトの背景と自機の再生成に使います。
- 宵玉花火は `games/yoidama/` の model.js が判定、view.js が描画、sound.js が効果音を担当します。続きから遊ぶ際はブラウザに保存した入力を再生して盤面を復元します。日替わりの中断データは日本時間で当日のみ有効です。
- 生成した HTML と sitemap.xml、更新した画像・フォントもコミットしてください。
- 通常と日替わりモードの記録はブラウザに保存されます。通常の最高点、日替わりの当日最高点は別に保持します。採点の変わった旧ルールの保存データは変更しません。サーバーでの順位集計はありません。
- GA4 はゲーム側の計測設定を許可した利用者のみ既存プロパティへ送信します。イベントは game_start、game_first_action、game_resume、game_retry、game_restart、game_end、share_intent、share、challenge_link、save_result、save_clip、challenge_start、select_game、sponsor_view、sponsor_contact、sponsor_click です。game_id と mode をイベントスコープのカスタムディメンションとして登録すると比較できます。game_first_action は最初に操作するまでの時間帯（wait_band）を一度だけ記録します。game_end に対する game_retry（結果から再挑戦）と share_intent（1プレイで最初の共有操作）を比較します。プレイ中と中断中のやり直しは game_restart、共有リンク経由の新規プレイは challenge_start です。投稿の完了や相手の本人確認は行いません。許可前の操作は遡って送信しません。
- 通常の配信では広告は無効です。設定は [運用手順](_games/launch.md) を参照してください。

### プレイ画面とカバー

共通27作品はキーボードとポインターの両方で遊べます。各作品の案内は `_games/catalog.mjs` と `_games/build.mjs`、最初の一手でゲームを止める処理は `games/opening.js`、従来作品のキーボード操作は `games/classic-keys.js` と `games/engine.js` にあります。独立作品「その言い訳、通る？」は専用の画面、画像、保存処理を使います。

新作のキャラクターは `games/shorts/<id>-art.js` の絵をゲーム、サムネイル、共有画像で共用します。`_games/arcade-covers.js` の構図と `_games/shorts-covers.js` のタイトル組み・レイアウトを使い、`_games/print.mjs` は一覧用の WebP、スタジオ用の横長画像、各作品・一覧・アーカイブ・スタジオのリンクプレビューを生成します。

写真・似顔絵の3作品まで含めて書き出す場合は `print.mjs --all` を指定します。それ以外の旧作を撮り直す場合は、以下の `print.mjs` の前に `node "$root/_games/capture.mjs"` を実行します。末尾にゲーム ID を空白区切りで指定すると対象を絞れます。旧作の一部のプレイ用画像は `_games/sprites.mjs` で再生成できます。

```bash
root="$PWD"
work="$(mktemp -d)"
(
  set -e
  cd "$work"
  npm install --no-save sharp@0.35.6 playwright@1.66.1
  npx playwright install chromium webkit
  node "$root/_games/print.mjs"
  node "$root/_games/browser-test.mjs" chromium webkit
)
```

`_games/browser-test.mjs` は共通27作品を起動し、画面回転、操作待ち、計測同意、再挑戦、自己ベストと X のリンクを確認します。`_games/shorts-browser.mjs` で一覧、独立作品からの戻り先、写真・似顔絵の完走と結果画像の再現を調べます。`_games/arcade-browser.mjs` で新作のPCホバー、クリック、ドラッグ、場外キャンセル、キーボード、タッチ、結果保存・共有リンク・再挑戦を検証します。通信先と端末の共有機能はテスト内で置き換えます。`SCREEN_DIR` に既存のフォルダを指定すると、画面と結果画像を保存できます。

### 日本語フォント

通常のビルドは同梱の WOFF2 を使います。文字を増やすときは [Google Fonts の OFL ディレクトリ](https://github.com/google/fonts/tree/main/ofl) から次のファイルを作業用フォルダに用意します。

| 配布元のファイル | 作業用ファイル名 |
| --- | --- |
| `delagothicone/DelaGothicOne-Regular.ttf` | `dela.ttf` |
| `yujisyuku/YujiSyuku-Regular.ttf` | `yuji.ttf` |
| `yuseimagic/YuseiMagic-Regular.ttf` | `yusei.ttf` |
| `notosansjp/NotoSansJP[wght].ttf` | `noto.ttf` |

`fonttools[woff]==4.69.1` を入れた Python 環境で `python _games/fonts.py "$work"` を実行し、必要に応じて画像を再生成します。本文用の Noto Sans JP は既存の収録文字を維持します。ライセンスは `games/shorts/`、`games/art/`、`assets/` に同梱しています。

### 新作3本

一覧のサムネイルと「あそぶ」はどちらも直接プレイ画面を開きます。通常と日替わりは最初の入力まで盤面が止まり、友達の挑戦リンクは相手の結果を先に表示します。通常モードの「もう一度」は同じお題、隣のボタンは別のお題です。日替わりと挑戦リンクはお題が固定されます。

| 作品 | 遊び方 | キーボード操作 |
| --- | --- | --- |
| [ぶっとびアヒル](https://www.codetas.com/games/duck/) | 浮き輪を狙いクリックで発射。空中では押すとジャンプ。水面と天井を避け、輪をくぐって加速 | 矢印で照準、スペースで発射・ジャンプ |
| [だるまドカン！](https://www.codetas.com/games/daruma/) | 光る範囲を確認し、3発で28体の塔を崩す。青は花火、金は王様。空振りで手数を消費しない | 矢印でだるまを選びスペースで叩く |
| [グミ大連鎖](https://www.codetas.com/games/gummy/) | 隣り合う同色のグミを5手で消す。落下後に4つ以上つながると自動で連鎖。星が光ると連鎖確定 | 矢印で選択、スペースで消す・連鎖を早送り |

3本ともマウスを移動すると狙いが見えます。狙っている間は押したまま調整でき、画面の外で離すとキャンセルします。移動速度は判定に使いません。飛行中のジャンプと連鎖中の早送りだけは押した瞬間に反応します。R で同じ初期条件に戻り、Esc で一時停止します。

`games/shorts/pointer.js` に共通の入力処理、`_games/arcade-test.mjs` にクリックとドラッグの比較、場外操作、連鎖の予測、記録の再現テストがあります。盤面は論理サイズ360×384で、得点やボタンを含むページの寸法から独立しています。

### アーカイブの写真・似顔絵

| 作品 | 遊び方 | キーボード操作 |
| --- | --- | --- |
| [ねこの証明写真](https://www.codetas.com/games/neko/) | 長押しでねこを呼び、左右に位置を調整して離す。3匹の証明写真を並べて採点 | スペースを長押ししながら ← →、離すと撮影 |
| [謝りすぎ社長](https://www.codetas.com/games/ojigi/) | タップでおじぎ。3秒後の角度を合わせる。回転するとその会見は0点。3件で号外が出る | スペースでおじぎ |
| [うろおぼえ似顔絵](https://www.codetas.com/games/nigaoe/) | お手本を3秒見てから、顔に5つのパーツを配置。置いたパーツは仕上げまで隠れる | 矢印で移動、Shift と矢印で微調整、スペースで配置 |

上記6本の判定と描画は `games/shorts/<id>.js` と `<id>-view.js`、遊び方と結果画面は `_games/shorts-page.mjs` にあります。`_games/shorts-test.mjs` は成功・失敗・中断・日替わり・再生と、共有リンクから描く絵を検証します。

### アーカイブのアクション・物理パズル

ゲーム本体と描画は `games/premiere/<id>.js` と `<id>-view.js` に分けています。効果音は `effects.js`、キーボード操作は `keys.js` にあります。再挑戦では同じ条件を使い、通常モードを開き直すと新しい条件になります。

| 作品 | 遊び方 | キーボード操作 |
| --- | --- | --- |
| [終電ブレーキ](https://www.codetas.com/games/brake/) | 長押しで発車、針が緑の中央に来たら離す。3駅で3,000点満点。再挑戦では前回の停止位置を表示 | スペースを押して離す |
| [限界引越し](https://www.codetas.com/games/haul/) | 荷物をタップで軽トラに落とす。中心に3個続けて積むと固定。1個落ちるか3分経つまでの積載数を競う | スペースで落とす |
| [国宝防衛線](https://www.codetas.com/games/guard/) | 指で石の進路を横切って弾く。5連続で金の盾が発動。15個を超えたら真横も警戒し、壺に3回当たると終了 | ↑ またはスペースで上、← → で左右を守る |

`node _games/check.mjs` は `_games/premiere-test.mjs` も実行します。3駅連続の0cm停車、荷物の固定、盾の寿命と連続防御、短いスワイプ、再生と記録の互換性、一覧・サイトマップを確認します。ブラウザでは縦・横の短い画面とPCを使い、画面回転、中断、結果表示、再挑戦、X の下書き、結果画像と動画のQRコードも確認してください。

だるまドカン！と限界引越しは Planck 1.4.2（MIT、`games/vendor/planck-LICENSE.txt`）をブラウザ内で使用します。判定を60Hzで進め、だるまや積み荷が崩れるタイミングがブラウザによってずれないように、演算に使う三角関数を `angles.js` に統一しています。通常のサイト更新では再ビルド不要です。ライブラリを再生成する場合は、リポジトリ直下で次のコマンドを実行します。

```bash
root="$PWD"
work="$(mktemp -d)"
(
  cd "$work" || exit
  npm install --no-save planck@1.4.2 esbuild@0.28.2
  node "$root/_games/physics.mjs"
)
node _games/check.mjs
```

### 挑戦リンクと結果画像

`games/challenge.js` で星の目標、初期値と目標得点のURL、保存用の結果画像を生成します。QRコードの描画には qrcode-generator 2.0.4 のブラウザ用モジュール（MIT、`games/vendor/`）を使用しています。画像作成時だけ読み込み、すべて端末内で生成します。通常の共有リンクは直近の同じ初期値の挑戦記録と比較します。当日の日替わりと同じ初期値なら日替わりとして扱い、日付が変わった後も挑戦モードで同じ初期値を使えます。共有の目標値は記録の検算や自己ベストの更新には使いません。

新作3本と写真・似顔絵の3本は `games/shorts/prints.js` が、飛距離・撃破数・連鎖数やポーズ・配置を6バイトまたは10バイトで `#p=` に格納します。受け手のブラウザ内で結果の絵を描き、保存記録には加えません。長さ・値の範囲・再計算した点数が合わなければ絵を表示しません。SNS のカードは静的な表紙です。プレイ結果を投稿に直接載せたい場合は、保存した画像や動画を添付してください。

新作と上記の旧作の計9本では `games/premiere/reel.js` が入力を再生して見せ場を抽出します。動画にはゲームの映像と有効にした効果音だけが入ります。端末のカメラやマイク、画面収録の権限は使いません。ブラウザの対応状況により、再生、MP4 または WebM の保存、端末の共有機能による動画の送信ができます。X の投稿画面には得点・結果・ハッシュタグと挑戦リンクを渡します。画像や動画の添付は投稿者が選びます。読み込みに使う素材は同一オリジンに置いてください。

### 記録の検算

`games/replay.js` が1秒120ステップで進行し、ベスト更新時と読み出し時に入力列からゲームの終了と得点を再現します。入力には順序・座標・個数・頻度の制限があります。日替わりでは日本時間の日付とゲームから決めた初期値を使います。判定と描画は分離し、描画側から乱数を消費しないでください。ルールの変更時は保存データのバージョンとテストを更新します。旧版の入力は legacy モードで再現します。新作3本はルール1を使います。終電と引越しはルール7、国宝はルール8を使い、ルール6の保存値を残したまま通常・日替わり・挑戦の各記録を分けます。ルール6の旧リンクは通常プレイで開きます。国宝のルール7の記録は当時の石の軌道で検算し、同じ記録欄で扱います。旧リンクでも目標の個数を引き継ぎ、挑戦時は現行ルールで遊びます。従来の18作品はルール5を維持します。保存キーは `games/rules.js` の recordKey で決まります。一覧が参照する記録は、データか日付が変わると再検算します。

この検証が防ぐのは保存値の単純な書き換えや壊れた記録の表示です。端末の時刻・改変されたアプリ・自動操作・外部の投稿内容を保証するものではありません。賞品付き企画や共有ランキングには別途、サーバーが発行する使い切りセッションと時間制限、サーバー側の再現検証を導入してください。

## TRI CLASH

iOS版の[公式サイト](https://www.codetas.com/tri-clash/)は `tri-clash/` 内の静的ページです。トップのバナーはルートの `index.html` にあり、スキマプレイの作品数には含めません。配信開始時は両方の配信状況を更新してください。

- サポートとプライバシーポリシーはゲーム側の `docs/ios-support.html` と `docs/ios-privacy.html`、利用規約は `scripts/legal_notices.gd` の `IOS_TERMS` と照合します。公開URLはそれぞれ `/tri-clash/support.html`、`/tri-clash/privacy.html`、`/tri-clash/terms.html` です。
- イラストと紋章はゲーム内の素材を使用しています。ロゴはゲーム側の `OrnateUI.logo()` を描画して書き出します。元画像だけでは宝石に紋章の色が反映されません。ロゴを差し替える際はシェア画像も更新してください。書体はしっぽり明朝B1、Zen Kaku Gothic Newのサブセットで、ライセンスは `tri-clash/art/` にあります。
- AdMob用の `app-ads.txt` はサイト直下に置きます。更新時は他のアプリの行を残してください。

## その言い訳、通る？

[ゲームページ](https://www.codetas.com/games/iiwake/)は独立した静的クライアントです。共通のゲーム一覧には `_games/catalog.mjs` の `standalone` から追加し、ページ本体はビルド時に上書きしません。件数は通常ゲームと独立ページを合わせます。`?daily=1` と `#daily` はいずれも今日のお題を開きます。

ひとりプレイと日替わりはブラウザで動作し、成績はこのドメイン内の保存データを参照します。対戦だけは `battle.js` の `roomHost` にある友達対戦ページを開きます。元の公開版を更新した場合は判定・出題データの同期を確認してください。
