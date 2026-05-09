# koi-suite

恋愛シリーズ 200 ページの PWA。toi-suite と同等の見栄え（クリーム / Noto Sans JP / 暖色アクセント）で、
出会い → 関係構築 → 葛藤 → 別れ → 再生 の 5 フェーズを
4 階層 × 6 軸 × 10 問ラリー × δ 分析プロンプトで掘り下げる。

## 現在の状態（パイロット版）

| ID  | 状態     | テーマ                                                 |
|-----|---------|--------------------------------------------------------|
| 000 | 公開     | KOI 恋愛インデックス（目次）                                |
| 001 | 公開     | 出会いの瞬間に、わたしは何を見ているのか                       |
| 002 | 公開     | 関係を深める、対話のリズム                                  |
| 003 | 公開     | 葛藤が起きたときの、ちょうどいい距離感                        |
| 004 | 公開     | 別れの過程で、自分のために必要な手順                          |
| 005 | 公開     | 次の関係に向けた、自分のための整え直し                        |
| 006–200 | 準備中 | テーマは確定済み。本文を順次差し替え                          |

## アクセスコード（3 種）

- **マスター** `KOI-MASTER-XXXXXX` — 200 ページすべてが開く
- **インデックス** `KOI-INDEX-XXXXXX` — 目次（Page 0）のみ
- **個別** `KOI-NNN-XXXX` — そのページだけ

実際のコードは `ACCESS_CODES.txt`。SHA-256 ハッシュだけが `src/codeHashes.js` に保持され、
セッションストレージにのみ保存。サーバーには送らない。

## ページ追加（残り 195 ページの差し替え方）

データ駆動なので、JSON を埋めるだけで反映される：

1. `src/data/page_NNN.json` を開く（既存のスタブ JSON が雛形になっている）
2. `stub: true` を `false` に
3. `lead` / `category` / `radar` / `rally` (10) / `sections` (4 章) / `delta` / `conclusion` / `tags` を埋める
4. `src/appIndex.js` の対応エントリの `title` / `rawTitle` / `category` を更新（任意）
5. `npm run build` → `git push`（または `push_koi.ps1`）

`PageBase.jsx` は 1 つだけで全 200 ページを描画する設計。新規ページごとに React コンポーネントを足す必要はない。

## 開発

```powershell
npm install
npm run dev      # 開発サーバー
npm run build    # 本番ビルド -> dist/
.\push_koi.ps1   # ビルド + コミット + GitHub プッシュ + Vercel 自動デプロイ
```

## デプロイ

Vercel 自動デプロイ: <https://koi-suite.vercel.app>
