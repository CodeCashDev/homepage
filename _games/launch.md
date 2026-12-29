# スキマプレイの公開後の運用

## 直接協賛と制作相談

[問い合わせ窓口](https://www.codetas.com/games/partners/) から CodeTas の既存の窓口で相談を受けます。掲載面、期間、料金、リンク先、表記を合意してから `_games/partner.json` に企業名 name、HTTPS の url、掲載開始 start と終了 end を設定します。日付は YYYY-MM-DD で、両端を含む日本時間です。未契約時は4項目を空文字のままにします。生成・公開後、一覧下部に広告表示が出ます。外部リンクに sponsored を設定し、ゲーム操作中には表示しません。

計測の許可があるユーザーについて、sponsor_view は掲載相談へのリンク操作、sponsor_contact はメール起動リンクの操作、sponsor_click は掲載中の広告リンク操作を表します。実際の問い合わせや成約数は別に集計してください。

## 広告の審査と配信

1. [AdSense](https://adsense.google.com/) のサイト画面で所有するドメイン codetas.com を追加します。アカウント所有者が規約や受取人情報を確認してください。既に登録されている場合は審査状況を確認します。
2. `_games/ads.json` の publisher にそのアカウントの ca-pub- と16桁の数字を設定します。その他の項目は初期値のままにします。リポジトリのルートで `node _games/build.mjs` を実行し、index.html の確認用メタタグ、ads.txt、設定の差分をレビューして main に反映します。アカウントのパスワードや API キーは不要です。
3. https://codetas.com/ads.txt と https://www.codetas.com/ のメタタグを確認し、管理画面で所有権確認と審査を進めます。この段階で広告リクエストは送信されません。
4. サイトの承認後、一覧用のレスポンシブなディスプレイ広告を1枠作り、catalogSlot に10桁の広告ユニット ID を文字列で入れ、approved を true にします。自動広告はオフのままにし、ゲーム画面や企業サイトへの自動挿入を避けます。
5. 配信地域、対象年齢、プライバシー表示、必要な同意管理とホスティング条件を確認します。Google 認定 CMP が必要な地域では管理画面等で設定して動作を検証します。ゲームのアクセス解析の許諾は広告の同意管理とは別です。確認後に consentReady を true にして再生成・公開します。このフラグは CMP を導入する機能ではありません。
6. 配置はゲーム一覧の説明下のみです。個別のゲームには広告を配置しません。配信を停止するときは approved を false にして再生成・公開します。自分で広告をクリックしないでください。

[サイト審査](https://support.google.com/adsense/answer/12131223?hl=ja) ／ [ads.txt](https://support.google.com/adsense/answer/12171612?hl=ja) ／ [ゲームと広告の配置](https://support.google.com/adsense/answer/2768340?hl=ja) ／ [Google の同意管理要件](https://support.google.com/adsense/answer/13554116?hl=ja) ／ [GitHub Pages の利用制限](https://docs.github.com/ja/pages/getting-started-with-github-pages/github-pages-limits)

## 公開後の確認

- [ゲーム一覧](https://www.codetas.com/games/) と [CodeTas](https://www.codetas.com/) の紹介は「潮風ホームラン」「その言い訳、通る？」の2本です。PC とスマホで、作品リンクと各ゲームからの戻り先を確認します。
- 潮風ホームランは空振りしたあともポイントが残ること、強化後に読み直しても能力が維持されること、リプレイが端末内で保存できることを確認します。言い訳はひとり用と「今日のお題」を開きます。
- [サイトマップ](https://www.codetas.com/sitemap.xml) と共有画像に公開終了作品が含まれていないこと、旧作の個別 URL と旧アーカイブにアクセスすると 404 になることを確認します。
- 計測に同意した場合、一覧からの選択は `select_game` に `game_id` と `source` を付けます。`catalog` は一覧のサムネイルと「あそぶ」、`daily` は「今日のお題」です。会話や中断データ、育成記録を解析に送りません。
