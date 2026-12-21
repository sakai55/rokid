# デパ地下の買い物

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-depachika-guide
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[depachika-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/depachika-guide.aix)

![描画図：ガラスケースが横に並ぶデパ地下の売り場列、選んだ鮮魚ケースが明るく開き、ケースごとに惣菜・魚・肉・パン・和菓子・ケーキの小景が入っている](../../screenshots/depachika-guide/proposal-depachika-guide-drawn.png)

> *ショーケース列がそのまま画面。* JP63 · 日本在地 × 指向性（頭を向けて売り場を選ぶ）× 注意力（4項目の逐項確認）。v1.1.0 の画面はデパ地下のガラスケース列そのもの：六つの売り場はケース内の惣菜・鮮魚・精肉・パン・和菓子・洋菓子の小景で、選んだケースが明るく開く。確認ページではケースが拡大し、値段札・賞味期限カレンダー・保冷剤・袋の四つに済印が押され、記録ページでは買い物袋に買ったものがのぞき、売り場の完成度が印で並ぶ。

## なぜ作ったか — 両手に袋を持ったまま確認したい

デパ地下の買い物は、両手に袋が増えていく買い物だ。惣菜を買って、鮮魚を見て、パンを足して、最後にケーキ。値段と賞味期限を確かめ、保冷剤をもらい、袋に入れたか思い出す。そのたびに携帯電話を取り出す手はないし、確認を飛ばすと家に帰ってから困る。

このエージェントは確認の順番を目の前に置く。頭を向けて売り場を選び、うなずくたびに確認が一つ進み、次の確認が声で聞ける。四つ終えた売り場だけが記録され、買い物袋の完成度として残る。

## なぜ眼鏡か — 携帯電話・時計・イヤホンとの違い

- **携帯電話**：袋を持った手では取り出せない。確認リストはあっても、開く手がない。
- **時計**：手首を上げる動作自体が袋を揺らすし、六つの売り場のケース列は小さい画面に収まらない。
- **イヤホン**：次の確認を読み上げることはできるが、どの売り場のどの確認まで済んだかは見えない。
- **眼鏡**：売り場のケース列が視線の中に並び、頭の向きが選択、うなずきが確認になる。買い物の姿勢のまま確認が進む。

## 機能

デパ地下で買い物する人が両手に袋を持ったまま、頭の向きで売り場を選び、うなずきで4つの確認を一つずつ進め、買い終えたら記録する。売り場6×確認4の24点。選ぶ、確認する、記録する、完成度を見る、が一巡する。

## シーン

デパ地下で買い物する人が両手に袋を持ったまま、頭の向きで売り場を選び、うなずきで確認を進め、買い終えたら記録する。

## 方向構成

日本在地 × 指向性（頭を向けて売り場を選ぶ）× 注意力（4項目の逐項確認）。指向性は売り場の選択を担い、注意力は確認を一つずつ進めることを担う。

## 眼鏡だけの能力

視線と頭の方向の連携：両手に袋を持っていると携帯電話を取り出せないが、頭を向けるだけで売り場が選べ、うなずくだけで確認が進み、次の確認が声で聞ける。接線：pages/index/index.ink の _startSensor（AbsoluteOrientationSensor、存在性ガード）と _onYaw（±0.35 で売り場を切替、まっすぐで再武装）＋ onHeadGesture('nod') が primaryTap と同じ確認。センサーが使えないときは描画ラベルで選べ、センサー読取失敗は E7001 を出す。ラベルは canvas に描かれた絵でボタンではないため、スワイプは焦点だけを移し、実行はタップとうなずきだけが担う。

## ページ

3ページすべて canvas 描画（480×352、単色グリーン）。ページごとに構図が異なり、選択ボックスも項目行もない：

| ページ | 画面 |
|---|---|
| pages/index | ガラスケース六つが横に並び、中に惣菜弁当・魚・肉のスライス・パン・団子・ケーキの小景、選んだケースが明るく開き、確認済みの点がケースの下に並ぶ |
| pages/detail | 選んだケースが拡大し、値段札・賞味期限カレンダー・保冷剤・袋の四つが並んで、済んだものに済印が押される |
| pages/record | 大きな買い物袋から買った売り場の小景がのぞき、下に六売り場の完成印が並ぶ |

## 内容集

売り場 6 つ（惣菜コーナー／鮮魚コーナー／精肉コーナー／パン売り場／和菓子コーナー／洋菓子コーナー）×確認 4 つ（値段を確認した／賞味期限を確認した／保冷剤をもらった／袋に入れた）、合計 24 点。記録は件数で数える。

## セッションをまたぐ保存

保存キー `depachikaGuideV1`。選んだ売り場、売り場ごとの確認ずみ項目数、買い物記録の配列、lastError を保存する。

## 権限

権限なし。音声読み上げに権限はいらない。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチ板） | キー事件 | この台での役割 |
|---|---|---|
| 単指タップ | Enter | 今の焦点ラベルを実行（確認へ・確認する・買い物記録など） |
| 上下スワイプ | ArrowUp / ArrowDown | 描画ラベルの間で焦点だけを移す。スワイプは実行しない |
| うなずき | onHeadGesture('nod') | 主確認と同じ |
| ダブルタップ | Backspace | 戻る |

頭の向きによる売り場選択は頭部方向の入力で、タッチ板スワイプとは分担する。シミュレーターのスワイプ（keyup のみ）では焦点だけが移り、長押しを離しても二重に実行されない。

## エラーコード

失敗したときは画面に裸のコードを出し、lastError にコード・slug・バージョン・原文を残す：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

## 判定説明

売り場6×確認4の24点がこの台の内容集で、四つ確認していない売り場は記録しない判定が、確認を飛ばさない買い物の閉環を担保する。値段と賞味期限は売り場の表示が正解で、なかの目録は目安にすぎない。

## 正直な境界

- 値段と賞味期限は売り場の表示が正解で、なかの目録は目安です。
- 4つ確認していない売り場は記録しません。
- センサーが使えないときは描画ラベルで売り場を選びます。
- プレビュー環境には頭部センサーがなく、頭の向きによる売り場選択は届きません。ラベルでの選択とうなずき代替のタップは届きます。実機検証はまだです。

## プレビュー画像

![preview-depachika-guide-index.png](../../screenshots/depachika-guide/preview-depachika-guide-index.png)
![preview-depachika-guide-detail.png](../../screenshots/depachika-guide/preview-depachika-guide-detail.png)
![preview-depachika-guide-detail-s2.png](../../screenshots/depachika-guide/preview-depachika-guide-detail-s2.png)
![preview-depachika-guide-record.png](../../screenshots/depachika-guide/preview-depachika-guide-record.png)

## 提審資料

### Feature Description

デパ地下で買い物する人が両手に袋を持ったまま、頭の向きで売り場を選び、うなずきで4つの確認を一つずつ進め、買い終えたら記録する。画面はガラスケース列そのもので、惣菜・鮮魚・精肉・パン・和菓子・洋菓子の小景がケースに入り、選んだケースが明るく開く。売り場6×確認4の24点、記録と完成度はセッションをまたいで残る。

### Opening Message

デパ地下で両手がふさがっていても大丈夫。頭を向けて売り場を選び、うなずいて確認を進めよう。

### Preview Media

[preview-depachika-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/depachika-guide/preview-depachika-guide-video.mp4)
![preview-depachika-guide-index.png](../../screenshots/depachika-guide/preview-depachika-guide-index.png)
![preview-depachika-guide-detail.png](../../screenshots/depachika-guide/preview-depachika-guide-detail.png)
![preview-depachika-guide-record.png](../../screenshots/depachika-guide/preview-depachika-guide-record.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版ショーケース列画面（3ページ canvas：ケース列の売り場選択、確認四つへの済印、買い物袋の記録）；機構描画図1枚；15秒プレビュー動画の撮り直し；keyup ペアリング台帳でシミュレーターのスワイプは焦点だけを移し長押しでも二重実行しない
- Improvements: 各ページ def に navigationBarTitleText（aix check クリーン）；描画原語を lib.js に集約；ラベルをボタン代わりに canvas に描画；README を解説叙事で作り直し
- Fixes: なし（機構、内容集、接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；売り場6×確認4、頭の向きで選択・うなずきで確認、買い物記録をセッションをまたいで保存

## デバイス試験情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
