# TODO会員管理サイト

Next.js・TypeScript・PostgreSQLを使用した、会員制のTODO管理アプリケーションです。

ユーザーごとにTODOリストとTODOを管理できます。また、管理者専用の管理画面から、登録ユーザーの一覧表示・検索・編集・削除を行えます。

Docker Composeを利用しているため、開発環境をまとめて構築できます。

## 目次

- [概要](#概要)
- [主な機能](#主な機能)
- [使用技術](#使用技術)
- [環境構築](#環境構築)
- [初期アカウント](#初期アカウント)
- [画面構成](#画面構成)
- [TODOの表示順](#todoの表示順)
- [データベース](#データベース)
- [主なコマンド](#主なコマンド)
- [ディレクトリ構成](#ディレクトリ構成)
- [セキュリティ](#セキュリティ)

---

## 概要

本アプリケーションは、複数の会員がそれぞれ自分のTODOを管理できる会員制サイトです。

ログインすると、自分専用のTODO管理画面が表示されます。

管理者としてログインした場合は、通常のTODO管理機能に加えて、ユーザー管理画面を利用できます。

### 主な特徴

- ユーザーごとにTODOを管理
- 複数のTODOリストを作成可能
- TODOの優先度・期限・完了状態を管理
- ドラッグ＆ドロップによる並び替え
- 管理者と一般会員の権限管理
- 管理者専用のユーザー管理画面
- Dockerによる開発環境の構築

## 主な機能

### 1. ログイン機能

- ユーザー名とパスワードによるログイン
- ログアウト
- Redisを利用したセッション管理
- ログインしていないユーザーのアクセス制限
- パスワードのハッシュ化

### 2. TODOリスト管理

- TODOリストの新規作成
- TODOリスト名の編集
- TODOリストの削除
- ドラッグ＆ドロップによるリストの並び替え

### 3. TODO管理

- TODOの新規作成
- TODOの編集
- TODOの削除
- 完了・未完了の切り替え
- TODOごとの優先度設定
- TODOごとの期限設定
- TODOごとの時刻表示設定
- 同じリスト内でのドラッグ＆ドロップによる並び替え

### 4. 優先度管理

TODOごとに以下の3段階で優先度を設定できます。

| 優先度 | 表示 |
|---|---|
| 高 | 高 |
| 中 | 中 |
| 低 | 低 |

期限や優先度に応じてTODOを確認しやすいように表示します。

### 5. 管理者機能

管理者としてログインすると、ヘッダーに管理画面への切り替えボタンが表示されます。

管理画面では以下の操作ができます。

- ユーザー一覧の表示
- ユーザー名による検索
- 一般会員・管理者による絞り込み
- 登録日時による並び替え
- 総ユーザー数の表示
- 管理者数の表示
- 一般会員数の表示
- ユーザー名の編集
- 権限の変更
- ユーザーの削除

自分自身の削除や最後の管理者の削除はできないようにしています。

また、一般会員が管理画面や管理者専用APIを利用できないよう、サーバー側でも権限を確認します。

## 使用技術

| 分類 | 技術 |
|---|---|
| フロントエンド | React |
| フレームワーク | Next.js 16 |
| 言語 | TypeScript |
| CSS | Tailwind CSS |
| データベース | PostgreSQL 16 |
| ORM | Drizzle ORM |
| キャッシュ・セッション管理 | Redis 7 |
| 認証 | 独自実装 |
| パスワードハッシュ化 | bcrypt |
| ドラッグ＆ドロップ | dnd-kit |
| 開発環境 | Docker / Docker Compose |

## 環境構築

### 必要な環境

事前に以下をインストールしてください。

- Git
- Docker Desktop
- Docker Compose

### 1. リポジトリをクローン

```bash
git clone https://github.com/machii-0/todo-member-site.git
```

プロジェクトのディレクトリへ移動します。

```bash
cd todo-member-site
```

### 2. 環境変数を設定

プロジェクト直下に `.env` ファイルを作成します。

設定例：

```env
# PostgreSQL
POSTGRES_USER=app
POSTGRES_PASSWORD=任意のデータベースパスワード
POSTGRES_DB=app_db

# データベース接続
DATABASE_URL=postgresql://app:任意のデータベースパスワード@db:5432/app_db

# Redis
REDIS_URL=redis://redis:6379

# 管理者アカウント
ADMIN_USERNAME=admin
ADMIN_PASSWORD=12文字以上の強力なパスワード
```

※ `POSTGRES_PASSWORD` と `DATABASE_URL` のパスワード部分は同じ値にしてください。実際の環境変数名は `docker-compose.yml` と `drizzle.config.ts` の設定に合わせてください。

### 3. Dockerコンテナを起動

```bash
docker compose up -d --build
```

起動時に以下の処理が実行されます。

1. PostgreSQL・Redisの起動
2. Drizzle ORMによるデータベースマイグレーション
3. 初期データの登録
4. Next.js開発サーバーの起動

### 4. アプリケーションにアクセス

ブラウザで以下にアクセスします。

http://localhost:3000

ログイン画面が表示されれば環境構築は完了です。

## 初期アカウント

初期データとして、一般会員と管理者のアカウントが作成されます。

### 一般会員

| 項目 | 内容 |
|---|---|
| ユーザー名 | user |
| パスワード | password |
| 権限 | 一般会員 |

### 管理者

管理者アカウントは `.env` に設定した以下の値で作成されます。

| 項目 | 内容 |
|---|---|
| ユーザー名 | ADMIN_USERNAME |
| パスワード | ADMIN_PASSWORD |
| 権限 | 管理者 |

管理者パスワードは12文字以上に設定してください。

※ 上記の一般会員アカウントは開発・動作確認用です。本番環境で利用する場合は、初期パスワードの変更など適切な対策を行ってください。

## 画面構成

### ログイン画面

ユーザー名とパスワードを入力してログインします。

### TODO管理画面

ログイン中のユーザー名をヘッダーに表示します。

自分のTODOリストとTODOを管理できます。

管理者の場合は、管理画面への切り替えボタンも表示されます。

### 管理画面

管理者のみアクセスできます。

ユーザー一覧の確認、検索、権限変更、ユーザー削除などを行えます。

## TODOの表示順

TODOは以下の条件で並び替えて表示します。

1. 未完了のTODOを先に表示
2. 優先度が高いものを先に表示
3. 時刻表示が有効なものを先に表示
4. 期限が近いものを先に表示
5. 作成日時が古いものを先に表示

期限が設定されていないTODOは、期限が設定されているTODOの後に表示します。

## データベース

Drizzle ORMを使用してPostgreSQLを操作します。

主なテーブルは以下のとおりです。

### users

会員情報を管理します。

| カラム | 内容 |
|---|---|
| id | ユーザーID |
| name | ユーザー名 |
| password_hash | ハッシュ化されたパスワード |
| admin | 管理者権限 |
| created_at | 登録日時 |

### todo_lists

TODOリスト情報を管理します。

| カラム | 内容 |
|---|---|
| id | リストID |
| user_id | 所有ユーザーID |
| name | リスト名 |
| sort_order | 表示順 |
| created_at | 作成日時 |

### todos

TODO情報を管理します。

| カラム | 内容 |
|---|---|
| id | TODO ID |
| user_id | 所有ユーザーID |
| list_id | 所属リストID |
| title | TODO名 |
| completed | 完了状態 |
| due_date | 期限 |
| show_time | 時刻表示設定 |
| priority | 優先度 |
| created_at | 作成日時 |

ユーザーとTODOリスト、TODOは外部キーで関連付けています。

ユーザー削除時には、そのユーザーに紐づくTODOリストとTODOも削除されます。

## 主なコマンド

### Docker

```bash
# コンテナ起動
docker compose up -d

# ビルドして起動
docker compose up -d --build

# コンテナ停止
docker compose down

# ログ確認
docker compose logs -f app

# コンテナ状態確認
docker compose ps
```

### Drizzle ORM

```bash
# マイグレーションファイル生成
docker compose exec app npm run db:generate

# マイグレーション実行
docker compose exec app npm run db:migrate

# 初期データ登録
docker compose exec app npm run db:seed

# Drizzle Studio起動
docker compose exec app npm run db:studio
```

### TypeScript

```bash
# 型チェック
docker compose exec app npx tsc --noEmit
```

## ディレクトリ構成

```text
todo-member-site/
├── drizzle/                 # マイグレーションファイル
├── public/                  # 静的ファイル
├── src/
│   ├── app/
│   │   ├── admin/           # 管理画面
│   │   ├── api/
│   │   │   ├── admin/       # 管理者用API
│   │   │   ├── auth/        # 認証API
│   │   │   ├── todo-lists/  # TODOリストAPI
│   │   │   └── todos/       # TODO API
│   │   ├── login/           # ログイン画面
│   │   └── page.tsx         # TODO管理画面
│   ├── components/
│   │   ├── admin/           # 管理画面コンポーネント
│   │   └── todo/            # TODO管理コンポーネント
│   ├── lib/
│   │   ├── auth/            # 認証・セッション処理
│   │   ├── db/              # DB接続・スキーマ
│   │   └── redis.ts         # Redis接続
│   └── types/               # 型定義
├── docker-compose.yml
├── Dockerfile
├── drizzle.config.ts
├── package.json
└── README.md
```

※ 実際のファイル構成に応じて調整してください。

## セキュリティ

- パスワードはbcryptでハッシュ化して保存します。
- セッション管理にRedisを使用します。
- ログインしていないユーザーはTODO管理画面にアクセスできません。
- TODOデータはログイン中のユーザーに紐づけて管理します。
- 管理者専用ページとAPIで管理者権限を確認します。
- パスワードなどの環境変数は `.env` で管理し、GitHubに公開しないようにします。

本アプリケーションは学習・開発を目的としたプロジェクトです。本番環境で利用する場合は、通信のHTTPS化、環境変数の管理、セッションCookieのSecure設定、入力値検証、バックアップなどを別途確認してください。
