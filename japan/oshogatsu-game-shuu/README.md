# お正月ゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-oshogatsu-game-shuu
```

AIX ダウンロード（v1.1.0）：[oshogatsu-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/oshogatsu-game-shuu.aix)

![描画図](../../screenshots/oshogatsu-game-shuu/proposal-oshogatsu-game-shuu-drawn.png)

鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る。JP50、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

羽根つき数え、すごろく進み、かるた取り、独楽回し数え、凧方向当て、餅つきリズム、お年玉計算、書初め字当て、獅子舞ステップ、福袋くじ、門松数え、鏡餅積み順、初詣参拝順、甘酒色当て、雪だるま積み、凧糸長さ当て、かるた読み句当て、独楽色当て、羽子板色当て、正月料理当て

## 場面

鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る

## 方向構成

鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| index | 鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る |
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

羽根つき数え、すごろく進み、かるた取り、独楽回し数え、凧方向当て、餅つきリズム、お年玉計算、書初め字当て、獅子舞ステップ、福袋くじ、門松数え、鏡餅積み順、初詣参拝順、甘酒色当て、雪だるま積み、凧糸長さ当て、かるた読み句当て、独楽色当て、羽子板色当て、正月料理当て

## セッションをまたぐ保存

`oshogatsuGameShuuV1`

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

E3005、E5001、E5002、E7001、E8001

## 判定説明

判定は端末内の記録とセンサー値のみ。位置・時間・結果を捏造しない。プレビューで到達できない状態（位置・向き・実機ジェスチャ）はその旨明記する。

## 正直な限界

プレビュー画像はシミュレータ画面。位置・向きセンサーと実機ジェスチャは未検証。単色緑、480×352 設計。

## プレビュー画像

![preview-oshogatsu-game-shuu-index.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-index.png)
![preview-oshogatsu-game-shuu-t01-s2.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t01-s2.png)
![preview-oshogatsu-game-shuu-t01.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t01.png)
![preview-oshogatsu-game-shuu-t02.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t02.png)
![preview-oshogatsu-game-shuu-t03.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t03.png)
![preview-oshogatsu-game-shuu-t04.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t04.png)
![preview-oshogatsu-game-shuu-t05.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t05.png)
![preview-oshogatsu-game-shuu-t06.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t06.png)
![preview-oshogatsu-game-shuu-t07.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t07.png)
![preview-oshogatsu-game-shuu-t08.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t08.png)
![preview-oshogatsu-game-shuu-t09.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t09.png)
![preview-oshogatsu-game-shuu-t10.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t10.png)
![preview-oshogatsu-game-shuu-t11.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t11.png)
![preview-oshogatsu-game-shuu-t12.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t12.png)
![preview-oshogatsu-game-shuu-t13.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t13.png)
![preview-oshogatsu-game-shuu-t14.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t14.png)
![preview-oshogatsu-game-shuu-t15.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t15.png)
![preview-oshogatsu-game-shuu-t16.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t16.png)
![preview-oshogatsu-game-shuu-t17.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t17.png)
![preview-oshogatsu-game-shuu-t18.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t18.png)
![preview-oshogatsu-game-shuu-t19.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t19.png)
![preview-oshogatsu-game-shuu-t20.png](../../screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-t20.png)

## 審査提出資料

Feature Description: 鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: お正月ゲーム集 — 鳥居と門松・鏡餅が中央に立ち、しめ縄の弧に20の正月ゲームの絵札が下がる（羽根、独楽、凧、餅つき、獅子舞、福袋、雪だるま、おせちなど）、選んだ札が光る

Preview Media: [preview-oshogatsu-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/oshogatsu-game-shuu/preview-oshogatsu-game-shuu-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | お正月ゲーム集 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP50 |
| 状態 | 実機未検証 |
