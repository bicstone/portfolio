# Oishi Takanori (@bicstone)ポートフォリオ

![GitHub Actionsによる本番環境へのデプロイの結果](https://github.com/bicstone/portfolio/actions/workflows/deploy-to-cloudflare.yml/badge.svg?branch=main)
[![FOSSAによる依存関係のライセンススキャン結果](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fbicstone%2Fportfolio.svg?type=shield)](https://app.fossa.com/projects/git%2Bgithub.com%2Fbicstone%2Fportfolio?ref=badge_shield)

2020年にGatsby.jsで作成したポートフォリオサイトです。2026年にAstroに移行しました。

## 構成

Astroで生成した静的サイトをCloudflare Workers (Static Assets)で配信しています。JavaScriptは一切配信していません。

## タスクランナー

### ローカルサーバーを立ち上げ

```shell
pnpm run dev
```

### プロダクションビルド

```shell
pnpm run build
```

### プロダクションとしてサーバーを立ち上げ

```shell
pnpm run build
pnpm run preview
```

### リンターによる静的解析

```shell
pnpm run lint
```

### リンターによる静的解析(自動修正モード)

```shell
pnpm run lint:fix
```

### フォーマッターによる検証

```shell
pnpm run format
```

### フォーマッターによる検証(自動修正モード)

```shell
pnpm run format:fix
```

### TypeScriptによる型検証

```shell
pnpm run typecheck
```

### テスト

```shell
pnpm run test
```

### Cloudflare Workersでのローカル配信

```shell
pnpm run build
pnpm run cloudflare:dev
```

### Cloudflare Workersへのdeploy

```shell
pnpm run cloudflare:deploy
```

## 動作対象ブラウザ

Viteの既定値(Baseline Widely Available)に従います。

## ライセンス

MIT License

[![FOSSAによる依存関係のライセンス集計](https://app.fossa.com/api/projects/git%2Bgithub.com%2Fbicstone%2Fportfolio.svg?type=large)](https://app.fossa.com/projects/git%2Bgithub.com%2Fbicstone%2Fportfolio?ref=badge_large)
