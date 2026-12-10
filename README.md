# VALORANTプレイヤー向け オーバーウォッチ ヒーロー診断

VALORANTでのプレイスタイルから、あなたにぴったりのオーバーウォッチヒーローを診断するWebアプリです。

## 特徴

- 📱 **モバイル対応**: iPhone幅でも快適に使えるレスポンシブデザイン
- 🎮 **ゲームライクなUI**: ダークテーマとロール別アクセントカラー
- 🎯 **診断結果の理由表示**: なぜそのヒーローが選ばれたのかを具体的に説明
- 🎯 **ロール×タイプの統合質問**: VALORANTのロールとプレイタイプを1問で選択
- 🎲 **決定的なタイブレーク**: 同点時も同じ回答なら毎回同じ結果

## セットアップ

### 開発環境での実行

```bash
# 依存関係のインストール
npm install

# 開発サーバーの起動
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

### 本番ビルド

```bash
# ビルド（静的エクスポート）
npm run build

# 生成されたファイルは out/ ディレクトリに出力されます
```

## Vercelへのデプロイ

このアプリはVercelで簡単にデプロイできます：

1. GitHubリポジトリをVercelにインポート
2. ビルドコマンドとして `npm run build` を設定（自動検出されます）
3. デプロイ

または、Vercel CLIを使用：

```bash
# Vercel CLIのインストール
npm i -g vercel

# デプロイ
vercel
```

## 質問とヒーローの編集方法

### データファイルの場所

すべてのクイズデータは `data/quiz-data.json` に格納されています。

### 質問の編集

`questions` 配列内の各質問オブジェクトを編集します：

```json
{
  "id": "q1",
  "text": "質問文",
  "weight": 10,
  "choices": [
    {
      "id": "choice_id",
      "label": "選択肢のラベル",
      "scores": {
        "hero_id": 10
      }
    }
  ]
}
```

### ヒーローの追加

1. `heroes` 配列に新しいヒーローオブジェクトを追加：

```json
{
  "id": "new_hero",
  "name_ja": "ヒーロー名",
  "name_en": "Hero Name",
  "role": "tank",
  "role_ja": "タンク",
  "subrole": "stalwart",
  "release_no": 55,
  "profile": {
    "q1": "controller",
    "q2": "area_support",
    "q4": "normal",
    "q5": "front",
    "q6": "protect",
    "q7": "mobile",
    "q9": "spray",
    "q10": "team",
    "q11": "follow",
    "q12": "rifle"
  },
  "blurb": "ヒーローの説明文",
  "q2_levels": {
    "area_support": 3,
    "mobility": 1
  }
}
```

2. 各質問の `scores` に新しいヒーローのIDと得点を追加

3. ヒーローの画像を `public/heroes/new_hero.webp` に配置（任意、なければプレースホルダーが表示されます）

### ヒーロー画像の追加

ヒーローの画像は `public/heroes/<hero_id>.webp` に配置してください。

- 推奨サイズ: 512×512px
- フォーマット: WebP
- 画像がない場合はロール色の円と頭文字のプレースホルダーが表示されます

## プロジェクト構造

```
.
├── app/
│   ├── components/      # UIコンポーネント
│   │   ├── StartScreen.tsx
│   │   ├── QuestionScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── HeroCard.tsx
│   │   └── HeroImage.tsx
│   ├── lib/            # スコアリングロジック
│   │   ├── types.ts
│   │   └── scorer.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── data/
│   └── quiz-data.json  # クイズデータ
├── public/
│   └── heroes/         # ヒーロー画像
└── README.md
```

## 技術スタック

- **Next.js 15**: React フレームワーク
- **TypeScript**: 型安全性
- **Tailwind CSS**: スタイリング
- **Static Export**: 静的サイト生成

## ライセンス

非公式ファンメイド診断です。
- Overwatch は Blizzard Entertainment の商標です
- VALORANT は Riot Games の商標です

## 開発者向けメモ

### スコアリングロジック

スコアリングは `app/lib/scorer.ts` で実装されています：

1. 各質問の回答に応じてヒーローに点数を加算
2. Q1はロール点（10）＋タイプのレベル点（0/4/8/12）の合計
3. 同点の場合はsplitmix64アルゴリズムによる決定的なタイブレーク
4. 表示順は q1 → q12 → q4 → q5 → q6 → q11 → q7 → q9 → q10（全9問）。q2/q3/q8は欠番

### テスト

```bash
npm run check
npx tsx test-ranking-consistency.mjs
node balance-check-simple.mjs
```
