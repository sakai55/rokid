# 駅弁えらび

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-ekiben-erabi
```

AIX ダウンロード（v1.1.0）：[ekiben-erabi.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ekiben-erabi.aix)

![描画図](../../screenshots/ekiben-erabi/proposal-ekiben-erabi-drawn.png)

駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る。JP31、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

牛肉弁当、海鮮弁当、幕の内弁当、鶏めし弁当、鮭弁当、野菜弁当、カツサンド、おにぎりセット

## 場面

駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る

## 方向構成

駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| index | 駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る |
| quiz | quiz |
| record | record |

## 内容集

牛肉弁当、海鮮弁当、幕の内弁当、鶏めし弁当、鮭弁当、野菜弁当、カツサンド、おにぎりセット

## セッションをまたぐ保存

`ekibenErabiV1`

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

![preview-ekiben-erabi-index.png](../../screenshots/ekiben-erabi/preview-ekiben-erabi-index.png)
![preview-ekiben-erabi-quiz-s2.png](../../screenshots/ekiben-erabi/preview-ekiben-erabi-quiz-s2.png)
![preview-ekiben-erabi-quiz.png](../../screenshots/ekiben-erabi/preview-ekiben-erabi-quiz.png)
![preview-ekiben-erabi-record-s2.png](../../screenshots/ekiben-erabi/preview-ekiben-erabi-record-s2.png)
![preview-ekiben-erabi-record.png](../../screenshots/ekiben-erabi/preview-ekiben-erabi-record.png)

## 審査提出資料

Feature Description: 駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 駅弁えらび — 駅の弁当売店の棚：八つの駅弁箱がそれぞれの中身の絵（牛肉、海鮮、幕の内、鶏めし、鮭、野菜、カツサンド、おにぎり）を描いて並び、選んだ箱が前に出て光る

Preview Media: [preview-ekiben-erabi-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ekiben-erabi/preview-ekiben-erabi-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 駅弁えらび |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP31 |
| 状態 | 実機未検証 |
