# LogicVoice

話した声をその場で文字にするWebアプリ。Next.js、Firebase(ログインと保存)、Stripe(500円の買い切り)で動く。

## 手元で動かす

Node.js 24が必要。

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

## 公開前に必要な設定

順番を守る。先にルールやコードだけを公開すると、保存ができなくなる。

1. Firebase Console > プロジェクトの設定 > サービスアカウント で秘密鍵を作り、JSONの中身をVercelの環境変数 `FIREBASE_SERVICE_ACCOUNT` に入れる。
2. Stripeでwebhookを作る。宛先は `https://<ドメイン>/api/stripe/webhook`、イベントは `checkout.session.completed`。署名の秘密を `STRIPE_WEBHOOK_SECRET` に、秘密鍵を `STRIPE_SECRET_KEY` に入れる。
3. 特定商取引法の表記 `SELLER_NAME` `SELLER_ADDRESS` `SELLER_PHONE` `SELLER_EMAIL` を入れる。4つがそろうまで購入は受け付けない。
4. Vercelへ公開し、保存ができることを確かめる。
5. `firestore.rules` をFirebaseに反映する(`npx firebase-tools@14 deploy --only firestore:rules --project <プロジェクトID>`)。この手順は省かない。
6. Firebase Console > Authentication の承認済みドメインに公開先を加える。

## 検査

```bash
npm run lint
npm run typecheck
npm test
npm run test:emulator
```

`test:emulator` は模擬のFirebaseで権限と課金を確かめる。Java 11以上が必要。

## 仕組みの約束

- 保存、支払いの反映、アカウント削除はサーバー(`src/app/api`)だけが行う。ブラウザは読み取りと記録の削除だけができる。
- 音声認識はブラウザの機能を使うため、対応ブラウザはChromeとEdgeが中心。
