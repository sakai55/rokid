# ホームの並び

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-home-narabi
```

AIX ダウンロード（v1.1.0）：[home-narabi.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/home-narabi.aix)

![描画図](../../screenshots/home-narabi/proposal-home-narabi-drawn.png)

ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する。JP24、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

新宿、渋谷、池袋、東京、品川、上野

## 場面

ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する

## 方向構成

ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| arrival | arrival |
| index | ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する |
| queue | queue |

## 内容集

新宿、渋谷、池袋、東京、品川、上野

## セッションをまたぐ保存

`homeNarabiV1`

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

-

## 判定説明

判定は端末内の記録とセンサー値のみ。位置・時間・結果を捏造しない。プレビューで到達できない状態（位置・向き・実機ジェスチャ）はその旨明記する。

## 正直な限界

プレビュー画像はシミュレータ画面。位置・向きセンサーと実機ジェスチャは未検証。単色緑、480×352 設計。

## プレビュー画像

![preview-home-narabi-arrival-s2.png](../../screenshots/home-narabi/preview-home-narabi-arrival-s2.png)
![preview-home-narabi-arrival.png](../../screenshots/home-narabi/preview-home-narabi-arrival.png)
![preview-home-narabi-index.png](../../screenshots/home-narabi/preview-home-narabi-index.png)
![preview-home-narabi-queue-s2.png](../../screenshots/home-narabi/preview-home-narabi-queue-s2.png)
![preview-home-narabi-queue.png](../../screenshots/home-narabi/preview-home-narabi-queue.png)

## 審査提出資料

Feature Description: ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: ホームの並び — ホームに電車の側面が横たわりドアと窓が並ぶ；ホーム縁の線と足跡の列がドアへ収束し、六駅は車体沿いの駅名標、並びと到着を頭で確認する

Preview Media: [preview-home-narabi-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/home-narabi/preview-home-narabi-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | ホームの並び |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP24 |
| 状態 | 実機未検証 |
