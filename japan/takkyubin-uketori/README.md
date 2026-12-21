# 宅配便受け取り

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-takkyubin-uketori
```

AIX ダウンロード（v1.1.0）：[takkyubin-uketori.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/takkyubin-uketori.aix)

![描画図](../../screenshots/takkyubin-uketori/proposal-takkyubin-uketori-drawn.png)

宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ。JP34、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

衣類、食品、日用品、書籍、家電小物、贈り物

## 場面

宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ

## 方向構成

宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ |
| record | record |

## 内容集

衣類、食品、日用品、書籍、家電小物、贈り物

## セッションをまたぐ保存

`takkyubinUketoriV1`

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

![preview-takkyubin-uketori-check-s2.png](../../screenshots/takkyubin-uketori/preview-takkyubin-uketori-check-s2.png)
![preview-takkyubin-uketori-check.png](../../screenshots/takkyubin-uketori/preview-takkyubin-uketori-check.png)
![preview-takkyubin-uketori-index.png](../../screenshots/takkyubin-uketori/preview-takkyubin-uketori-index.png)
![preview-takkyubin-uketori-record.png](../../screenshots/takkyubin-uketori/preview-takkyubin-uketori-record.png)

## 審査提出資料

Feature Description: 宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 宅配便受け取り — 宅配トラックと玄関：荷台に六つの荷物（衣類の箱、冷蔵箱、日用品の袋、書籍の束、家電の箱、リボン箱）が各形で積まれ、玄関と宅配ボックスが脇に立つ

Preview Media: [preview-takkyubin-uketori-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/takkyubin-uketori/preview-takkyubin-uketori-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 宅配便受け取り |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP34 |
| 状態 | 実機未検証 |
