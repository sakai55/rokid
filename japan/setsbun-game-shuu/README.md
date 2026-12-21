# 節分ゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-setsbun-game-shuu
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[setsbun-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/setsbun-game-shuu.aix)

![仕組みの描画図：大きな鬼面が中央に座り、まかれた豆二十個が周りに散らばって升にも入り、選んだ豆が光る](../../screenshots/setsbun-game-shuu/proposal-setsbun-game-shuu-drawn.png)

> *鬼面が盤面、まかれた豆がゲームの席。* JP70 · 日本在地 × ゲーム × 指向性 × 注意力。v1.1.0 の画面は節分そのもの：大きな鬼面（角・巻き髪・牙・虎柄の襟）が中央に座り、20本のゲームは周りにまかれた豆の位置——升の中、角のそば、虎柄の上——で、選んだ豆が光って名前が出る。各ゲーム頁はその豆の小景：数える頁は升に豆が増え、順番頁は五つの豆が弧に並び、クイズ頁は三つの大きな豆に選択肢が乗り、方向頁は左・中・右の鬼面に目標の豆が付く。t20 節分記録は鬼面の周りに記録の豆が並び、鬼退治の完成度が見える。

## なぜ作るか — 豆まきの待ち時間を家族で

節分の夜、豆まきの順番を待つあいだ、家族の手は豆と升でふさがっている。スマホを取り出してゲームを開く余裕はないし、子どもに画面を渡せば順番は崩れる。

このエージェントは眼鏡一台を家族で回す前提：うなずくだけで豆が一つ増え、頭を向けて向きを当て、うなずいて決める。得点はゲームごとに決まって、ベストと記録は次も残る。手は升を持ったまま。

## なぜ眼鏡か — スマホ・時計・イヤホンとの違い

- **スマホ**：ゲームは豊富でも、升と豆を持つ手では開けない。渡せば一人のものになる。
- **時計**：小さい画面をもう一方の手でつつく必要があり、家族で囲めない。
- **イヤホン**：問題は読めても、豆が何個増えたか、どの向きが目標かは見えない。
- **眼鏡**：鬼面と豆が視線の中にあり、うなずきと頭の向きだけで遊べる。家族みんなが同じ鬼面を見て声をかけられる。

指向性はここでは遊びの入力そのもの：**頭を向けた向きが答えになる。**

## 機能

節分の待ち時間、家族みんなで眼鏡一台を使って節分のゲーム20本で遊び、ゲームごとに得点を決めて、次も残る。

## シーン

節分の待ち時間、家族みんなで眼鏡一台を使って節分のゲームで遊び、得点を決める。

## 方向構成

日本在地 × ゲーム × 指向性 × 注意力。

## 眼鏡だけの能力

頭の方向の連携＋うなずきが主確認：両手がふさがっていても、頭を向けて向きを選び、うなずくだけで遊べる。接線：全ゲーム頁の onHeadGesture('nod') が primaryTap と同じ主確認、方向ゲーム頁 t05／t08／t13／t18 の _startSensor（AbsoluteOrientationSensor、存在性ガード）＋ _onYaw（yaw が ±0.35 ラジアンを越えると左／右、中位に戻ると再待機）。センサーが使えないときは「次へ」ラベルで向きを選べ、画面にその旨を表示し、センサー読取失敗は E7001 を出す。スマホアプリに置き換えると同じ流れに手と俯きが要る。独自性は姿勢にあり、算法にはない。

## ページ

全21頁 canvas 描画（480×352、単色緑の階調）、頁ごとに構図が異なり、選択枠と項目行はない：

| ページ | 画面 |
|---|---|
| pages/index | 大きな鬼面とまかれた豆二十個、選んだ豆が光り、ベストのある豆は濃く灯る |
| pages/t01 | 豆数え：升の豆がうなずくたび一つ増え、目標10個まで数える |
| pages/t02 | 鬼数え：升の豆がうなずくたび一つ増え、目標12個まで数える |
| pages/t03 | 豆まき順番：五つの豆が弧に並び、豆を用意するから豆を拾うまで順に進む |
| pages/t04 | 節分クイズ：三つの大きな豆に選択肢が乗り、節分にまくものを選ぶ |
| pages/t05 | 鬼方向当て：左・中・右の鬼面、目標の向きに豆の印、頭の向きで当てる6回 |
| pages/t06 | 恵方巻き数え：恵方巻きの断面を添え、升の豆を目標8個まで数える |
| pages/t07 | 恵方巻き順番：海苔を広げるから切らずに食べるまで五つの豆が弧に並ぶ |
| pages/t08 | 豆方向当て：左・中・右の鬼面、目標の向きに豆の印、頭の向きで当てる6回 |
| pages/t09 | 鬼退治順番：豆を手に持つから戸を閉めるまで五つの豆が弧に並ぶ |
| pages/t10 | 恵方巻き色当て：三つの豆にまぐろ・きゅうり・卵、赤い具を選ぶ |
| pages/t11 | 鬼色当て：三つの豆に2本・1本・3本、鬼の角の本数を選ぶ |
| pages/t12 | 豆色当て：三つの豆に茶色・白・赤、まく豆の色を選ぶ |
| pages/t13 | 恵方方向当て：左・中・右の鬼面、目標の向きに豆の印、頭の向きで当てる6回 |
| pages/t14 | 豆計算：三つの豆に14・13・15、8+6の答えを選ぶ |
| pages/t15 | 節分ステップ：恵方を確かめるから福を呼ぶまで五つの豆が弧に並ぶ |
| pages/t16 | 鬼計算：三つの豆に12・11・13、7+5の答えを選ぶ |
| pages/t17 | 福数え：福の円盤を添え、升の豆を目標15個まで数える |
| pages/t18 | 福方向当て：左・中・右の鬼面、目標の向きに豆の印、頭の向きで当てる6回 |
| pages/t19 | 節分計算：三つの豆に13・12・14、9+4の答えを選ぶ |
| pages/t20 | 節分記録：升の豆を目標6個まで数え、鬼面の周りに記録の豆が並ぶ |

## 内容集

20本：数える5本（豆数え目標10、鬼数え12、恵方巻き数え8、福数え15、節分記録6）、段取り4本（各5手順）、クイズ4本（各3択）、向き4本（各1局6回）、算数3本（各3択）。得点は本物のうなずきとタップだけで決まり、作った得点はない。

## セッションをまたぐ保存

保存キー `setsbunGameShuuV1`（選んだゲーム、ゲームごとのベスト、決まった記録、lastError）。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。頭部朝向センサーは実行時 API で、宣言項目はない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | この台での役割 |
|---|---|---|
| 単指タップ | Enter | 現在のフォーカスラベルを実行（開く／進める／次へ／戻るなど） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベル間でフォーカス移動、スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（一覧では開く、ゲームでは進める） |
| 頭を向ける | AbsoluteOrientationSensor yaw | 方向ゲームで左・中・右を選ぶ |
| ダブルタップ | Backspace | 前のページへ戻る |

ラベルは canvas に描かれたものでボタンではない：シミュレータのスワイプはフォーカス移動のみ、長押しを離しても二重実行しない。実行はタップとうなずきだけ。

## エラーコード

失敗時は眼鏡に裸コードだけを表示し、最新エラーは保存データの `lastError`（裸コード、この台の slug、版、原文）に書く。この台で出るコード：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

## 判定説明

既定能力との区別は入力の姿勢：音声アシスタントは問題を読めても、升を持ったままうなずきと頭の向きで20本を回し、ベストと記録を残す閉環はこの台の仕組みである。内容は内蔵の節分ゲーム集で、実在の行事情報とは主張しない。

## 正直な境界

- 得点は本物のタップとうなずきだけで決まり、作った得点はない。
- センサーが使えないときは「次へ」ラベルで向きを選べ、向きゲームの遊び方自体は変わらない。画面にもその旨を表示する。
- プレビュー宿主には頭部センサーがない：方向頁はセンサーなしと表示して E7001 を出し、頭を向ける手触りはプレビューでは到達できない。作らない。実機検証は未完。
- クイズと算数は各1問3択の短い遊びで、問題集の厚みとは主張しない。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 眼鏡キャンバス、2倍出力 960×704）：

![preview-setsbun-game-shuu-index.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-index.png)
![preview-setsbun-game-shuu-t01-s2.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t01-s2.png)
![preview-setsbun-game-shuu-t01.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t01.png)
![preview-setsbun-game-shuu-t02.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t02.png)
![preview-setsbun-game-shuu-t03.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t03.png)
![preview-setsbun-game-shuu-t04.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t04.png)
![preview-setsbun-game-shuu-t05.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t05.png)
![preview-setsbun-game-shuu-t06.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t06.png)
![preview-setsbun-game-shuu-t07.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t07.png)
![preview-setsbun-game-shuu-t08.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t08.png)
![preview-setsbun-game-shuu-t09.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t09.png)
![preview-setsbun-game-shuu-t10.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t10.png)
![preview-setsbun-game-shuu-t11.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t11.png)
![preview-setsbun-game-shuu-t12.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t12.png)
![preview-setsbun-game-shuu-t13.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t13.png)
![preview-setsbun-game-shuu-t14.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t14.png)
![preview-setsbun-game-shuu-t15.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t15.png)
![preview-setsbun-game-shuu-t16.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t16.png)
![preview-setsbun-game-shuu-t17.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t17.png)
![preview-setsbun-game-shuu-t18.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t18.png)
![preview-setsbun-game-shuu-t19.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t19.png)
![preview-setsbun-game-shuu-t20.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t20.png)

## 提審資料

### Feature Description

節分の待ち時間に家族で眼鏡一台：大きな鬼面の周りにまかれた豆二十個が20本のゲームの席で、選んだ豆が光ります。数える・段取り・クイズ・向き当て・算数の20本を、うなずきと頭の向きだけで遊び、升に豆が増え、五つの豆が弧に並び、三つの大きな豆に選択肢が乗ります。ゲームごとに得点が決まり、ベストと記録は次も残ります。センサーがないときはラベルで向きを選べて正直に表示し、失敗は裸エラーコードだけ出します。

### Opening Message

節分へようこそ。鬼面の周りの豆を選んで、うなずいて遊ぼう。得点はちゃんと残るよ。

### Preview Media

[preview-setsbun-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-video.mp4)
![preview-setsbun-game-shuu-index.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-index.png)
![preview-setsbun-game-shuu-t01.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t01.png)
![preview-setsbun-game-shuu-t01-s2.png](../../screenshots/setsbun-game-shuu/preview-setsbun-game-shuu-t01-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の節分画面（全21頁 canvas：鬼面とまかれた豆の一覧、升の豆・弧の豆・大きな豆・三つの鬼面の各ゲーム小景、記録の豆の輪）；仕組みの描画図 proposal-setsbun-game-shuu-drawn.png；15秒プレビュー動画の撮り直し；keyup 対応台帳、シミュレータのスワイプはフォーカス移動のみ、長押しで二重実行なし、GlobalHook 宿主接頭辞は明示的に無視
- Improvements: 各頁 def に navigationBarTitleText（aix check クリーン）；描画原語を lib.js に集約；ラベルを canvas に描いてボタンを置換；README を解説叙事で作り直し
- Fixes: なし（仕組み、内容集、API 接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；節分ゲーム20本、ゲームごとのベストと決まった記録をセッションをまたいで保存

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
