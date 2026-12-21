# 鍋料理ステップ

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-nabe-cook-steps
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[nabe-cook-steps.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nabe-cook-steps.aix)

![仕組みの描画：蓋が半開きの土鍋の断面、湯気の帯、白菜・豆腐・きのこ・肉が汁に浮沈し、六つの段階の具材が順に鍋へ落ちる](../screenshots/nabe-cook-steps/proposal-nabe-cook-steps-drawn.png)

> *土鍋そのものが画面、具材が落ちる順番が手順。* JP55・日本在地 × 路縁坡 × 注意力。v1.1.0 の画面は土鍋の断面そのもの：蓋は右へずれて半開き、開いた側から湯気の帯が立ち、白菜・豆腐・きのこ・肉が汁に半分沈んで浮く。六つの段階は包丁とまな板、お玉、白菜、肉、味見の匙、うどんの束として鍋の上に並び、選んだ具材が光って鍋へ落ちる。手順頁は今の段階の具材が湯気の上に大きく浮き、四つの手順は鍋へ落ちる具材の沈み具合で進む。記録頁は出来上がった鍋が棚に並ぶ。冬の鍋料理で両手がふさがったまま、うなずいて手順を進める。

## なぜ作るか — 手は濡れている、鍋は待たない

鍋料理は順番の料理である。白菜ときのこを先に入れて火を通し、肉は後から、しめのうどんは最後。ところが調理者の手は野菜を洗って濡れ、肉を切って汚れ、スマホのレシピには触れない。段階を一つ飛ばすと、肉は固くなり、野菜は煮崩れる。この Agent は手順を目の前に置き、うなずくだけで次へ進める：6段階24手順を終えたら一鍋の記録が残る。

## なぜ眼鏡か — スマホ・時計・イヤホンとの違い

- **スマホ**：レシピを開くには濡れた手を拭いて画面を触る必要があり、湯気で画面も曇る。
- **時計**：小さな画面の手順一覧は、鍋を見ながらでは読めない。
- **イヤホン**：手順を読み上げられても、今どの段階の何番目かは目で確かめられない。
- **眼鏡**：手順が鍋の向こう側、視線の先に浮く。うなずきで次へ進み、両手は食材と鍋から離れない。具材が鍋へ落ちる絵そのものが、今どこまで進んだかを示す。

独占性は姿勢にある：手が濡れて触れないときに、目の前の手順をうなずきで進める。それ以外は家庭の鍋料理の目安であり、味見は本人が行う。

## 機能

冬の鍋料理で、両手がふさがったままうなずいて手順を進め、6段階24手順を終えたら一鍋の記録を残す。段階を選んで開き、うなずきで四つの手順を進め、仕上げで記録へ。三つの頁で閉環し、鍋のたびに繰り返し使える。

## 場面

日本の家庭で鍋料理を作る人が、両手がふさがったまま眼鏡で手順を進め、一鍋を終える。

## 方向構成

日本在地 × 路縁坡（手がふさがった調理者への配慮）× 注意力（手順の守候）。路縁坡は濡れた手・汚れた手でも使えるうなずき操作を、注意力は段階と手順の順番を守ることを担う。

## 眼鏡独占能力

眼前での段階指引＋両手がふさがったままのうなずき推進：手が濡れてスマホに触れないとき、目の前の手順をうなずきで進める。接線：`pages/steps/index.ink` の `primaryTap`（うなずきで次手順、終われば仕上げへ）＋ `onHeadGesture`。スマホのレシピアプリでは同じ流れに乾いた手が要る。独占性は計算ではなく姿勢にある。

## ページ

三頁とも canvas 描画（480×352、単色緑の階調）で、頁ごとに構図が異なり、選択枠や行の並びはない：

| ページ | 画面 |
|---|---|
| pages/index | 蓋半開きの土鍋断面と湯気の帯。六つの段階の具材が鍋の上に並び、選んだ具材が光って落ちる |
| pages/steps | 今の段階の具材が湯気の上に大きく浮き、四つの手順は鍋へ落ちる具材の沈みで進む。終われば蓋が閉まる |
| pages/record | 出来上がった鍋が棚に並び、空き場所は破線の鍋が待つ |

## 内容集

6段階×4手順＝24手順（下ごしらえ／だしと鍋つゆ／野菜を入れる／肉と魚介を入れる／煮込みと味見／しめと片付け）。各段階の手順は、野菜を洗って切ることから鍋を洗うことまで、家庭の鍋料理の一巡である。

## セッションをまたぐ永続化

保存キー `nabeCookStepsV1`（選択段階・一鍋記録・lastError）。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャ対応

| ジェスチャ（つるのタッチパッド） | キーイベント | 本台の役割 |
|---|---|---|
| 単指タップ | Enter | 現在の焦点ラベルを実行（手順を開く／次へ進む／仕上げ／読み上げ等） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベル間で焦点を移すだけ、スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（最初の頁は手順を開く、手順頁は次へ進む） |
| ダブルタップ | Backspace | 前の頁へ戻る |

ラベルは canvas に描かれ、ボタンではない：シミュレータのスワイプは焦点を移すだけで発火せず、長押しを離しても二度実行しない。実行はタップとうなずきだけである。

## エラーコード

失敗時は眼鏡に裸のコードだけを表示し、最新のエラーは保存の `lastError`（裸コード・本台 slug・版・原文）に書く。本台で表示しうるもの：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗

## 判定説明

既定のレシピ表示との区別は、手順が鍋へ落ちる具材として描かれ、うなずきで進むことにある。段階の順番そのものが画面であり、一覧の言い換えではない。記録は四つの手順を終えて仕上げを押した鍋だけに残り、途中の段階は記録にならない。

## 誠実な境界

- 塩加減や火の通りは測らない。味見は本人が行う。
- 手順は家庭の鍋料理の目安で、店のレシピではない。
- プレビュー宿主には頭部ジェスチャがない：うなずき推進はプレビューでは到達できず、ラベルのタップで代わりに実演する。実機検証は未了である。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 の眼鏡画布、2倍出力 960×704）：

![preview-nabe-cook-steps-index.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-index.png)
![preview-nabe-cook-steps-steps.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-steps.png)
![preview-nabe-cook-steps-steps-s2.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-steps-s2.png)
![preview-nabe-cook-steps-record.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-record.png)

## 審査提出資料

### Feature Description

冬の鍋料理で、両手がふさがったままうなずいて手順を進め、6段階24手順を終えたら一鍋の記録を残す。画面は土鍋の断面：蓋半開き、湯気の帯、白菜・豆腐・きのこ・肉が浮沈し、段階の具材が順に鍋へ落ちる。手順頁は今の具材が湯気の上に大きく浮き、記録頁は出来上がった鍋が棚に並ぶ。スワイプで焦点、タップかうなずきで確認、失敗は裸のエラーコードで知らせる。

### Opening Message

手が濡れていても大丈夫。土鍋の上の具材を見て、うなずくだけで次の手順へ。

### Preview Media

[preview-nabe-cook-steps-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nabe-cook-steps/preview-nabe-cook-steps-video.mp4)
![preview-nabe-cook-steps-index.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-index.png)
![preview-nabe-cook-steps-steps.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-steps.png)
![preview-nabe-cook-steps-record.png](../screenshots/nabe-cook-steps/preview-nabe-cook-steps-record.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の土鍋断面画面（三頁 canvas：具材が落ちる段階選択、湯気の上の今の具材、棚に並ぶ出来上がった鍋）；仕組みの描画 proposal-nabe-cook-steps-drawn.png；15秒プレビュー動画の撮り直し；keyup 対応台帳により、シミュレータのスワイプは焦点移動だけ、長押しを離しても二度実行しない
- Improvements: 各頁 def に navigationBarTitleText を併記（aix check 診断なし）；描画原語を lib.js に集約；ボタンに代わりラベルを canvas に描画；README を解説の叙事で作り直し
- Fixes: なし（仕組み・内容集・API 接線・保存キー・エラーコード・権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；6段階24手順、うなずきで手順推進、仕上げで一鍋記録をセッションをまたいで保存

## 機器テスト情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 未実機検証 |
