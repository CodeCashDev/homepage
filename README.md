# CodeTas Homepage

CodeTasはWebサービスとゲームの開発スタジオです。トップでは運営中の「愚痴X」「ボドゲタウン」と、開発中の「TRI CLASH」を紹介します。Webサービス開発・ゲーム開発・Webサイト制作の相談を受け付けています。

## ローカル確認

リポジトリのルートでローカルHTTPサーバーを起動します。

```bash
python3 -m http.server 8000
```

`http://localhost:8000` にアクセスします。

## トップページ

- `index.html` に日本語の本文と `data-en` の英訳、`styles.css` にレイアウト、`script.js` に言語切り替え、拡大表示、問い合わせフォームの送信処理があります。言語設定は従来の `codetas-lang` に保存します。
- 問い合わせはフォームから直接送信できます。JavaScriptを無効にした場合もメールと画像へのリンクを利用できます。
- 自社プロダクトは `#works`、ゲーム開発は `#services`、開発の流れは `#process`、相談欄は `#contact` です。旧サービス詳細も既存のURLで引き続き閲覧できます。
- 掲載内容を変える際は日英の本文、検索・共有用の説明、構造化データ、サイトマップを確認してください。共有画像 `ogp.png` は下記の `_games/print.mjs` でトップから生成します。

### 問い合わせメール

フォームの送信先は `index.html` の `#inquiry` に指定したGoogle Apps Scriptのウェブアプリです。返信先と本文が必須で、名前は任意です。ログインは必要ありません。公開用の `/exec` URLに機密情報は含めません。

- 宛先は `support@codetas.com` 固定です。メールはデプロイしたCodeTasアカウントの `MailApp` から送信し、入力したアドレスは `Reply-To` と本文に使います。宛先、件名、送信元をフォームから変更できません。相談者への自動返信はありません。
- ブラウザはJSONを `text/plain` のPOSTで送り、Googleのリダイレクト後に `{"sent":true}` を読み取れたときだけ入力をクリアします。これはメール送信処理の成功を示します。配信エラーや迷惑メール判定は受信側で確認してください。タイムアウト時は自動再送しません。
- 本文・返信先はURL、アクセス解析イベント、ブラウザの永続ストレージ、スクリプトのログやプロパティに書き込みません。スクリプトは本文800文字、名前80文字、返信先254文字を上限に、項目・アドレス・非表示欄を検証します。
- 直近の送信試行時刻だけをスクリプトプロパティに記録し、全体で5分に10回、24時間に50回までとします。キャッシュにはハッシュをキーに、同一返信先の試行数（最終試行後1時間、最大5回）と同一内容の送信成功（5分間）を記録します。キャッシュは早期失効することがあります。制限中は直接のメールも案内できます。

**更新手順**

1. `node --test _contact/check.mjs` で [送信コード](_contact/src/inquiry.js) をGoogleサービスの代替実装で検証します。下記のブラウザテストもメールを送信しません。通常のローカルHTTPサーバーで手動送信すると実際にメールが届くので注意してください。
2. [Apps Script](https://script.google.com/home) の「CodeTas Web Contact」で `コード.gs` を `_contact/src/inquiry.js` と同じ内容にして保存します。「デプロイ」→「デプロイを管理」から既存のウェブアプリを編集し、新しいバージョンでデプロイします。GitHub PagesのデプロイではGoogle側のコードは更新されません。
3. 実行ユーザーは自分、アクセスできるユーザーは全員です。初回はメール送信を許可します。別のデプロイに移行した場合だけフォームの `action` をその `/exec` URLに変更します。`/dev` は公開に使いません。
4. ログインしていないブラウザで送信テストし、画面の応答と受信メールの宛先・返信先・日本語の本文を確認します。エラー時はGoogle側の「実行数」、デプロイのバージョン、メール送信枠を確認してください。戻す場合は同じデプロイで以前のバージョンを選びます。

## 公開前の確認

- GitHubの `Settings > Pages` でデプロイ元を `main` / `root` に設定する
- 独自ドメインを利用する場合はPages設定とDNSレコードを設定する

## スキマプレイ

[ゲーム一覧](https://www.codetas.com/games/) で公開しているのは次の2本です。

- [潮風ホームラン](https://www.codetas.com/games/shiokaze/) は打者を育て、8人の投手に挑むゲームです。
- [その言い訳、通る？](https://www.codetas.com/games/iiwake/) は手札の言葉でピンチを切り抜ける言葉遊びです。一覧の「今日のお題」はこのゲームの `#daily` を開きます。

`_games/catalog.mjs` の `published` が公開作品です。`_games/lobby.mjs` と `_games/build.mjs` が一覧、案内ページ、サイトマップを更新します。各作品の HTML と ES モジュールは静的ファイルです。トップの掲載内容はゲーム一覧から独立しています。

お気に入りと自己ベストはこのブラウザに保存されます。記録の単位はホームランの最長飛距離と、言い訳の連続成功回数です。一覧は得点だけを読み取ります。計測設定と広告については [運用手順](_games/launch.md) を参照してください。

### 更新と検証

Node.js 22.12 以降を使います。リポジトリのルートで実行し、生成した HTML、画像、フォント、サイトマップも差分に含めてください。

```bash
node _games/build.mjs
node _games/check.mjs
node --test _games/shiokaze/check.mjs
```

画像やブラウザの確認に使うツールは一時ディレクトリに入れます。`_games/print.mjs` はゲーム一覧の画像、トップの共有画像、TRI CLASHの縮小画像を再生成します。ブラウザテストでは読み込み先をローカルのファイルに切り替えます。実際のアクセス解析、メール送信、外部対戦サービスへの接続は行いません。

```bash
root="$PWD"
work="$(mktemp -d)"
(
  set -e
  cd "$work"
  npm install --no-save sharp@0.35.6 playwright@1.66.1 esbuild@0.28.2
  npx playwright install chromium webkit
  node "$root/_games/print.mjs"
  node "$root/_games/browser-test.mjs" chromium webkit
  node "$root/_games/shiokaze/build.mjs" shiokaze.html
  OFFLINE_FILE="$PWD/shiokaze.html" node "$root/_games/browser-test.mjs" chromium
)
```

`SCREEN_DIR` に既存のディレクトリを指定すると、画面とリプレイを保存します。オフライン版の作成は任意です。サイトとローカルファイルの保存領域は別なので、「メニュー」から書き出しと読み込みで引き継ぎます。

### 潮風ホームラン

- マウスで水色の芯を黄色い輪に合わせ、球が重なった瞬間にクリックします。矢印とスペースでも操作できます。スマホは狙った場所をタップするか、指で合わせて離します。縦長の画面では下の操作欄も使えます。Esc で一時停止します。
- 最初の3人には段階的に弱くなる照準補助があります。負けても育成ポイントは残ります。パワーは飛距離、ミートは芯の広さとタイミングの許容幅、選球眼は体感球速と予告時間に効きます。メニューから振り直せます。8人を攻略すると3アウト制のオールスターが開きます。
- `games/shiokaze/league.js` が投手と球種、`batting.js` が打撃と得点、`match.js` が進行、`career.js` が保存データの検証と育成を担当します。判定が出た時点で1球ごとに `codetas.shiokaze.v1` へ記録し、演出の再生や早送りでは再加算しません。
- GIF は `save.js` が試合中に保持した投球と照準から端末内で作ります。`games/vendor/gifenc.js` は gifenc 1.0.3 の `dist/gifenc.esm.js` からソースマップ参照を外したものです。MIT ライセンスを同じフォルダに同梱しています。

### 公開を終了した作品

旧27本と旧一覧の HTML は `_games/retired/` に保管しています。旧ゲームの JavaScript とテスト用ファイルは `_config.yml` で GitHub Pages から除外し、以前の個別 URL とアーカイブは 404 を返します。既存のブラウザの記録は削除しません。ローカルの簡易 HTTP サーバーは Pages の除外設定を適用しません。

`_games/check-pages.mjs` は一覧、トップ、サイトマップ、個別ページ、リンク先を確認します。`_games/check.mjs` はこの確認と従来の判定テストを実行します。旧作のブラウザテストは上と同じ一時ディレクトリから `node "$root/_games/retired-browser.mjs" chromium` で実行できます。[旧作の開発資料](_games/retired/README.md) を参照してください。

### 日本語フォント

通常のビルドは同梱の WOFF2 を使います。文字を増やすときは [Google Fonts の OFL ディレクトリ](https://github.com/google/fonts/tree/main/ofl) から次のファイルを作業用フォルダに用意します。

| 配布元のファイル | 作業用ファイル名 |
| --- | --- |
| `delagothicone/DelaGothicOne-Regular.ttf` | `dela.ttf` |
| `yujisyuku/YujiSyuku-Regular.ttf` | `yuji.ttf` |
| `yuseimagic/YuseiMagic-Regular.ttf` | `yusei.ttf` |
| `notosansjp/NotoSansJP[wght].ttf` | `noto.ttf` |

`fonttools[woff]==4.69.1` を入れた Python 環境で `python _games/fonts.py "$work"` を実行し、必要に応じて画像を再生成します。本文用の Noto Sans JP は既存の収録文字を維持します。ライセンスは `games/shorts/`、`games/art/`、`assets/` に同梱しています。

## TRI CLASH

iOS版の[公式サイト](https://www.codetas.com/tri-clash/)は `tri-clash/` 内の静的ページです。トップの紹介はルートの `index.html` にあり、スキマプレイの作品数には含めません。配信開始時は両方の配信状況を更新してください。

トップのゲーム画面は `assets/studio/` の `deck.webp`（デッキ編成）、`battle.webp`（対戦）、`puzzle.webp`（今日の一問）です。アプリの配信用スクリーンショットを603×1311に縮小しています。差し替え後は `_games/print.mjs` で `-small.webp` も再生成してください。

- サポートとプライバシーポリシーはゲーム側の `docs/ios-support.html` と `docs/ios-privacy.html`、利用規約は `scripts/legal_notices.gd` の `IOS_TERMS` と照合します。公開URLはそれぞれ `/tri-clash/support.html`、`/tri-clash/privacy.html`、`/tri-clash/terms.html` です。
- イラストと紋章はゲーム内の素材を使用しています。ロゴはゲーム側の `OrnateUI.logo()` を描画して書き出します。元画像だけでは宝石に紋章の色が反映されません。ロゴを差し替える際はシェア画像も更新してください。書体はしっぽり明朝B1、Zen Kaku Gothic Newのサブセットで、ライセンスは `tri-clash/art/` にあります。
- AdMob用の `app-ads.txt` はサイト直下に置きます。更新時は他のアプリの行を残してください。

## その言い訳、通る？

[ゲームページ](https://www.codetas.com/games/iiwake/)は独立した静的クライアントです。共通のゲーム一覧には `_games/catalog.mjs` の `standalone` から追加し、ページ本体はビルド時に上書きしません。`?daily=1` と `#daily` はいずれも今日のお題を開きます。

ひとりプレイと日替わりはブラウザで動作し、成績はこのドメイン内の保存データを参照します。対戦だけは `battle.js` の `roomHost` にある友達対戦ページを開きます。元の公開版を更新した場合は判定・出題データの同期を確認してください。
