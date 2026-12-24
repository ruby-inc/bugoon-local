# Bugoon Local

> **お知らせ**: クラウド版の Bugoon は 2026 年 12 月 24 日に [提供を終了](https://rubyjobs.jp/news/p11_yq_vr) しました。このローカル版は外部サービスを使わないため、引き続き利用できますが、今後の更新予定はありません。

Bugoon は、サイトにタグを1行埋め込むだけで、ブラウザ上からスクリーンショット付きのバグ報告ができるツールです。

Bugoon Local はそのローカル版で、外部サービス不要・`docker compose up` だけで動作します。

## AI駆動開発のQAに

Cursor や Claude Code などの AI コーディングツールで開発していると、動作確認のたびにバグの状況をテキストで伝えるのは手間がかかります。

Bugoon を使えば、ブラウザ上でバグを見つけた瞬間にスクリーンショット・注釈・環境情報付きのレポートをワンクリックで作成できます。レポート詳細画面の「Markdownコピー」ボタンで、そのまま AI に渡せる形式のプロンプトが手に入るので、バグ発見から修正指示までの流れがスムーズになります。

## 必要なもの

- Docker & Docker Compose

## クイックスタート

```bash
cd bugoon-local
docker compose up --build
```

初回はイメージビルドに数分かかります。起動が完了したら http://localhost:3101/dashboard を開いてください。

## 使い方

### 1. テスト対象のサイトに Widget を埋め込む

以下のタグをテスト対象の HTML の `</body>` 直前に追加します。

```html
<script
  src="http://localhost:3101/widget/v1/bugoon.js"
  data-api-key="local"
  data-api-url="http://localhost:3100"
></script>
```

この埋め込みコードは http://localhost:3101/dashboard/settings からもコピーできます。

### 2. バグを報告する

テスト対象のサイトに表示されるウィジェットボタンをクリックし、スクリーンショットの注釈やバグの詳細を入力して送信します。

### 3. ダッシュボードで確認・管理する

http://localhost:3101/dashboard で送信されたバグレポートを確認できます。テーブル/カンバン表示の切り替え、ステータス変更、ドラッグ&ドロップでの整理が可能です。

## データのリセット

全データを削除してやり直すには:

```bash
docker compose down -v
rm -f backend/db/development.sqlite3
```

## 停止

```bash
docker compose down
```

## ライセンス

MIT
