# 防災避難

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-bosai-hinan
```

AIX ダウンロード（v1.1.0）：[bosai-hinan.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/bosai-hinan.aix)

![描画図](../../screenshots/bosai-hinan/proposal-bosai-hinan-drawn.png)

避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す。JP40、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

避難場所の登録、方角案内、到着記録

## 場面

避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す

## 方向構成

避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| guide | guide |
| index | 避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す |
| record | record |

## 内容集

避難場所の登録、方角案内、到着記録

## セッションをまたぐ保存

`bosaiHinanV1`

## 権限

GEOLOCATION

## ジェスチャ対応

| gesture | action |
|---|---|
| スワイプ | 焦点移動のみ、実行しない |
| タップ | 焦点を実行 |
| ダブルタップ | 一階層だけ戻る |
| うなずき | 主確認 |

## エラーコード

E3005、E5001、E5002、E7002、E7003、E8001

## 判定説明

判定は端末内の記録とセンサー値のみ。位置・時間・結果を捏造しない。プレビューで到達できない状態（位置・向き・実機ジェスチャ）はその旨明記する。

## 正直な限界

プレビュー画像はシミュレータ画面。位置・向きセンサーと実機ジェスチャは未検証。単色緑、480×352 設計。

## プレビュー画像

![preview-bosai-hinan-guide.png](../../screenshots/bosai-hinan/preview-bosai-hinan-guide.png)
![preview-bosai-hinan-index.png](../../screenshots/bosai-hinan/preview-bosai-hinan-index.png)
![preview-bosai-hinan-record-s2.png](../../screenshots/bosai-hinan/preview-bosai-hinan-record-s2.png)
![preview-bosai-hinan-record.png](../../screenshots/bosai-hinan/preview-bosai-hinan-record.png)

## 審査提出資料

Feature Description: 避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 防災避難 — 避難公園の大きな看板（人形と矢印）が中央に立ち、テントと給水タンクの小景へ道が収束する；登録した避難場所への方角と距離を光の筋で示す

Preview Media: [preview-bosai-hinan-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/bosai-hinan/preview-bosai-hinan-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 防災避難 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP40 |
| 状態 | 実機未検証 |
