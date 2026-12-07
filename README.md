# 歌詞から1曲メーカー（song-maker）

歌詞とスタイルを入れて、Apiframe経由のMurekaで曲を作る自分用Webアプリ。
1回の生成で2曲、6クレジット（約0.06ドル）。

## 構成
- `index.html` … 画面（下書き・前回結果はブラウザに保存）
- `api/generate.js` … 生成リクエスト（POST /v2/music/generate, model: mureka）
- `api/job.js` … 進捗確認（GET /v2/jobs/:id、COMPLETEDで完了）
- `api/download.js` … MP3保存用の中継
- `api/_auth.js` … 画面から送られたAPIキーの受け取り（`_`始まりなのでVercelの関数にはならない）

## Vercelでの公開手順
1. このフォルダをGitHubに上げて、VercelでImport → Deploy（環境変数の設定は不要）
2. 公開されたURLを開き、画面上の「APIキー」欄にApiframeのキー（afk_〜）を貼って「保存する」

APIキーはブラウザ（localStorage）にだけ保存され、生成のたびにVercelの関数を通してApiframeへ送られます。サーバー側には保存しません。端末（ブラウザ）ごとに1回保存が必要。
料金はキーの持ち主のApiframeクレジットから引かれるので、URLを他人に教えても、その人は自分のキーを入れない限り使えない。
（予備として、Vercelの環境変数 `APIFRAME_API_KEY` を入れればキー未保存でも動く。自分専用URLのときだけ使うこと）

## 注意
- Apiframeのドキュメントに、生成リクエストの返り値（ジョブIDの項目名）と失敗時の状態名が書かれていなかったため、`id / jobId / job_id` などを順に探す作りにしてある。最初の生成でエラーが出たら、画面のエラー文を見て `api/generate.js` の1行を直す。
- 歌詞は3,000文字、スタイルは1,024文字まで（Apiframeの上限）。
