# 高齢者暮らし手帳

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-senior-kurashi-hub
```

AIX ダウンロード（v1.1.0）：[senior-kurashi-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/senior-kurashi-hub.aix)

![描画図](../../screenshots/senior-kurashi-hub/proposal-senior-kurashi-hub-drawn.png)

和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る。JP47、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

朝の薬、血圧メモ、買い物リスト、ゴミ出し確認、散歩コース、友人電話、趣味の時間、昼食メニュー、午後の体操、孫への手紙、銀行・年金メモ、予定確認、天気と服装、夕食メニュー、入浴準備、明日の持ち物、連絡先、緊急連絡、日記、暮らし記録

## 場面

和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る

## 方向構成

和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| index | 和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る |
| t01 | t01 |
| t02 | t02 |
| t03 | t03 |
| t04 | t04 |
| t05 | t05 |
| t06 | t06 |
| t07 | t07 |
| t08 | t08 |
| t09 | t09 |
| t10 | t10 |
| t11 | t11 |
| t12 | t12 |
| t13 | t13 |
| t14 | t14 |
| t15 | t15 |
| t16 | t16 |
| t17 | t17 |
| t18 | t18 |
| t19 | t19 |
| t20 | t20 |

## 内容集

朝の薬、血圧メモ、買い物リスト、ゴミ出し確認、散歩コース、友人電話、趣味の時間、昼食メニュー、午後の体操、孫への手紙、銀行・年金メモ、予定確認、天気と服装、夕食メニュー、入浴準備、明日の持ち物、連絡先、緊急連絡、日記、暮らし記録

## セッションをまたぐ保存

`seniorKurashiHubV1`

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

![preview-senior-kurashi-hub-index.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-index.png)
![preview-senior-kurashi-hub-t01-s2.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t01-s2.png)
![preview-senior-kurashi-hub-t01.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t01.png)
![preview-senior-kurashi-hub-t02.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t02.png)
![preview-senior-kurashi-hub-t03.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t03.png)
![preview-senior-kurashi-hub-t04.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t04.png)
![preview-senior-kurashi-hub-t05.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t05.png)
![preview-senior-kurashi-hub-t06.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t06.png)
![preview-senior-kurashi-hub-t07.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t07.png)
![preview-senior-kurashi-hub-t08.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t08.png)
![preview-senior-kurashi-hub-t09.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t09.png)
![preview-senior-kurashi-hub-t10.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t10.png)
![preview-senior-kurashi-hub-t11.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t11.png)
![preview-senior-kurashi-hub-t12.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t12.png)
![preview-senior-kurashi-hub-t13.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t13.png)
![preview-senior-kurashi-hub-t14.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t14.png)
![preview-senior-kurashi-hub-t15.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t15.png)
![preview-senior-kurashi-hub-t16.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t16.png)
![preview-senior-kurashi-hub-t17.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t17.png)
![preview-senior-kurashi-hub-t18.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t18.png)
![preview-senior-kurashi-hub-t19.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t19.png)
![preview-senior-kurashi-hub-t20.png](../../screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-t20.png)

## 審査提出資料

Feature Description: 和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 高齢者暮らし手帳 — 和室の俯瞰：畳と縁側と庭、ちゃぶ台と仏壇と電話台、20の暮らし道具が家具の小景として部屋に点在し、選んだ道具に明かりが灯る

Preview Media: [preview-senior-kurashi-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/senior-kurashi-hub/preview-senior-kurashi-hub-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 高齢者暮らし手帳 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP47 |
| 状態 | 実機未検証 |
