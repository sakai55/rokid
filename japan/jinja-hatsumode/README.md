# 初詣で参拝

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-jinja-hatsumode
```

AIX ダウンロード（v1.1.0）：[jinja-hatsumode.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/jinja-hatsumode.aix)

![描画図](../../screenshots/jinja-hatsumode/proposal-jinja-hatsumode-drawn.png)

絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る。JP59、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

明治神宮、浅草寺、伏見稲荷、伊勢神宮、出雲大社、厳島神社

## 場面

絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る

## 方向構成

絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| confirm | confirm |
| index | 絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る |
| record | record |

## 内容集

明治神宮、浅草寺、伏見稲荷、伊勢神宮、出雲大社、厳島神社

## セッションをまたぐ保存

`jinjaHatsumodeV1`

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

![preview-jinja-hatsumode-confirm-s2.png](../../screenshots/jinja-hatsumode/preview-jinja-hatsumode-confirm-s2.png)
![preview-jinja-hatsumode-confirm.png](../../screenshots/jinja-hatsumode/preview-jinja-hatsumode-confirm.png)
![preview-jinja-hatsumode-index.png](../../screenshots/jinja-hatsumode/preview-jinja-hatsumode-index.png)
![preview-jinja-hatsumode-record.png](../../screenshots/jinja-hatsumode/preview-jinja-hatsumode-record.png)

## 審査提出資料

Feature Description: 絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 初詣で参拝 — 絵馬掛け所：六つの参拝所は絵馬札として掛かり、選んだ絵馬が揺れて光る

Preview Media: [preview-jinja-hatsumode-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/jinja-hatsumode/preview-jinja-hatsumode-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 初詣で参拝 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP59 |
| 状態 | 実機未検証 |
