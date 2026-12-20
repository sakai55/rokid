# 七五三ゲーム

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-shichigosan-game
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[shichigosan-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/shichigosan-game.aix)

![描画図：縦に立つ長い千歳飴袋に七五三の八つのものが模様として描かれ、選んだ模様が光り、横に晴れ着の子が立つ](../../screenshots/shichigosan-game/proposal-shichigosan-game-drawn.png)

> *千歳飴袋そのものが画面になる。* JP72・日本在地 × ゲーム × 指向性。v1.1.0 の画面は千歳飴袋と晴れ着をそのまま描いたもの：八つの七五三のものは袋に印刷された模様（千歳飴・おみくじ・晴れ着・髪置き・袴着・帯解き・七五三詣で・神社参拝の線描）で、選んだ模様が光る。遊びのページでは選んだものが大きく描かれ、十回の輪が周りを囲む。記録のページでは終わった遊びの数だけ袋の模様が光る。

## なぜ作るか — 待ち時間は両手がふさがっている

七五三詣での待ち時間、家族の両手は子の手と荷物と千歳飴袋でふさがっている。スマホを取り出してゲームを開く余裕はないし、晴れ着の子から目を離したくもない。

このエージェントは頭の動きだけで遊ぶ。頭を左へ向けると前のもの、右へ向けると次のもの、うなずくと決まる。十回で勝敗が決まり、ベストは次も残る。手は子の手を離さない。

## なぜ眼鏡か — スマホ・腕時計・イヤホンとの違い

- **スマホ**：ゲーム自体は作れるが、取り出す・開く・タップする手が要る。待ち時間にその手はない。
- **腕時計**：小さな画面をもう一方の手で操作することになり、結局両手が要る。
- **イヤホン**：音声だけで「次、次」と唱える遊びになり、八つのものを目で見て合わせる楽しさが消える。
- **眼鏡**：千歳飴袋の模様が視線の中にあり、頭の向きそのものが選択になる。向いた先の模様が光り、うなずきが決定になる。

## 機能

七五三詣での待ち時間、家族が頭の動きだけで七五三のおみくじ・千歳飴ゲームを遊び、10回で勝敗を決める。頭を向けてえらび、うなずいて決め、ベストは次も残る。

## シーン

七五三詣での待ち時間、家族が頭の動きだけで七五三のゲームを遊び、10回で勝敗を決める。

## 方向構成

日本在地 × ゲーム × 指向性。ゲームが七五三の遊びを、指向性が頭の向きでえらぶ役を担う。

## 眼鏡だけの能力

頭の方向の連携＋うなずきが主確認：両手が子の手や荷物でふさがっていても、頭を向けてえらび、うなずくだけで遊べる。接線：pages/play/index.ink の _startSensor（AbsoluteOrientationSensor、存在性ガード）＋ _onYaw（左／中／右の3区、中へ戻って再武装、一回の向きで一区だけ）＋ onHeadGesture('nod') が primaryTap と同じ主確認で決める。センサーが使えないときは画面のラベルでえらぶ。遊びの判定はデモの判定で、ほんものの千歳飴の動きを読み取るものではない。

## ページ

三ページとも canvas 描画（480×352、単色の緑の階調）で、ページごとに構図が違い、選択枠や項目行はない：

| ページ | 画面 |
|---|---|
| pages/index | 縦に立つ千歳飴袋と晴れ着の子。八つのものは袋の模様で、選んだ模様が光り光線が届く |
| pages/play | 目標のものは鳥居の枠の中、選んだものは大きく描かれ、十回の輪と頭の向き（左・中・右）が周りに出る |
| pages/record | 千歳飴袋の模様が記録の数だけ光り、最近の記録が判として並ぶ |

## 内容集

七五三のもの 8つ（千歳飴／おみくじ／晴れ着／髪置き／袴着／帯解き／七五三詣で／神社参拝）× 10回固定の順番 [3, 0, 6, 1, 7, 2, 5, 4, 3, 0] — コードに書いた固定の順番。

## セッションをまたぐ保存

保存キー `shichigosanGameV1`（ベスト、終わった記録、lastError）。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | この台の役割 |
|---|---|---|
| 単指タップ | Enter | 現在の焦点ラベルを実行（はじめる／次へ／決めるなど） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベル間の焦点移動。スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（開始ページでは開始、遊びページでは決める） |
| ダブルタップ | Backspace | 前のページへ戻る |

ラベルは canvas に描かれたものでボタンではない：シミュレーターのスワイプ（keyup のみ）では焦点が移るだけで実行せず、長押しを離しても二重に実行しない。実行はタップとうなずきだけ。

## エラーコード

失敗したとき眼鏡には裸のコードだけが出て、最新のエラーは保存の `lastError` に書かれる（裸コード、この台の slug、バージョン、原文）。この台で出るもの：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

## 判定説明

得点は本物のうなずきとタップだけで決まり、作った得点はない。遊びの判定はデモの判定で、ほんものの千歳飴の動きを読み取るものではなく、えらんだものが目標と合うかだけで決める。目標の順番はコードに書いた固定の順番で、ランダムとは言わない。

## 誠実な境界

- 一回の向きでは一区だけ変わり、中へ戻らないとまた変えられず、くるくる回らない。
- センサーが使えないときはラベルでえらぶ。遊びの判定は変わらない。センサーの読取失敗は E7001 を残す。
- プレビュー環境には頭部センサーとうなずきがないため、頭の向きでえらぶ状態はプレビューでは到達できない。ラベル操作で全ページは確認できる。
- 実機での確認はまだ終わっていない。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 の眼鏡画面、2倍出力 960×704）：

![preview-shichigosan-game-index.png](../../screenshots/shichigosan-game/preview-shichigosan-game-index.png)
![preview-shichigosan-game-play.png](../../screenshots/shichigosan-game/preview-shichigosan-game-play.png)
![preview-shichigosan-game-play-s2.png](../../screenshots/shichigosan-game/preview-shichigosan-game-play-s2.png)
![preview-shichigosan-game-record.png](../../screenshots/shichigosan-game/preview-shichigosan-game-record.png)

## 提審資料

### Feature Description

七五三詣での待ち時間、家族が頭の動きだけで遊ぶ七五三ゲーム。八つのもの（千歳飴・おみくじ・晴れ着・髪置き・袴着・帯解き・七五三詣で・神社参拝）は縦に立つ千歳飴袋の模様として描かれ、選んだ模様が光る。頭を左へ向けると前のもの、右へ向けると次のもの、中へ戻るとまた変えられる。うなずいて決め、十回で勝敗が決まり、ベストと記録は次も残る。両手が子の手と荷物でふさがっていても遊べる。

### Opening Message

七五三ゲームへようこそ。向きを合わせてうなずいて遊ぼう。10回で勝敗が決まるよ。

### Preview Media

[preview-shichigosan-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/shichigosan-game/preview-shichigosan-game-video.mp4)
![preview-shichigosan-game-index.png](../../screenshots/shichigosan-game/preview-shichigosan-game-index.png)
![preview-shichigosan-game-play.png](../../screenshots/shichigosan-game/preview-shichigosan-game-play.png)
![preview-shichigosan-game-play-s2.png](../../screenshots/shichigosan-game/preview-shichigosan-game-play-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の千歳飴袋と晴れ着の画面（三ページ canvas：袋の模様で選ぶ、目標と選んだものの小景と十回の輪、記録で光る袋）；描画図 proposal-shichigosan-game-drawn.png；15秒プレビュー動画の撮り直し；keyup 対応台帳でシミュレーターのスワイプは焦点移動のみ、長押しで二重実行しない
- Improvements: 各ページの def に navigationBarTitleText（aix check 診断なし）；描画の部品を lib.js に集約；ボタンではなく canvas のラベル；README を物語形式に作り直し
- Fixes: なし（仕組み、内容集、接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；七五三のもの8つ、頭の向きでえらんでうなずいて決める10回遊び、ベストと記録の保存

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未確認 |
