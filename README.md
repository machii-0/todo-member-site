# TODO会員サイト

ユーザーごとにTODOを管理できる会員制のTODO管理アプリケーションです。

Dockerを使用して開発環境を構築しているため、リポジトリをクローンしてDockerを起動するだけで、アプリケーションを利用できます。

## 主な機能

### 認証機能
- ユーザー登録
- ログイン・ログアウト
- ユーザー名とパスワードによる認証
- bcryptによるパスワードのハッシュ化
- Redisを使用したセッション管理
- ログインユーザーごとのデータ管理

### TODO管理機能
- TODOリストの作成・削除
- TODOの追加・編集・削除
- TODOの完了・未完了の切り替え
- TODOごとの優先度設定（高・中・低）
- TODOごとの期限設定
- 日付のみ、または日時での表示切り替え
- TODOリストの並び替え
- 優先度・期限・完了状態などに応じた自動並び替え

## 使用技術

| 分類 | 技術 |
| --- | --- |
| フロントエンド | React / Next.js |
| 言語 | TypeScript |
| CSS | Tailwind CSS |
| データベース | PostgreSQL |
| ORM | Drizzle ORM |
| キャッシュ・セッション管理 | Redis |
| コンテナ | Docker / Docker Compose |
| パスワード管理 | bcrypt |

## 動作環境

- Git
- Docker
- Docker Compose

## 環境構築

### 1. リポジトリをクローン

```bash
git clone https://github.com/machii-0/todo-member-site.git
cd todo-member-site
```

### 2. Dockerコンテナを起動

```bash
docker compose up -d --build
```

Docker起動時に以下の処理が自動実行されます。

- PostgreSQLの起動
- Redisの起動
- データベースのマイグレーション
- 初期データ（Seed）の登録
- Next.jsアプリケーションの起動

### 3. アプリケーションにアクセス

ブラウザで以下のURLを開きます。

http://localhost:3000

## 初期ログイン情報

初期データとして、以下のアカウントが登録されます。

| 項目 | 値 |
| --- | --- |
| ユーザー名 | user |
| パスワード | password |

※ 初期ログイン情報は開発・動作確認用です。本番環境では必ず変更してください。

## データベース構成

| テーブル | 内容 |
| --- | --- |
| users | ユーザー情報 |
| todo_lists | TODOリスト情報 |
| todos | TODO情報 |

ユーザーIDを利用して各データを紐付け、ログインユーザー自身のTODOだけを操作できるようにしています。

## よく使うコマンド

### Docker

```bash
# コンテナ起動
docker compose up -d

# コンテナ停止
docker compose down

# コンテナの状態確認
docker compose ps

# アプリケーションのログ確認
docker compose logs app

# アプリケーションのログをリアルタイム表示
docker compose logs -f app

# コンテナ内でコマンドを実行
docker compose exec app sh
```

### Drizzle ORM

```bash
# マイグレーションファイル生成
docker compose exec app npx drizzle-kit generate

# マイグレーション実行
docker compose exec app npx drizzle-kit migrate

# Drizzle Studio起動
docker compose exec app npx drizzle-kit studio
```

### TypeScript

```bash
# 型チェック
docker compose exec app npx tsc --noEmit
```

## ディレクトリ構成

```text
todo-member-site/
├── drizzle/                  # マイグレーションファイル
├── public/                   # 静的ファイル
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/          # 認証API
│   │   │   ├── todo-lists/    # TODOリストAPI
│   │   │   └── todos/         # TODO API
│   │   ├── login/             # ログイン画面
│   │   ├── register/          # ユーザー登録画面
│   │   └── page.tsx           # メイン画面
│   ├── components/
│   │   └── todo/              # TODO関連コンポーネント
│   └── lib/
│       ├── auth/              # 認証・パスワード処理
│       └── db/                # DB接続・スキーマ・Seed
├── docker-compose.yml
├── Dockerfile
├── drizzle.config.ts
└── package.json
```

## 今後の改善予定

- UI・UXの改善
- バリデーションの強化
- エラーハンドリングの改善
- テストの追加
- 本番環境へのデプロイ

## License

This project is for learning and development purposes.
