# 社内ガントチャートアプリ - セットアップガイド

## 方法1: Node.js サーバーでの運用

### 必要な環境
- Node.js 18以上
- npm
- 社内ネットワーク接続

### セットアップ手順

1. **プロジェクトを社内サーバーにコピー**
```bash
# プロジェクトディレクトリ全体をサーバーにコピー
# D:\おざわ\taskManage\taskManage フォルダーを丸ごと移動
```

2. **依存関係をインストール**
```bash
cd taskManage
npm install
```

3. **本番用ビルド**
```bash
npm run build
```

4. **プレビューサーバーで動作確認**
```bash
npm run preview
```

5. **本格運用の場合、PM2でプロセス管理**
```bash
npm install -g pm2
pm2 start npm --name "gantt-app" -- run preview
```

### アクセス方法
- ローカル: http://localhost:4173
- 社内ネットワーク: http://[サーバーIP]:4173

---

## 方法2: 静的ファイルとしてWebサーバーに配置

### Apache/Nginx/IIS での配置
1. `.svelte-kit/output/client` フォルダの内容をWebサーバーのドキュメントルートにコピー
2. 適切な権限設定
3. 社内からアクセス可能

---

## 方法3: Docker コンテナ化

### Dockerfile作成例
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 4173
CMD ["npm", "run", "preview"]
```

### 実行
```bash
docker build -t gantt-app .
docker run -p 4173:4173 gantt-app
```

---

## 方法4: クラウドサービス

### Netlify/Vercel（社外アクセス可）
1. GitHubリポジトリにプッシュ
2. 自動デプロイ設定
3. 独自ドメイン設定

### 社内クラウド（Azure/AWS）
- Azure Static Web Apps
- AWS S3 + CloudFront
- GCP App Engine

---

## セキュリティ考慮事項

### 基本設定
- HTTPS化（Let's Encrypt等）
- Basic認証やSSO連携
- ファイアウォール設定

### データ保護
- 現在はローカルストレージ使用
- 必要に応じてバックエンドDB連携
- 定期バックアップ体制

---

## 運用ガイド

### 定期メンテナンス
```bash
# 依存関係更新
npm update

# セキュリティ監査
npm audit

# 再ビルド
npm run build
npm run preview
```

### トラブルシューティング
1. ポート競合 → 別ポート使用
2. 権限エラー → ユーザー権限確認
3. 接続不可 → ファイアウォール確認

---

## お問い合わせ
技術的な質問やカスタマイズ要望があれば、開発者にご連絡ください。