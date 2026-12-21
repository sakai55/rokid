# 駅待ち合わせ

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-eki-shuugou
```

AIX ダウンロード（v1.1.0）：[eki-shuugou.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/eki-shuugou.aix)

![描画図](../../screenshots/eki-shuugou/proposal-eki-shuugou-drawn.png)

山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ。JP45、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

新宿駅南口、渋谷駅ハチ公前、東京駅丸の内南口、池袋駅西口、品川駅高輪口、上野駅公園口

## 場面

山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ

## 方向構成

山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| guide | guide |
| index | 山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ |
| record | record |

## 内容集

新宿駅南口、渋谷駅ハチ公前、東京駅丸の内南口、池袋駅西口、品川駅高輪口、上野駅公園口

## セッションをまたぐ保存

`ekiShuugouV1`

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

![preview-eki-shuugou-guide.png](../../screenshots/eki-shuugou/preview-eki-shuugou-guide.png)
![preview-eki-shuugou-index.png](../../screenshots/eki-shuugou/preview-eki-shuugou-index.png)
![preview-eki-shuugou-record-s2.png](../../screenshots/eki-shuugou/preview-eki-shuugou-record-s2.png)
![preview-eki-shuugou-record.png](../../screenshots/eki-shuugou/preview-eki-shuugou-record.png)

## 審査提出資料

Feature Description: 山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 駅待ち合わせ — 山手線の環状線路を土台に六駅の小景（新宿の高層ビル、ハチ公像、東京駅の駅舎、池袋のフクロウ像、品川の新幹線、上野のパンダと木）が環の上に並び電車が走る、光束が選んだ駅へ

Preview Media: [preview-eki-shuugou-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/eki-shuugou/preview-eki-shuugou-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 駅待ち合わせ |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP45 |
| 状態 | 実機未検証 |
