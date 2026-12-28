# CodeTas Homepage

CodeTasのゲーム開発スタジオサイトです。公開中の作品、ジャンプの操作感を比較できるデモ、ゲーム制作の流れとお問い合わせ先を紹介しています。日本語と英語に対応しています。旧サービス詳細は既存のURLで引き続き閲覧できます。

## ローカル確認

リポジトリのルートでローカルHTTPサーバーを起動します。

```bash
python3 -m http.server 8000
```

`http://localhost:8000` にアクセスします。

トップページの本文と英訳は `index.html`、切り替えとデモは `script.js` にあります。新作は `_games/catalog.mjs` に追加してください。ビルド時にトップの日本語・英語の件数表示と一覧を更新します。トップと一覧の新作スライドは `assets/showcase.js` と `assets/showcase.css` を共有しています。画像は ImageGen で制作しました。見出し・本文には Outfit と Noto Sans JP の配信用サブセットを使用しています。ライセンスは `assets/` に同梱しています。

## 公開前の確認

- GitHubの `Settings > Pages` でデプロイ元を `main` / `root` に設定する
- 独自ドメインを利用する場合はPages設定とDNSレコードを設定する

## スキマプレイ

[ゲーム一覧](https://www.codetas.com/games/) と各ゲームは静的ファイルです。配信に Node.js は不要です。更新時は Node.js 22.12 以降でリポジトリのルートから実行します。

```bash
node _games/build.mjs
node _games/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

- ゲーム名・説明・ヘルプは `_games/catalog.mjs`、共通 HTML は `_games/build.mjs`、ゲーム本体は `games/games.js`、描画は `games/paint.js` にあります。サムネイルは ImageGen で作成し、`games/covers/<id>.webp` に保存しています。`node _games/pixels.mjs` はネオンシフトの背景と自機の再生成に使います。
- 宵玉花火は `games/yoidama/` の model.js が判定、view.js が描画、sound.js が効果音を担当します。続きから遊ぶ際はブラウザに保存した入力を再生して盤面を復元します。日替わりの中断データは日本時間で当日のみ有効です。
- 生成した HTML と sitemap.xml もコミットしてください。フォントは Noto Sans JP と Noto Serif JP の配信用サブセットです。追加した文字は収録されていない場合、端末のフォントで表示されます。
- 通常と日替わりモードの記録はブラウザに保存されます。通常の最高点、日替わりの当日最高点は別に保持します。採点の変わった旧ルールの保存データは変更しません。サーバーでの順位集計はありません。
- GA4 はゲーム側の計測設定を許可した利用者のみ既存プロパティへ送信します。イベントは game_start、game_resume、game_retry、game_restart、game_end、share_intent、share、challenge_link、save_result、save_clip、challenge_start、select_game、sponsor_view、sponsor_contact、sponsor_click です。game_id と mode をイベントスコープのカスタムディメンションとして登録すると比較できます。game_end に対する game_retry（結果から再挑戦）と share_intent（1プレイで最初の共有操作）を比較します。中断中のやり直しは game_restart、共有リンク経由の新規プレイは challenge_start です。投稿の完了や相手の本人確認は行いません。許可前の操作は遡って送信しません。
- 通常の配信では広告は無効です。設定は [運用手順](_games/launch.md) を参照してください。

### 物理演算を使った3作品

共通のゲームと独立した「その言い訳、通る？」を一覧に掲載します。ゲーム本体と描画は `games/premiere/<id>.js` と `<id>-view.js` に分けています。効果音は `effects.js`、キーボード操作は `keys.js` を参照してください。

| 作品 | 遊び方 | キーボード操作 |
| --- | --- | --- |
| [終電ブレーキ](https://www.codetas.com/games/brake/) | ブレーキを左右に動かし、3駅の停車誤差とコーヒー残量で採点 | 左右キー、Shift で微調整、空白キーで次の駅へ |
| [限界引越し](https://www.codetas.com/games/haul/) | 軽トラに最大9個を積み、4か所の段差の手前で減速。届いた荷物の金額を競う | 左右キー、空白キーで落下、Z で回転、X でパス、Enter で出発、空白キーを長押しして減速 |
| [国宝防衛線](https://www.codetas.com/games/guard/) | 一筆で壁を描いて壺を守る。石を金の鈴に当てると加点 | 矢印と空白キーで描画、Backspace で消去、Enter で防衛開始 |

`_games/premiere-test.mjs` は `check.mjs` からも実行します。0cm停車、全品配達、5室無傷、スワイプの終点とキャンセル、再現検証、一覧・サイトマップの整合性を確認します。画面の確認には短い横画面、縦画面、PCを使い、ゲーム中の回転や中断、結果表示、X の下書き、画像と動画のQRコードを確認してください。

限界引越しは Planck 1.4.2（MIT、`games/vendor/planck-LICENSE.txt`）をブラウザ内で使用します。判定を60Hzで進め、積み荷が崩れるタイミングがブラウザによってずれないように、演算に使う三角関数を `angles.js` に統一しています。通常のサイト更新では再ビルド不要です。ライブラリを再生成する場合は、リポジトリ直下で次のコマンドを実行します。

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

3作品の `games/premiere/reel.js` は入力を再生して見せ場を抽出します。動画にはゲームの映像と有効にした効果音だけが入ります。端末のカメラやマイク、画面収録の権限は使いません。ブラウザの対応状況により、再生、MP4 または WebM の保存、端末の共有機能による動画の送信ができます。X の投稿画面には得点・結果・ハッシュタグと挑戦リンクを渡します。画像や動画の添付は投稿者が選びます。読み込みに使う素材は同一オリジンに置いてください。

### 記録の検算

`games/replay.js` が1秒120ステップで進行し、ベスト更新時と読み出し時に入力列からゲームの終了と得点を再現します。入力には順序・座標・個数・頻度の制限があります。日替わりでは日本時間の日付とゲームから決めた初期値を使います。判定と描画は分離し、描画側から乱数を消費しないでください。ルールの変更時は保存データのバージョンとテストを更新します。旧版の入力は legacy モードで再現します。3作品はルール6で指を離した座標も保持し、従来の作品はルール5を維持します。一覧が参照する記録は、データか日付が変わると再検算します。

この検証が防ぐのは保存値の単純な書き換えや壊れた記録の表示です。端末の時刻・改変されたアプリ・自動操作・外部の投稿内容を保証するものではありません。賞品付き企画や共有ランキングには別途、サーバーが発行する使い切りセッションと時間制限、サーバー側の再現検証を導入してください。

## TRI CLASH

iOS版の[公式サイト](https://www.codetas.com/tri-clash/)は `tri-clash/` 内の静的ページです。トップのバナーはルートの `index.html` にあり、スキマプレイの作品数には含めません。配信開始時は両方の配信状況を更新してください。

- サポートとプライバシーポリシーはゲーム側の `docs/ios-support.html` と `docs/ios-privacy.html`、利用規約は `scripts/legal_notices.gd` の `IOS_TERMS` と照合します。公開URLはそれぞれ `/tri-clash/support.html`、`/tri-clash/privacy.html`、`/tri-clash/terms.html` です。
- イラストと紋章はゲーム内の素材を使用しています。ロゴはゲーム側の `OrnateUI.logo()` を描画して書き出します。元画像だけでは宝石に紋章の色が反映されません。ロゴを差し替える際はシェア画像も更新してください。書体はしっぽり明朝B1、Zen Kaku Gothic Newのサブセットで、ライセンスは `tri-clash/art/` にあります。
- AdMob用の `app-ads.txt` はサイト直下に置きます。更新時は他のアプリの行を残してください。

## その言い訳、通る？

[ゲームページ](https://www.codetas.com/games/iiwake/)は独立した静的クライアントです。共通のゲーム一覧には `_games/catalog.mjs` の `standalone` から追加し、ページ本体はビルド時に上書きしません。件数は通常ゲームと独立ページを合わせます。`?daily=1` と `#daily` はいずれも今日のお題を開きます。

ひとりプレイと日替わりはブラウザで動作し、成績はこのドメイン内の保存データを参照します。対戦だけは `battle.js` の `roomHost` にある友達対戦ページを開きます。元の公開版を更新した場合は判定・出題データの同期を確認してください。
