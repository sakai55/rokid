# 学校のお知らせ

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-gakkou-oshirase
```

AIX ダウンロード（v1.1.0）：[gakkou-oshirase.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/gakkou-oshirase.aix)

![描画図](../../screenshots/gakkou-oshirase/proposal-gakkou-oshirase-drawn.png)

校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ。JP29、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

運動会、遠足、授業参観、給食費、健康診断、懇談会

## 場面

校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ

## 方向構成

校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ |
| record | record |

## 内容集

運動会、遠足、授業参観、給食費、健康診断、懇談会

## セッションをまたぐ保存

`gakkouOshiraseV1`

## 権限

なし

## ジェスチャ対応

| gesture | action |
|---|---|
| スワイプ | 焦点移動のみ、実行しない |
| タップ | 焦点を実行 |
| ダブルタップ | 一階層だけ戻る |
| うなずき | 主確認 |

## エラーコード

E3005、E5001、E8001

## 判定説明

判定は端末内の記録とセンサー値のみ。位置・時間・結果を捏造しない。プレビューで到達できない状態（位置・向き・実機ジェスチャ）はその旨明記する。

## 正直な限界

プレビュー画像はシミュレータ画面。位置・向きセンサーと実機ジェスチャは未検証。単色緑、480×352 設計。

## プレビュー画像

![preview-gakkou-oshirase-check-s2.png](../../screenshots/gakkou-oshirase/preview-gakkou-oshirase-check-s2.png)
![preview-gakkou-oshirase-check.png](../../screenshots/gakkou-oshirase/preview-gakkou-oshirase-check.png)
![preview-gakkou-oshirase-index.png](../../screenshots/gakkou-oshirase/preview-gakkou-oshirase-index.png)
![preview-gakkou-oshirase-record.png](../../screenshots/gakkou-oshirase/preview-gakkou-oshirase-record.png)

## 審査提出資料

Feature Description: 校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 学校のお知らせ — 校舎と校庭：時計台のある校舎を背に、校庭に六つの行事小景（運動会の万国旗、遠足リュック、参観の椅子、給食トレイ、身長計、懇談の机）が並ぶ

Preview Media: [preview-gakkou-oshirase-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/gakkou-oshirase/preview-gakkou-oshirase-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 学校のお知らせ |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP29 |
| 状態 | 実機未検証 |
