# 桜ゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-sakura-game-shuu
```

AIX ダウンロード（v1.1.0）：[sakura-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/sakura-game-shuu.aix)

![描画図](../../screenshots/sakura-game-shuu/proposal-sakura-game-shuu-drawn.png)

大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う。JP64、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

桜の花数え、桜の向き、桜クイズ、花見弁当の段取り、桜の算数、花びら数え、風の向き、花見クイズ、桜茶の段取り、花見の算数、つぼみ数え、枝の向き、桜の名所クイズ、桜餅の段取り、団子の算数、桜の木数え、桜吹雪の向き、春クイズ、花見の片付け、桜の記録

## 場面

大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う

## 方向構成

大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| g01 | g01 |
| g02 | g02 |
| g03 | g03 |
| g04 | g04 |
| g05 | g05 |
| g06 | g06 |
| g07 | g07 |
| g08 | g08 |
| g09 | g09 |
| g10 | g10 |
| g11 | g11 |
| g12 | g12 |
| g13 | g13 |
| g14 | g14 |
| g15 | g15 |
| g16 | g16 |
| g17 | g17 |
| g18 | g18 |
| g19 | g19 |
| g20 | g20 |
| index | 大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う |

## 内容集

桜の花数え、桜の向き、桜クイズ、花見弁当の段取り、桜の算数、花びら数え、風の向き、花見クイズ、桜茶の段取り、花見の算数、つぼみ数え、枝の向き、桜の名所クイズ、桜餅の段取り、団子の算数、桜の木数え、桜吹雪の向き、春クイズ、花見の片付け、桜の記録

## セッションをまたぐ保存

`sakuraGameShuuV1`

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

![preview-sakura-game-shuu-g01-s2.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g01-s2.png)
![preview-sakura-game-shuu-g01.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g01.png)
![preview-sakura-game-shuu-g02.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g02.png)
![preview-sakura-game-shuu-g03.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g03.png)
![preview-sakura-game-shuu-g04.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g04.png)
![preview-sakura-game-shuu-g05.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g05.png)
![preview-sakura-game-shuu-g06.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g06.png)
![preview-sakura-game-shuu-g07.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g07.png)
![preview-sakura-game-shuu-g08.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g08.png)
![preview-sakura-game-shuu-g09.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g09.png)
![preview-sakura-game-shuu-g10.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g10.png)
![preview-sakura-game-shuu-g11.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g11.png)
![preview-sakura-game-shuu-g12.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g12.png)
![preview-sakura-game-shuu-g13.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g13.png)
![preview-sakura-game-shuu-g14.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g14.png)
![preview-sakura-game-shuu-g15.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g15.png)
![preview-sakura-game-shuu-g16.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g16.png)
![preview-sakura-game-shuu-g17.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g17.png)
![preview-sakura-game-shuu-g18.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g18.png)
![preview-sakura-game-shuu-g19.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g19.png)
![preview-sakura-game-shuu-g20.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-g20.png)
![preview-sakura-game-shuu-index.png](../../screenshots/sakura-game-shuu/preview-sakura-game-shuu-index.png)

## 審査提出資料

Feature Description: 大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 桜ゲーム集 — 大きな桜の木が画面いっぱい：太い幹と枝、樹冠に20のゲームが花びら札と小景（花、弁当箱、湯呑み、つぼみ、桜餅、団子串など）として下がり、花びらが舞う

Preview Media: [preview-sakura-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/sakura-game-shuu/preview-sakura-game-shuu-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 桜ゲーム集 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP64 |
| 状態 | 実機未検証 |
