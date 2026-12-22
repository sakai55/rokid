# 図書館返却

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-toshokan-kaeshi
```

AIX ダウンロード（v1.1.0）：[toshokan-kaeshi.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/toshokan-kaeshi.aix)

![描画図](../../screenshots/toshokan-kaeshi/proposal-toshokan-kaeshi-drawn.png)

図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る。JP36、v1.1.0 反俗套リファクタ：画面は自ら描画し、選択枠や行リストを使わない。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じ。

## なぜ作るのか

この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

## なぜ眼鏡なのか

スマホはうつむく必要があり、時計は画面が小さく場面全体が入らず、イヤホンは方向も進み具合も見せられない。眼鏡は視線の正面に場面を描き、両手が空く。

## 機能

坊っちゃん、吾輩は猫である、銀河鉄道の夜、人間失格、こころ、雪国、羅生門、蜘蛛の糸

## 場面

図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る

## 方向構成

図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る

## 眼鏡独占能力

一人称で両手フリー：頭の向きとうなずき確認、スワイプは焦点移動のみ、タップかうなずきで実行。センサー配線は下記の通り、失敗は裸コードで報告し沈黙しない。

## ページ

| page | scene |
|---|---|
| check | check |
| index | 図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る |
| record | record |

## 内容集

坊っちゃん、吾輩は猫である、銀河鉄道の夜、人間失格、こころ、雪国、羅生門、蜘蛛の糸

## セッションをまたぐ保存

`toshokanKaeshiV1`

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

![preview-toshokan-kaeshi-check-s2.png](../../screenshots/toshokan-kaeshi/preview-toshokan-kaeshi-check-s2.png)
![preview-toshokan-kaeshi-check.png](../../screenshots/toshokan-kaeshi/preview-toshokan-kaeshi-check.png)
![preview-toshokan-kaeshi-index.png](../../screenshots/toshokan-kaeshi/preview-toshokan-kaeshi-index.png)
![preview-toshokan-kaeshi-record.png](../../screenshots/toshokan-kaeshi/preview-toshokan-kaeshi-record.png)

## 審査提出資料

Feature Description: 図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る。この場面の全手順を目の前の一枚の絵に収める。スマホを取り出さず、リストをめくらず、見て選び、確認し、記録を残せる。

Opening Message: 図書館返却 — 図書館の返却カウンター：返却ポストと返却カート、背後の高い書架と読書灯。八冊の本の背表紙に返却期限の札が付き、選んだ一冊が前に出て光る

Preview Media: [preview-toshokan-kaeshi-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/toshokan-kaeshi/preview-toshokan-kaeshi-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 実機テスト情報

| item | value |
|---|---|
| Studio name | 図書館返却 |
| バージョン | 1.1.0 |
| App Category | 未記入 |
| Agent ID | JP36 |
| 状態 | 実機未検証 |
