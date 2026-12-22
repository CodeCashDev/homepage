# CodeTas Homepage

CodeTasのコーポレートランディングページです。Web・モバイルアプリの開発および運用支援を紹介する、GitHub Pages向けの静的サイトです。

## ローカル確認

依存パッケージはありません。`index.html`をブラウザで開くか、任意のローカルHTTPサーバーを使用してください。

```bash
python3 -m http.server 8000
```

`http://localhost:8000` にアクセスします。

## 公開前の確認

- GitHubの `Settings > Pages` でデプロイ元を `main` / `root` に設定する
- 独自ドメインを利用する場合はPages設定とDNSレコードを設定する

## おやつゲーム部

[ゲーム一覧](https://www.codetas.com/games/) と各ゲームは静的ファイルです。配信に Node.js は不要です。更新時は Node.js 22.12 以降でリポジトリのルートから実行します。

```bash
node _games/build.mjs
node _games/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

- ゲーム名・説明・ヘルプは `_games/catalog.mjs`、共通 HTML は `_games/build.mjs`、ゲーム本体は `games/games.js`、描画は `games/paint.js` にあります。追加は末尾に行い、同じ番号で WebP を置きます。
- 生成した HTML と sitemap.xml もコミットしてください。フォントは M PLUS Rounded 1c ExtraBold の配信用サブセットです。追加した文字は収録されていない場合、端末のフォントで表示されます。
- 通常と日替わりモードの記録はブラウザに保存されます。日替わりの当日記録は別に保持し、全モードの最高点も更新します。サーバーでの順位集計はありません。
- GA4 はゲーム側の計測設定を許可した利用者のみ既存プロパティへ送信します。イベントは game_start、game_retry、game_end、share です。game_id と mode をイベントスコープのカスタムディメンションとして登録すると比較できます。新規開始と再挑戦の合計を分母に、終了数・再挑戦数を見ます。許可前の操作は遡って送信しません。
- 通常の配信では広告は無効です。設定は [運用手順](_games/launch.md) を参照してください。
