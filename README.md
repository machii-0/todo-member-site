# TODO Member Site

Docker・Next.js・TypeScriptを使用した、会員ごとにTODOリストを管理できるWebアプリケーションです。

## 概要

本アプリケーションは、ユーザーが会員登録・ログインを行い、自分専用のTODOリストを作成・管理できるシステムです。

TODOの登録・編集・削除や完了状態の管理を行えることを目指しています。

## 使用技術

| 技術 | 用途 |
|---|---|
| Next.js | Webアプリケーション |
| React | UI構築 |
| TypeScript | 型安全な開発 |
| Tailwind CSS | CSS・デザイン |
| Docker | 開発環境の構築 |
| PostgreSQL | データベース |
| Drizzle ORM | データベース操作 |
| Redis | キャッシュ・データ管理 |

## 開発環境

- Node.js
- npm
- Docker
- Docker Compose
- Git

## ディレクトリ構成

```text
todo-member-site/
├── drizzle/                  # Drizzleのマイグレーションファイル
├── public/                   # 静的ファイル
├── src/
│   ├── app/                  # Next.jsのページ・API
│   │   └── api/              # APIルート
│   └── lib/
│       ├── db/               # PostgreSQL・Drizzle関連
│       │   ├── index.ts
│       │   └── schema.ts
│       └── redis.ts          # Redis接続処理
├── .env                      # 環境変数（Git管理対象外）
├── .env.example              # 環境変数のサンプル
├── docker-compose.yml        # Docker構成
├── Dockerfile                # アプリケーションの構築設定
├── drizzle.config.ts         # Drizzle設定
├── package.json
└── README.md
```

## 環境構築

### 1. リポジトリをクローン

```bash
git clone https://github.com/machii-0/todo-member-site.git
```

### 2. プロジェクトへ移動

```bash
cd todo-member-site
```

### 3. 環境変数を設定

`.env.example` を参考に `.env` を作成します。

```env
POSTGRES_USER=app
POSTGRES_PASSWORD=app_password
POSTGRES_DB=app_db
```

※ 実際の環境変数は `docker-compose.yml` の設定に合わせてください。`.env` はGitにコミットしないでください。

### 4. Dockerコンテナを起動

```bash
docker compose up -d --build
```

### 5. コンテナの起動状態を確認

```bash
docker compose ps
```

### 6. データベースのマイグレーション

```bash
docker compose exec app npm run db:generate
docker compose exec app npm run db:migrate
```

### 7. ブラウザでアクセス

```text
http://localhost:3000
```

## 主なコマンド

### Docker

| コマンド | 説明 |
|---|---|
| `docker compose up -d` | コンテナを起動 |
| `docker compose down` | コンテナを停止 |
| `docker compose ps` | コンテナの状態を確認 |
| `docker compose logs app` | アプリケーションのログを確認 |
| `docker compose logs -f app` | ログをリアルタイムで確認 |

### Drizzle ORM

| コマンド | 説明 |
|---|---|
| `docker compose exec app npm run db:generate` | スキーマからマイグレーションファイルを生成 |
| `docker compose exec app npm run db:migrate` | マイグレーションを実行 |
| `docker compose exec app npm run db:studio` | Drizzle Studioを起動 |

## データベース設計

現在、以下のテーブルを定義しています。

### users（ユーザー）

| カラム | 内容 |
|---|---|
| id | ユーザーID |
| name | ユーザー名 |
| email | メールアドレス |
| password_hash | パスワードハッシュ |
| created_at | 登録日時 |

### todos（TODO）

| カラム | 内容 |
|---|---|
| id | TODO ID |
| user_id | ユーザーID |
| title | TODOのタイトル |
| completed | 完了状態 |
| created_at | 登録日時 |

`todos.user_id` は `users.id` を参照する外部キーです。

ユーザーが削除された場合、そのユーザーに紐づくTODOも削除される設定です。

## 開発予定の機能

- [ ] ユーザー新規登録
- [ ] ログイン・ログアウト
- [ ] ユーザー認証
- [ ] TODO一覧表示
- [ ] TODO新規登録
- [ ] TODO編集
- [ ] TODO削除
- [ ] TODO完了・未完了の切り替え
- [ ] ユーザーごとのTODO管理
- [ ] 入力値のバリデーション

## 注意事項

- データベースの接続情報は環境変数で管理します。
- パスワードはハッシュ化して保存します。
- ユーザーごとのデータを取得する際は、サーバー側で認証済みユーザーを確認します。
- `.env` やパスワードなどの機密情報をGitHubに公開しないようにしてください。

## ライセンス

現在、ライセンスは未設定です。