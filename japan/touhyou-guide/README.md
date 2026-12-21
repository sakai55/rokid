# 投票所ガイド

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-touhyou-guide
```

AIX ダウンロード（v1.1.0）：[touhyou-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/touhyou-guide.aix)

![描画図](../../screenshots/touhyou-guide/proposal-touhyou-guide-drawn.png)

投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品。JP33、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

入場整理券を出す、本人確認をする、投票用紙を受け取る、記載台で記入する、投票箱に入れる、出口で確認して帰る

## 場面

投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品

## 方向構成

投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品 |
| record | record |

## 内容集

入場整理券を出す、本人確認をする、投票用紙を受け取る、記載台で記入する、投票箱に入れる、出口で確認して帰る

## セッションをまたぐ保存

`touhyouGuideV1`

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

![preview-touhyou-guide-check-s2.png](../../screenshots/touhyou-guide/preview-touhyou-guide-check-s2.png)
![preview-touhyou-guide-check.png](../../screenshots/touhyou-guide/preview-touhyou-guide-check.png)
![preview-touhyou-guide-index.png](../../screenshots/touhyou-guide/preview-touhyou-guide-index.png)
![preview-touhyou-guide-record.png](../../screenshots/touhyou-guide/preview-touhyou-guide-record.png)

## 審査提出資料

Feature Description: 投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 投票所ガイド — 投票所の中：記載台のカーテンが奥に並び、投票箱が中央、足跡の道が六つの手順ステーションを通る；持ち物は机の上の五品

Preview Media: [preview-touhyou-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/touhyou-guide/preview-touhyou-guide-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 投票所ガイド |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP33 |
| 状態 | 実機未検証 |
