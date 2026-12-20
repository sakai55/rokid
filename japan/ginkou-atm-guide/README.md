# 銀行ATM案内

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-ginkou-atm-guide
```

**AIX 直リンクダウンロード**（最新 v1.1.0）：[ginkou-atm-guide.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/ginkou-atm-guide.aix)

![仕組みの描画：ATM機の正面そのものが画面で、六つの手続きは機体の六つの口、選んだ引き出しの口からお札が出て光っている](../../screenshots/ginkou-atm-guide/proposal-ginkou-atm-guide-drawn.png)

> *ATMの正面がそのまま画面になる。* JP69 · 日本在地 × 指向性 × 注意力 × バリアフリー。v1.1.0 の画面はATM機の正面そのもの：六つの手続きは機体の六つの口（お札の出口・封筒の投入口・キーパッド・画面・通帳口・カード口）で、頭を向けて選んだ口が光る。確かめの画面では明細紙が一枚ずつ吐き出されて済みの印が付き、記録の画面では明細紙が積み上がる。

## なぜ作るか — 両手がふさがったままATMの前で

銀行のATMの前で困るのは、たいてい両手に荷物を持っているときだ。財布と通帳と買い物袋を抱えたまま、画面の小さい文字を読み、金額を確かめ、暗証番号を入れ、明細を受け取る。その段取りを一つでも飛ばすと、明細を取り忘れたり、金額を確かめないまま進んだりする。

この台は段取りを眼鏡側に置く。頭を向ければ手続きが選べ、うなずけば確かめることが一つずつ進み、4つ終えたら明細紙に済みの印がそろって記録が残る。手は荷物を持ったままでいい。

## なぜ眼鏡か — スマホ・時計・イヤホンとの違い

- **スマホ**：メモアプリを開くにも手が要る。ATMの前で一番使えないのが、その手だ。
- **時計**：腕を上げれば見えるが、確かめることを一つずつ進める操作はもう片方の手が要る。
- **イヤホン**：読み上げはできるが、どの口が選ばれているか、今いくつ確かめたかは目で見たい。
- **眼鏡**：ATMの正面を描いた画面が視線の中にあり、頭の向きで口を選び、うなずきで確かめが進む。見るものと操作するものが同じ場所にある。

## 機能

銀行のATMの前で、両手に荷物を持った人が、頭を向けて手続きを選び、うなずいて一つずつ確かめ、終わったら記録を残す。手続き6つ×確かめること4つ、全部で24の確かめどころ。

## シーン

銀行のATMの前で、両手に荷物を持った人が、頭を向けて手続きを選び、うなずいて一つずつ確かめ、終わったら記録を残す。

## 方向構成

日本在地 × 指向性 × 注意力 × バリアフリー。指向性は手続きを選ぶ役目、注意力は確かめることを一つずつ守る役目、バリアフリーは年を重ねた人にも分かりやすい段取りの役目。

## 眼鏡だけの能力

視線と頭の向きの合わせ技：両手に荷物を持っていても、頭を向ければ手続きが選べ、うなずくだけで一つずつ確かめられる。接線：pages/index/index.ink の _startSensor（AbsoluteOrientationSensor、存在性ガード）＋ _onYaw（±0.35 で手続きを替え、正面に戻ると再び構える）＋ onHeadGesture('nod') が主確認と同じ。センサーが使えないときは描かれたラベルで手続きを選べ、センサー読取失敗は E7001 を出す。

## ページ

3ページとも canvas 描画（480×352、単色の緑の階調）、ページごとに構図が違い、選択枠も行の並びもない：

| ページ | 画面 |
|---|---|
| pages/index | ATM機の正面。六つの手続きは機体の六つの口で、選んだ口が光り、脇に手続き名と確かめた数が点で出る |
| pages/guide | 機体の脇から明細紙が吐き出され、確かめること4つが一行ずつ、済むたび済みの印が付く |
| pages/record | 吐き出し口の下に明細紙が積み上がり、直近の手続き名と合計件数が見える |

## 内容集

手続き6つ（引き出し／預け入れ／振り込み／残高照会／通帳記帳／暗証番号変更）×確かめること4つ（案内を読んだ／金額を確かめた／暗証番号を入れた／明細を受け取った）、全部で24の確かめどころ。記録は件数で数える。

## セッションをまたぐ保存

保存キー `ginkouAtmGuideV1`（選んだ手続き、手続きごとの確かめた数、ATM案内の記録、lastError）。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | この台での役目 |
|---|---|---|
| 単指タップ | Enter | 焦点のある描画ラベルを実行（確かめに行く／確かめる／記録を残す等） |
| 上下スワイプ | ArrowUp / ArrowDown | 描画ラベルの間で焦点を移すだけ。スワイプでは実行しない |
| 頭を向ける | AbsoluteOrientationSensor の yaw | 左で前の手続き、右で次の手続き、正面で止まる |
| うなずき | onHeadGesture('nod') | 主確認（手続きを開く、確かめを一つ進める） |
| ダブルタップ | Backspace | 前のページへ戻る |

ラベルはボタンではなく canvas に描かれている：シミュレーターのスワイプ（keyup のみ）では焦点が移るだけで実行せず、長押しを離しても二度実行しない。実行はタップとうなずきだけ。

## エラーコード

失敗したとき眼鏡には裸のコードだけが出て、最新のエラーは保存の `lastError` に残る（裸コード、この台の slug、版、原文）。この台で出るのは：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

## 判定の説明

手続き6つ×確かめること4つの段取り台であり、お金の動きそのものは行わない。銀行アプリの代わりではなく、ATMの前での確かめ忘れを防ぐための案内として置く。

## 正直な境界

- 手続きの中身は案内どおりで、銀行ごとの画面とちがうところがある。
- お金の動きはこの台では行わない。ATMの画面が正しい。
- センサーが使えないときは描かれたラベルで手続きを選べる。
- プレビューの宿主には頭部センサーがなく、うなずきもできない。頭を向けて選ぶ状態はプレビュー画像では再現できず、同じ処理を描画ラベルで進めている。実機での確認はまだ。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 の眼鏡画面、2倍出力 960×704）：

![preview-ginkou-atm-guide-index.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-index.png)
![preview-ginkou-atm-guide-guide.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-guide.png)
![preview-ginkou-atm-guide-guide-s2.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-guide-s2.png)
![preview-ginkou-atm-guide-record.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-record.png)

## 提審資料

### Feature Description

銀行のATMの正面そのものを画面に描いた案内台。両手に荷物を持ったまま、頭を向けて六つの手続き（引き出し・預け入れ・振り込み・残高照会・通帳記帳・暗証番号変更）から機体の口を選び、うなずいて四つの確かめを一つずつ終えると、明細紙に済みの印がそろって記録が残る。スワイプは焦点を移すだけ、実行はタップとうなずきだけ。お金の動きは行わず、センサーが使えなければ裸のエラーコードを出す。

### Opening Message

銀行のATMへようこそ。頭を向けて手続きを選び、うなずいて確かめよう。

### Preview Media

[preview-ginkou-atm-guide-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-video.mp4)
![preview-ginkou-atm-guide-index.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-index.png)
![preview-ginkou-atm-guide-guide.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-guide.png)
![preview-ginkou-atm-guide-guide-s2.png](../../screenshots/ginkou-atm-guide/preview-ginkou-atm-guide-guide-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版ATM正面の画面（3ページ canvas：六つの口で手続き選択、明細紙の確かめ、明細紙の積み上がる記録）；仕組みの描画 proposal-ginkou-atm-guide-drawn.png；15秒プレビュー動画の撮り直し；keyup の対照台帳（シミュレーターのスワイプは焦点移動のみ、長押しで二度実行しない、GlobalHook は無視）
- Improvements: 各ページの def に navigationBarTitleText（aix check がきれい）；描画の部品を lib.js に集約；ボタンに代えて canvas にラベルを描画；README を解説の形に作り直し
- Fixes: なし（仕組み、内容集、接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；手続き6つ×確かめること4つ、頭の向きで選択、うなずきで確かめ、記録をセッションをまたいで保存

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未確認 |
