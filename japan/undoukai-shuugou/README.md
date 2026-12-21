# 運動会集合

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-undoukai-shuugou
```

AIX ダウンロード（v1.1.0）：[undoukai-shuugou.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/undoukai-shuugou.aix)

![描画図](../../screenshots/undoukai-shuugou/proposal-undoukai-shuugou-drawn.png)

万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く。JP51、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

本部テント前、正門前集合柱、体育館入口前、校庭東側ベンチ、保護者席入口、運動場南門前

## 場面

万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く

## 方向構成

万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| guide | guide |
| index | 万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く |
| record | record |

## 内容集

本部テント前、正門前集合柱、体育館入口前、校庭東側ベンチ、保護者席入口、運動場南門前

## セッションをまたぐ保存

`undoukaiShuugouV1`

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

![preview-undoukai-shuugou-guide.png](../../screenshots/undoukai-shuugou/preview-undoukai-shuugou-guide.png)
![preview-undoukai-shuugou-index.png](../../screenshots/undoukai-shuugou/preview-undoukai-shuugou-index.png)
![preview-undoukai-shuugou-record.png](../../screenshots/undoukai-shuugou/preview-undoukai-shuugou-record.png)

## 審査提出資料

Feature Description: 万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 運動会集合 — 万国旗の列が画面を横切り入場門のアーチが立つ校庭、6つの集合場所はテント・集合柱・体育館・ベンチ・保護者席・南門の小景で、選んだ場所に光の筋が届く

Preview Media: [preview-undoukai-shuugou-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/undoukai-shuugou/preview-undoukai-shuugou-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 運動会集合 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP51 |
| 状態 | 実機未検証 |
