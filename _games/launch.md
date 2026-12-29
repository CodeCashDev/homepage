# スキマプレイの公開後の運用

## 直接協賛と制作相談

[問い合わせ窓口](https://www.codetas.com/games/partners/) から CodeTas の既存の窓口で相談を受けます。掲載面、期間、料金、リンク先、表記を合意してから `_games/partner.json` に企業名 name、HTTPS の url、掲載開始 start と終了 end を設定します。日付は YYYY-MM-DD で、両端を含む日本時間です。未契約時は4項目を空文字のままにします。生成・公開後、一覧下部に広告表示が出ます。外部リンクに sponsored を設定し、ゲーム操作中には表示しません。

計測の許可があるユーザーについて、sponsor_view は掲載相談へのリンク操作、sponsor_contact はメール起動リンクの操作、sponsor_click は掲載中の広告リンク操作を表します。実際の問い合わせや成約数は別に集計してください。share の method が x の場合は X の投稿画面を開く操作、native は画像付きまたはリンクのみの端末共有、video は動画の端末共有が成功したことを表します。投稿の完了は確認しません。save_clip は動画の保存リンクを押した回数です。X のリンク経由の訪問は utm_source=x、utm_medium=social、utm_campaign=score_ゲームID で区別します。

## 広告の審査と配信

1. [AdSense](https://adsense.google.com/) のサイト画面で所有するドメイン codetas.com を追加します。アカウント所有者が規約や受取人情報を確認してください。既に登録されている場合は審査状況を確認します。
2. `_games/ads.json` の publisher にそのアカウントの ca-pub- と16桁の数字を設定します。その他の項目は初期値のままにします。リポジトリのルートで `node _games/build.mjs` を実行し、index.html の確認用メタタグ、ads.txt、設定の差分をレビューして main に反映します。アカウントのパスワードや API キーは不要です。
3. https://codetas.com/ads.txt と https://www.codetas.com/ のメタタグを確認し、管理画面で所有権確認と審査を進めます。この段階で広告リクエストは送信されません。
4. サイトの承認後、一覧用のレスポンシブなディスプレイ広告を1枠作り、catalogSlot に10桁の広告ユニット ID を文字列で入れ、approved を true にします。自動広告はオフのままにし、ゲーム画面や企業サイトへの自動挿入を避けます。
5. 配信地域、対象年齢、プライバシー表示、必要な同意管理とホスティング条件を確認します。Google 認定 CMP が必要な地域では管理画面等で設定して動作を検証します。ゲームのアクセス解析の許諾は広告の同意管理とは別です。確認後に consentReady を true にして再生成・公開します。このフラグは CMP を導入する機能ではありません。
6. 配置はゲーム一覧の説明下のみです。個別のゲームには広告を配置しません。配信を停止するときは approved を false にして再生成・公開します。自分で広告をクリックしないでください。

[サイト審査](https://support.google.com/adsense/answer/12131223?hl=ja) ／ [ads.txt](https://support.google.com/adsense/answer/12171612?hl=ja) ／ [ゲームと広告の配置](https://support.google.com/adsense/answer/2768340?hl=ja) ／ [Google の同意管理要件](https://support.google.com/adsense/answer/13554116?hl=ja) ／ [GitHub Pages の利用制限](https://docs.github.com/ja/pages/getting-started-with-github-pages/github-pages-limits)

## 集客と改善

- 新作3本は通常と日替わりで直接盤面を開きます。マウスを動かしただけでは最初の操作を数えません。スマホに加えてPCでも狙い直し、場外キャンセル、R キーでの再挑戦を確認します。前の3本は既存URLのままアーカイブで遊べます。

- 新作の結果で「画像を保存」または「動画を見る」を選び、QRコードを別端末で読み取って同じ絵・お題・得点が開くことを確認します。画像の添付や投稿は手動です。挑戦リンクを加工する場合は `#p=` より前にクエリを追加します。
- 公開週は縦動画と一覧 URL を投稿し、3日後と週末に単体のゲームを紹介します。流入元は utm_source、utm_medium、utm_campaign で区別します。サイトマップは https://www.codetas.com/sitemap.xml です。
- 共通ゲームは計測を許可したプレイのみ対象です。開始と再挑戦の後に最初の操作を検出すると、1プレイにつき1回だけ game_first_action を送ります。wait_band で2秒未満、2秒以上5秒未満、5秒以上の3段階を比較できます。ゲーム内の操作履歴は送信しません。中断中の時間は含めません。
- 操作が伝わるかは game_first_action と game_start・game_retry・game_restart の合計の比率で、もう一度遊びたいかは game_retry と game_end の比率で確認します。share_intent はそのプレイで最初のリンクコピー、保存、共有操作を1回だけ数えます。SNSへの投稿完了は数えられません。
- 翌週からは同じ期間・同じ条件でゲームごとのプレイ開始、再挑戦、終了、シェアを比較します。記録が少ない段階で人気を断定せず、離脱が目立つ作品の説明や難易度を1つずつ改善します。
- 2か月目に検索クエリや反応の良い動画から次作を選びます。3か月目は広告導入前後でリピート率とページ RPM を比較します。月間広告収益の試算は広告掲載ページの PV ÷ 1,000 × 実測ページ RPM です。プレイ数とは分けます。
- リワード広告を導入する場合は [H5 ゲーム広告の申請](https://support.google.com/adsense/answer/1705831?hl=ja) が別途必要です。ネイティブ版や有料機能への投資は利用実績が集まってから検討します。
