# 公園集合

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-koen-shuugou
```

AIX ダウンロード（v1.1.0）：[koen-shuugou.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/koen-shuugou.aix)

![描画図](../../screenshots/koen-shuugou/proposal-koen-shuugou-drawn.png)

公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く。JP48、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

公園東のベンチ、中央の噴水前、桜の木の下、西のあずまや、池のほとり、南の入口広場

## 場面

公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く

## 方向構成

公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| guide | guide |
| index | 公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く |
| record | record |

## 内容集

公園東のベンチ、中央の噴水前、桜の木の下、西のあずまや、池のほとり、南の入口広場

## セッションをまたぐ保存

`koenShuugouV1`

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

![preview-koen-shuugou-guide.png](../../screenshots/koen-shuugou/preview-koen-shuugou-guide.png)
![preview-koen-shuugou-index.png](../../screenshots/koen-shuugou/preview-koen-shuugou-index.png)
![preview-koen-shuugou-record-s2.png](../../screenshots/koen-shuugou/preview-koen-shuugou-record-s2.png)
![preview-koen-shuugou-record.png](../../screenshots/koen-shuugou/preview-koen-shuugou-record.png)

## 審査提出資料

Feature Description: 公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 公園集合 — 公園の俯瞰図：池と噴水、桜の大木、あずまや、ベンチ、南の入口門と曲がる小径、六つの集合場所が小景として点在し光束が選んだ場所へ届く

Preview Media: [preview-koen-shuugou-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/koen-shuugou/preview-koen-shuugou-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 公園集合 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP48 |
| 状態 | 実機未検証 |
