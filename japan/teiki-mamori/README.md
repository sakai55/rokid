# 定期まもり

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-teiki-mamori
```

AIX ダウンロード（v1.1.0）：[teiki-mamori.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/teiki-mamori.aix)

![描画図](../../screenshots/teiki-mamori/proposal-teiki-mamori-drawn.png)

駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る。JP28、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

JR定期、地下鉄定期、バス定期

## 場面

駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る

## 方向構成

駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る |
| record | record |

## 内容集

JR定期、地下鉄定期、バス定期

## セッションをまたぐ保存

`teikiMamoriV1`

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

![preview-teiki-mamori-check-s2.png](../../screenshots/teiki-mamori/preview-teiki-mamori-check-s2.png)
![preview-teiki-mamori-check.png](../../screenshots/teiki-mamori/preview-teiki-mamori-check.png)
![preview-teiki-mamori-index.png](../../screenshots/teiki-mamori/preview-teiki-mamori-index.png)
![preview-teiki-mamori-record-s2.png](../../screenshots/teiki-mamori/preview-teiki-mamori-record-s2.png)
![preview-teiki-mamori-record.png](../../screenshots/teiki-mamori/preview-teiki-mamori-record.png)

## 審査提出資料

Feature Description: 駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 定期まもり — 駅の改札口が前景に並び、三枚の定期券が扇状に浮かぶ；忘れ物チェックでは開いたカバンの中の財布・定期券・鍵など六品が光る

Preview Media: [preview-teiki-mamori-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/teiki-mamori/preview-teiki-mamori-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 定期まもり |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP28 |
| 状態 | 実機未検証 |
