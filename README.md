# 理想の街への第一歩

SDGs 11「住み続けられるまちづくりを」をテーマにした授業用ウェブサイトです。

## 避難場所・避難所データについて

本プロジェクトでは、国土地理院「指定緊急避難場所・指定避難所データ」を主データ源として使用しています。

対象地域は、京都市・大阪市・神戸市です。

CSV データを `data/official/` に保存し、`npm run convert:shelters` を実行することで、サイト表示用の `data/shelters.json` を生成します。

本サイトは授業用プロジェクトです。災害時の公式判断には使用せず、必ず各自治体や公的機関が発表する最新情報を確認してください。

## データ更新手順

1. 国土地理院の「指定緊急避難場所・指定避難所データ」ダウンロードページから対象市の CSV を取得します。
2. `data/official/kyoto-gsi.csv`、`data/official/osaka-gsi.csv`、`data/official/kobe-gsi.csv` として保存します。
3. `npm run convert:shelters` を実行します。
4. 生成された `data/shelters.json` をサイトで読み込みます。

## ローカル表示

```bash
npm run start
```

ブラウザで `http://localhost:4174/#shelters` を開きます。
