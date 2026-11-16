# Next.js 開発環境（Docker + PostgreSQL + Redis）

このフォルダには、Next.js アプリケーションを Docker 上で開発するための定義ファイルをまとめています。

## 1. 使用する技術

| 技術 | 用途 |
|---|---|
| Docker / Docker Compose | 開発環境をコンテナで構築・管理 |
| React | 画面（UI）の作成 |
| Next.js | React をベースにした Web アプリケーションフレームワーク |
| TypeScript | JavaScript に型情報を追加 |
| Tailwind CSS | CSS を効率よく記述 |
| PostgreSQL | データベース |
| Prisma または Drizzle | アプリケーションとデータベースを接続する ORM |
| Redis | キャッシュや一時データの保存 |

## 2. ファイル構成

```text
プロジェクト/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env
├── package.json
├── prisma/
│   └── schema.prisma
└── drizzle/
    └── drizzle.config.ts
```

この ZIP に含まれる `schema.prisma.example` と `drizzle.config.ts.example` はサンプルです。利用する ORM に合わせて、必要なファイルをコピー・編集してください。

## 3. 導入手順

### 手順 1：ファイルを配置する

ZIP を展開し、`Dockerfile`、`docker-compose.yml`、`.dockerignore` などを、Next.js プロジェクトのルートフォルダ（`package.json` がある場所）に配置します。

### 手順 2：環境変数ファイルを作成する

`.env.example` をコピーして `.env` という名前に変更します。

`.env` の接続先は、実行する場所によって異なります。

- Docker コンテナ内から接続する場合：ホスト名に `db` と `redis` を指定します。
- PC のターミナルなど、Docker の外から接続する場合：`localhost` を指定します。

`.env` にはパスワードなどの情報が含まれるため、Git などに登録しないでください。

### 手順 3：package.json を確認する

`package.json` に、Next.js の開発サーバーを起動する `dev` スクリプトがあることを確認します。

```json
{
  "scripts": {
    "dev": "next dev"
  }
}
```

既に `scripts` がある場合は、すべて置き換えず、必要な項目だけを追加・確認してください。

### 手順 4：Docker を起動する

プロジェクトのルートフォルダで、次のコマンドを実行します。

```bash
docker compose up -d --build
```

起動状態を確認します。

```bash
docker compose ps
```

ログを確認する場合：

```bash
docker compose logs -f
```

### 手順 5：ブラウザで確認する

Next.js の開発サーバーにアクセスします。

[http://localhost:3000](http://localhost:3000)

## 4. データベース接続情報

Docker Compose 内のサービス名を使って接続します。

| 接続先 | コンテナ内からの接続先 | PC からの接続先 |
|---|---|---|
| PostgreSQL | `db:5432` | `localhost:5432` |
| Redis | `redis:6379` | `localhost:6379` |

アプリケーションのコンテナから PostgreSQL に接続する URL の例：

```text
postgresql://postgres:password@db:5432/app_db
```

実際のユーザー名、パスワード、データベース名は `.env` の設定に合わせてください。

## 5. Prisma と Drizzle について

Prisma と Drizzle は、どちらも TypeScript アプリケーションからデータベースを扱うための ORM です。

- **Prisma**：スキーマを定義し、型安全なクライアントを生成して利用します。
- **Drizzle**：TypeScript でスキーマやクエリを記述し、SQL に近い形で扱えます。

通常は、まずどちらか一方を選んで導入します。両方を同時に導入する必要はありません。

この ZIP の設定ファイルはサンプルです。Prisma はインストールするバージョンによって設定方法が異なる場合があるため、実際に使用するバージョンの公式ドキュメントに合わせて設定してください。

## 6. Docker の停止・再起動

コンテナを停止する場合：

```bash
docker compose down
```

再起動する場合：

```bash
docker compose up -d
```

データベースや Redis の保存データも含めて削除する場合：

```bash
docker compose down -v
```

**注意：** `docker compose down -v` を実行すると、PostgreSQL と Redis のボリュームに保存されたデータも削除されます。必要なデータがある場合は実行しないでください。

## 7. よく使う確認コマンド

```bash
# コンテナの状態を確認
docker compose ps

# ログを確認
docker compose logs -f

# app コンテナの中に入る
docker compose exec app sh

# PostgreSQL コンテナの中に入る
docker compose exec db sh

# Redis の疎通を確認
docker compose exec redis redis-cli ping
```

Redis の疎通確認で `PONG` と表示されれば、Redis が応答しています。

## 8. 注意事項

- この構成はローカル開発用のひな形です。本番環境で利用する場合は、セキュリティ、認証情報、ネットワーク、バックアップ、ログ、デプロイ方法などを別途設計してください。
- `.env` は Git にコミットしないでください。
- `node_modules` や `.next` はコンテナ側のボリュームで管理する構成です。
- Next.js のバージョンや利用する ORM によって、必要な設定やコマンドが変わることがあります。
