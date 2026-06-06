# 業務ボトルネック診断（リード獲得MVP）

ユーザーがいくつかの質問に答えると、まず簡易診断結果を表示し、その後リード情報
（会社名・お名前・メールアドレス等）を入力してもらうと詳細診断結果を表示する、
リード獲得用の診断ツールです。

将来的に WordPress サイトの固定ページへ iframe で埋め込むことを想定しています。

## 技術構成

- Vite + React + TypeScript（ルーティングなし、1ページ内でステップ切り替え）
- 診断ロジックはルールベース（AI API は不使用）
- `/api/submit`（Vercel サーバーレス関数）で
  - 入力のバリデーション・サニタイズ
  - Google スプレッドシートへ1行追加
  - Slack へ通知
  - 成功レスポンスを返す
- 秘密情報（Google / Slack）はすべて API 側で扱い、フロントには出しません
- 環境変数が未設定の場合は、Sheets 保存と Slack 通知をスキップし、`console.log`
  に出力して成功扱いにするフォールバックを内蔵

## 画面フロー

1. 診断トップ
2. 診断質問（8問・選択式）
3. 簡易診断結果（タイプ名・説明・各スコア）
4. リード獲得フォーム
5. 詳細診断結果（課題分析・改善ステップ・CTA）

## 診断タイプ

回答に応じて 4 つのスコア（`spreadsheetScore` / `dependencyScore` /
`reportScore` / `salesFollowScore`）を加算し、最も高いスコアのタイプを結果に
します。同点時は次の優先順位で決定します。

1. スプレッドシート限界型
2. 属人化ブラックボックス型
3. レポート・集計疲弊型
4. 顧客対応・営業機会ロス型

## セットアップ

```bash
# 依存関係のインストール
npm install

# 環境変数（任意。未設定でもローカルで動きます）
cp .env.example .env
# .env を編集して各キーを設定

# 開発サーバー起動（http://localhost:5173）
npm run dev

# 本番ビルド
npm run build

# ビルド結果のプレビュー
npm run preview
```

> `npm run dev` には Vercel のサーバーレスランタイムが無いため、開発サーバーでは
> `vite.config.ts` 内のフォールバックハンドラが `/api/submit` を受け、内容を
> `console.log` して `{ ok: true }` を返します。Google Sheets 保存・Slack 通知の
> 実挙動は Vercel 上（または `vercel dev`）で確認してください。

## 環境変数

すべて API 側でのみ使用し、フロントには公開されません。

| 変数 | 用途 |
|------|------|
| `GOOGLE_SHEET_ID` | 保存先スプレッドシートのID |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | サービスアカウントのメールアドレス |
| `GOOGLE_PRIVATE_KEY` | サービスアカウントの秘密鍵（改行は `\n` にエスケープ） |
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook のURL |
| `ALLOWED_ORIGIN` | CORS を制限する場合の許可オリジン（未設定なら制限なし） |

- `GOOGLE_*` が3つ揃っている場合のみ Google Sheets に保存します。
- `SLACK_WEBHOOK_URL` がある場合のみ Slack 通知します。
- いずれも未設定なら、その処理はスキップし `console.log` のみで成功扱いになります。

### Google スプレッドシートの準備

1. Google Cloud でサービスアカウントを作成し、JSON キーを発行する
2. Google Sheets API を有効化する
3. 保存先スプレッドシートを、サービスアカウントのメールアドレスに「編集者」で共有する
4. 1行目に任意でヘッダーを入れておく（API は1シート目の末尾に追記します）

追記される列の順番：

```
createdAt | diagnosisType | scores(JSON) | answers(JSON) | companyName |
name | email | companyUrl | wantsConsultation | referrer |
utmSource | utmMedium | utmCampaign
```

## デプロイ（Vercel）

このリポジトリのルートをそのまま Vercel にデプロイします。

1. Vercel で New Project → このリポジトリを選択
2. Framework Preset は Vite が自動検出されます（Build: `npm run build` /
   Output: `dist`）。Root Directory はリポジトリ直下のままで構いません
3. 上記の環境変数を設定
4. デプロイ。`api/submit.ts` は自動的にサーバーレス関数として配信されます

## WordPress への埋め込み

固定ページに以下の iframe を貼り付けます。`src` はデプロイ後の URL に置き換えて
ください。画面幅に応じて自然に伸縮します。

```html
<iframe
  src="https://your-diagnosis-app.vercel.app"
  width="100%"
  height="1000"
  style="border:0; max-width:100%;"
  loading="lazy"
></iframe>
```

埋め込み元の WordPress ドメインから API を保護したい場合は、`ALLOWED_ORIGIN` に
そのドメイン（例: `https://example.com`）を設定してください。

## ファイル構成

```
.
├── api/
│   └── submit.ts              # Vercel サーバーレス関数（保存・通知・検証）
├── src/
│   ├── App.tsx                # ステップ切り替えの親コンポーネント
│   ├── main.tsx               # エントリポイント
│   ├── index.css              # 最小限のスタイル
│   ├── types.ts               # 型定義
│   ├── data/
│   │   ├── questions.ts        # 質問・選択肢・スコア定義
│   │   └── results.ts          # タイプ名・簡易説明・詳細結果テキスト
│   ├── lib/
│   │   ├── diagnosis.ts        # スコア集計・タイプ判定ロジック
│   │   └── api.ts              # トラッキング取得・/api/submit 送信
│   └── components/
│       ├── IntroStep.tsx
│       ├── QuestionStep.tsx
│       ├── PreviewResultStep.tsx
│       ├── LeadFormStep.tsx
│       └── DetailResultStep.tsx
├── index.html
├── vite.config.ts             # dev 用 /api/submit フォールバックを含む
├── .env.example
└── package.json
```

## セキュリティ・実装メモ

- Google / Slack の秘密情報はフロントに出さず、API 側でのみ使用
- フロントから直接 Google Sheets / Slack へ送信しない
- 入力値は API 側で制御文字除去・トリム・長さ制限のサニタイズを実施
- メールアドレスは形式チェック（フロント・API 両方）
- honeypot 項目（`website`）を1つ用意し、値が入っていれば bot とみなして無視
- CORS は `ALLOWED_ORIGIN` がある場合のみ制限
- iframe 埋め込み前提で、画面幅に応じて伸縮するレイアウト

## 注意

デザインは最小限です。見た目の作り込み、アニメーション、PDF 生成、CRM 連携、
WordPress プラグイン化は本 MVP の対象外です。
