# 秋ゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-aki-matsuri-game-shuu
```

AIX ダウンロード（v1.1.0）：[aki-matsuri-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/aki-matsuri-game-shuu.aix)

![描画図](../../screenshots/aki-matsuri-game-shuu/proposal-aki-matsuri-game-shuu-drawn.png)

秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る。JP54、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

月見数え、栗拾い数え、紅葉色当て、秋刀魚方向当て、収穫クイズ、きのこ数え、団子積み順、コスモス色当て、稲刈りリズム、ハロウィン仮装当て、さつまいも数え、ぶどう色当て、月見団子計算、紅葉ステップ、秋祭りくじ、柿数え、すすき方向当て、秋の味覚当て、焼き芋数え、紅葉狩り記録

## 場面

秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る

## 方向構成

秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| index | 秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る |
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

月見数え、栗拾い数え、紅葉色当て、秋刀魚方向当て、収穫クイズ、きのこ数え、団子積み順、コスモス色当て、稲刈りリズム、ハロウィン仮装当て、さつまいも数え、ぶどう色当て、月見団子計算、紅葉ステップ、秋祭りくじ、柿数え、すすき方向当て、秋の味覚当て、焼き芋数え、紅葉狩り記録

## セッションをまたぐ保存

`akiMatsuriGameShuuV1`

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

![preview-aki-matsuri-game-shuu-index.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-index.png)
![preview-aki-matsuri-game-shuu-t01-s2.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t01-s2.png)
![preview-aki-matsuri-game-shuu-t01.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t01.png)
![preview-aki-matsuri-game-shuu-t02.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t02.png)
![preview-aki-matsuri-game-shuu-t03.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t03.png)
![preview-aki-matsuri-game-shuu-t04.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t04.png)
![preview-aki-matsuri-game-shuu-t05.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t05.png)
![preview-aki-matsuri-game-shuu-t06.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t06.png)
![preview-aki-matsuri-game-shuu-t07.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t07.png)
![preview-aki-matsuri-game-shuu-t08.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t08.png)
![preview-aki-matsuri-game-shuu-t09.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t09.png)
![preview-aki-matsuri-game-shuu-t10.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t10.png)
![preview-aki-matsuri-game-shuu-t11.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t11.png)
![preview-aki-matsuri-game-shuu-t12.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t12.png)
![preview-aki-matsuri-game-shuu-t13.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t13.png)
![preview-aki-matsuri-game-shuu-t14.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t14.png)
![preview-aki-matsuri-game-shuu-t15.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t15.png)
![preview-aki-matsuri-game-shuu-t16.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t16.png)
![preview-aki-matsuri-game-shuu-t17.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t17.png)
![preview-aki-matsuri-game-shuu-t18.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t18.png)
![preview-aki-matsuri-game-shuu-t19.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t19.png)
![preview-aki-matsuri-game-shuu-t20.png](../../screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-t20.png)

## 審査提出資料

Feature Description: 秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 秋ゲーム集 — 秋祭りの櫓と提灯・満月・紅葉の大木、20のゲームが屋台の提灯札と小景（月、栗、紅葉、秋刀魚、きのこ、団子、コスモス、稲穂、かぼちゃ、さつまいも、ぶどう、柿、すすき）として下がり、選んだ札が光る

Preview Media: [preview-aki-matsuri-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/aki-matsuri-game-shuu/preview-aki-matsuri-game-shuu-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 秋ゲーム集 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP54 |
| 状態 | 実機未検証 |
