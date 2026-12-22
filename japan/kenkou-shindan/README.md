# 健康診断準備

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-kenkou-shindan
```

AIX ダウンロード（v1.1.0）：[kenkou-shindan.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/kenkou-shindan.aix)

![描画図](../../screenshots/kenkou-shindan/proposal-kenkou-shindan-drawn.png)

健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る。JP35、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

受付で受診券を出す、問診票を提出する、身長と体重をはかる、血圧をはかる、血液検査をうける、医師の診察をうける

## 場面

健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る

## 方向構成

健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る |
| record | record |

## 内容集

受付で受診券を出す、問診票を提出する、身長と体重をはかる、血圧をはかる、血液検査をうける、医師の診察をうける

## セッションをまたぐ保存

`kenkouShindanV1`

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

E3005、E5001、E5002、E8001

## 判定説明

判定は端末内の記録とセンサー値のみ。位置・時間・結果を捏造しない。プレビューで到達できない状態（位置・向き・実機ジェスチャ）はその旨明記する。

## 正直な限界

プレビュー画像はシミュレータ画面。位置・向きセンサーと実機ジェスチャは未検証。単色緑、480×352 設計。

## プレビュー画像

![preview-kenkou-shindan-check-s2.png](../../screenshots/kenkou-shindan/preview-kenkou-shindan-check-s2.png)
![preview-kenkou-shindan-check.png](../../screenshots/kenkou-shindan/preview-kenkou-shindan-check.png)
![preview-kenkou-shindan-index.png](../../screenshots/kenkou-shindan/preview-kenkou-shindan-index.png)
![preview-kenkou-shindan-record.png](../../screenshots/kenkou-shindan/preview-kenkou-shindan-record.png)

## 審査提出資料

Feature Description: 健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 健康診断準備 — 健診会場の室内：受付カウンター、待合椅子、身長体重計、血圧計、胸部フィルムのライトボックスと視力表。六つの流れの場面が会場に点在し、選んだ場面に明かりが灯る

Preview Media: [preview-kenkou-shindan-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/kenkou-shindan/preview-kenkou-shindan-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 健康診断準備 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP35 |
| 状態 | 実機未検証 |
