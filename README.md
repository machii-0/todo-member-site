# TODO会員管理サイト

Next.js・TypeScript・PostgreSQLを使用した、会員制のTODO管理アプリケーションです。

ユーザーごとにTODOリストとTODOを管理できます。また、管理者専用の管理画面から、登録ユーザーの一覧表示・検索・編集・削除を行えます。

Docker Composeを利用しているため、開発環境をまとめて構築できます。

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


