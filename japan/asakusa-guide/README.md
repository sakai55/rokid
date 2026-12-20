# 浅草仲見世の買い物

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-asakusa-guide
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[asakusa-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/asakusa-guide.aix)

![仕組みの描画：仲見世通りと雷門、大きな提灯が門に下がり、参道の両側に暖簾の屋台が並び、選んだ屋台が光る](../../screenshots/asakusa-guide/proposal-asakusa-guide-drawn.png)

> *参道そのものが画面になる。* JP65 · 日本在地 × 指向性 × 注意力 × 路縁坡。v1.1.0 の画面は仲見世通りそのもの：雷門の大きな提灯が参道の奥に下がり、両側に暖簾の屋台が三軒ずつ並ぶ。せんべい、人形焼き、雷おこし、手ぬぐい、扇子、土産物の品物が屋台ごとに描かれ、選んだ屋台が光る。確認のページでは品物が大きく、値・色・個・袋の判が一つずつ押される。記録のページは参道の完成度。

## なぜ作るか — 両手に袋を持ったまま買い物は続く

仲見世の買い物は、両手が空いているときには終わらない。一軒目で袋が増え、二軒目で両手がふさがり、それでも屋台は続く。値段を見て、色と柄を選んで、個数を数えて、袋に入れてもらう——この四つの確認を、携帯電話を取り出さずに進めたい。

このエージェントは順番を変える。頭を向ければ屋台が選べ、うなずけば確認が一つ進み、次の確認が声で聞ける。両手は袋を持ったまま。

## なぜ眼鏡か — 携帯電話・腕時計・イヤホンとの違い

- **携帯電話**：メモは正確でも、袋を持った手では取り出せない。立ち止まって荷物を置く場所も人混みにはない。
- **腕時計**：腕を上げれば見えるが、屋台の選択も確認の進行ももう一方の手がいる。
- **イヤホン**：次の確認は読めるが、どの屋台を選んでいるか、四つのうち何番目かは見えない。
- **眼鏡**：参道の絵が視線の中にあり、頭の向きで屋台を選び、うなずきで判が押される。選ぶ方向と進める合図が、体の動きそのものになる。

指向性はここでは飾りではない。左を向けば前の屋台、右を向けば次の屋台、まっすぐで止まる——参道を歩く向きと選ぶ向きが一致する。

## 機能

浅草仲見世で買い物する人が両手に袋を持ったまま、頭の向きで屋台を選び、うなずきで4つの確認を一つずつ進め、買い終えたら記録する。屋台6×確認4の24点。

## シーン

浅草仲見世で買い物する人が両手に袋を持ったまま、頭の向きで屋台を選び、うなずきで確認を進め、買い終えたら記録する。

## 方向構成

日本在地 × 指向性（頭を向けて屋台を選ぶ）× 注意力（4項目の逐項確認）× 路縁坡（両手がふさがったまま歩く買い物客）。指向性は屋台の選択を担い、注意力は確認を一つずつ進めることを担い、路縁坡は両手がふさがった状態での利用を担う。

## 眼鏡だけの能力

視線と頭の方向の連携：両手に袋を持っていると携帯電話を取り出せないが、頭を向けるだけで屋台が選べ、うなずくだけで確認が進み、次の確認が声で聞ける。接線：pages/index/index.ink の _startSensor（AbsoluteOrientationSensor、存在性ガード）と _onYaw（±0.35 で屋台を切替、まっすぐで再武装）＋ onHeadGesture('nod') が primaryTap と同じ確認。センサーが使えないときはラベルで選べ、センサー読取失敗は E7001 を出す。権限の宣言はなく、音声読み上げはホスト管理。

## ページ

三ページとも canvas 描画（480×352、単色の緑の階調）で、構図は互いに異なり、選択枠や項目行はない：

| ページ | 画面 |
|---|---|
| pages/index | 雷門の提灯と仲見世通り：両側に暖簾の屋台が三軒ずつ、品物と確認の点つき、選んだ屋台が光る |
| pages/detail | 選んだ屋台の品物が大きく、右に値・色・個・袋の判が一つずつ押される |
| pages/record | 参道の屋台が確認ずみの軒だけ光り、買い物の袋が並ぶ |

## 内容集

屋台 6 つ（せんべい屋／人形焼き屋／雷おこし屋／手ぬぐい屋／扇子屋／土産物屋）×確認 4 つ（値段を確認した／色・柄を確認した／個数を確認した／袋に入れた）、合計 24 点。記録は件数で数える。

## セッションをまたぐ保存

保存キー `asakusaGuideV1`。選んだ屋台、屋台ごとの確認ずみ項目数、買い物記録の配列、lastError を保存する。

## 権限

権限なし。音声読み上げに権限はいらない。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | この台の役割 |
|---|---|---|
| 単指タップ | Enter | 現在の焦点ラベルを実行（確認へ／次の屋台／確認する／買い物記録など） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベルの間で焦点を移す。スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（屋台を開く、確認を一つ進める） |
| ダブルタップ | Backspace | 前のページへ戻る |

ラベルは canvas に描かれたもので、ボタンではない。シミュレーターのスワイプは焦点だけを移し、長押しを離しても二度実行しない。実行はタップとうなずきだけ。屋台の選択は頭の向きでもできる（眼鏡だけの能力を参照）。

## エラーコード

失敗したときは画面に裸のコードだけを出し、最新の失敗を保存の `lastError`（裸コード、この台の slug、バージョン、原文）に残す。表示されうるのは：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

## 判定説明

屋台6×確認4の24点は仲見世の買い物に固有の組み合わせで、他の買い物系の台とは屋台も確認項目も重ならない。

## 正直な境界

- 値段と個数は屋台の表示が正解で、なかの目録は目安です。
- 4つ確認していない屋台は記録しません。
- センサーが使えないときはラベルで屋台を選びます。
- プレビューのホストには頭部センサーがないため、頭の向きでの屋台選択はプレビューでは到達できず、ラベルで進める。実機の検証はこれから。

## プレビュー画像

v1.1.0 のローカルプレビュー描画（480×352 の眼鏡画面、2倍出力 960×704）：

![preview-asakusa-guide-index.png](../../screenshots/asakusa-guide/preview-asakusa-guide-index.png)
![preview-asakusa-guide-detail.png](../../screenshots/asakusa-guide/preview-asakusa-guide-detail.png)
![preview-asakusa-guide-detail-s2.png](../../screenshots/asakusa-guide/preview-asakusa-guide-detail-s2.png)
![preview-asakusa-guide-record.png](../../screenshots/asakusa-guide/preview-asakusa-guide-record.png)

## 提審資料

### Feature Description

浅草仲見世で買い物する人が両手に袋を持ったまま、頭の向きで屋台を選び、うなずきで4つの確認を一つずつ進め、買い終えたら記録する。雷門の提灯と暖簾の屋台が参道として描かれ、選んだ屋台が光り、確認は値・色・個・袋の判で進む。屋台6×確認4の24点、記録はセッションをまたいで残る。

### Opening Message

仲見世で両手がふさがっていても大丈夫。頭を向けて屋台を選び、うなずいて確認を進めよう。

### Preview Media

[preview-asakusa-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/asakusa-guide/preview-asakusa-guide-video.mp4)
![preview-asakusa-guide-index.png](../../screenshots/asakusa-guide/preview-asakusa-guide-index.png)
![preview-asakusa-guide-detail.png](../../screenshots/asakusa-guide/preview-asakusa-guide-detail.png)
![preview-asakusa-guide-record.png](../../screenshots/asakusa-guide/preview-asakusa-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の仲見世通り画面（三ページ canvas：提灯と屋台の選択、品物の拡大と確認の判、参道の完成度）；仕組みの描画 proposal-asakusa-guide-drawn.png；15秒プレビュー動画の撮り直し；keyup の対応帳簿でスワイプは焦点だけを移し、長押しで二度実行しない
- Improvements: 各ページの def に navigationBarTitleText（aix check がきれい）；描画の部品を lib.js に集約；ボタンではなく canvas のラベル；README を解説の形に作り直し
- Fixes: なし（仕組み、内容集、API の接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；屋台6つ×確認4つ、頭の向きで選択、うなずきで確認、買い物記録の保存

## デバイス試験情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
