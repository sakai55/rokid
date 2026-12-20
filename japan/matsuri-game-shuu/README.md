# 祭りゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄に貼り付け）：

```
https://github.com/sakai55/rokid/tree/agent-matsuri-game-shuu
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[matsuri-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/matsuri-game-shuu.aix)

![描画図：祭りの屋台通り俯瞰。中央に神輿、両側に二十の屋台の暖簾が並び、選んだ屋台の提灯が光る](../../screenshots/matsuri-game-shuu/proposal-matsuri-game-shuu-drawn.png)

> *屋台通りそのものがメニューになる。* JP32 · 日本在地 × ゲーム × 注意力 × 指向性。v1.1.0 の入口は祭りの屋台通りを上から見た絵です。中央に神輿が据わり、両側に二十の屋台が暖簾を連ねて並び、各暖簾にはその屋台の品物（太鼓・金魚・輪投げの輪・的・ヨーヨー・かき氷など）が描かれています。選んだ屋台の提灯が光り、光束が神輿へ伸びます。各ゲームページはその屋台を正面から見た絵で、品物が大きく描かれ、進捗が屋台の台の上に並んでいきます。

## なぜ作るのか — 待ち時間は祭りの半分を占める

夏祭りの楽しさの半分は、実は待ち時間です。屋台の列、神輿が来るまでの間、家族で順番を待つ数分。その数分にスマホを取り出すと、祭りの景色から目が離れてしまいます。かといって何もしないと子どもは退屈し、大人は列の進み具合ばかり気になります。

このエージェントは待ち時間を屋台ゲーム二十件で埋めます。太鼓を数える、金魚をすくう数を数える、輪投げやかき氷のクイズ、頭の向きで的やスイカの方向を選ぶ。どれも祭りの景色の中にある遊びで、眼鏡一本で家族が交代に回せます。遊んだ記録は残るので、列が進んで中断しても、つぎの屋台の前で続きを遊べます。

## なぜ眼鏡なのか — スマホ・腕時計・イヤホンとの違い

- **スマホ**：片手が塞がり、画面を見ると屋台や神輿から目が離れる。家族で回すにも受け渡しが要る。
- **腕時計**：二十の屋台を見渡す絵も、クイズの選択肢も、小さい画面では窮屈で、頭の向きで選ぶ遊びはできない。
- **イヤホン**：音声だけでは数えた数や選んだ方向が形として残らず、祭りの絵の楽しさもない。
- **眼鏡**：屋台通りが視線の中に広がり、うなずきとタップで遊べる。方向ゲームは頭を左右に向けること自体が操作になり、祭りの景色を見たまま遊べます。

## 機能

夏祭りの待ち時間に、家族が眼鏡一本で二十の屋台ゲームを回します。数える遊び八件、選択式クイズ十ページ、頭の方向で選ぶ遊び二件を一つのエージェントに収め、各ゲームの記録は保存されます。

## 場面

夏祭りの待ち時間、家族が眼鏡一本で20の屋台ゲームを回す。

## 方向構成

日本在地 × ゲーム × 注意力 × 指向性。各方向は場面の中で替えの利かない役割を担い、機能の寄せ集めではない。

- 日本在地：太鼓・金魚すくい・ヨーヨー釣り・たこ焼き・提灯・神輿など、日本の夏祭りの屋台そのものが内容であり、文言はすべて日本語。
- ゲーム：数える・当てる・方向を選ぶという三つの仕組みが二十件に展開し、各ページで収録内容が異なる。
- 注意力：待ち時間の数分を、景色から目を離さずに使える短い遊びに変える。
- 指向性：射的方向とすいか割り方向は頭の左右の向き自体が選択操作になる。

## 眼鏡独占能力

頭の方向を操作に使う遊びと、両手を空けたままの短い遊びの集まりです。方向ページは `AbsoluteOrientationSensor` をガード付きで使い、頭を左右に振ると選ぶ方向が動きます。センサーがない場合はキーで選べます。接線は正直に書きます。マニフェスト権限はなく、カメラは一切呼び出さず、位置も測りません。読み上げはホスト固定音色の TTS で、utterance に `lang` は設定しません。保存は端末内の wx ストレージのみです。

## ページ

二十一ページ全て canvas 描画（480×352、単色緑の階調）です。入口は屋台通り俯瞰、各ゲームはその屋台の正面で、品物の小景と進捗が描かれます。選択枠や項目行はありません。

| ページ | 画面 |
|---|---|
| pages/index | 屋台通り俯瞰。中央に神輿、両側に二十屋台の暖簾と品物の絵、選んだ屋台の提灯が光り遊んだ記録数が出る |
| pages/g01 | 太鼓屋台。太鼓とばちが大きく描かれ、数えた回数が台の上の灯りで並ぶ（目標8回） |
| pages/g02 | 金魚すくい屋台。金魚と水面の波、すくった匹数が灯りで並ぶ（目標5匹） |
| pages/g03 | 輪投げ屋台。杭と飛ぶ輪、クイズの三選択肢が提灯で並ぶ |
| pages/g04 | 射的屋台。中央の的と左右の的、頭の向きで選んだ側が光る |
| pages/g05 | ヨーヨー釣り屋台。糸に吊られたヨーヨーと水面、釣った個数が灯りで並ぶ（目標6個） |
| pages/g06 | かき氷屋台。氷の山とカップ、色当ての三選択肢が提灯で並ぶ |
| pages/g07 | 盆踊り屋台。両手を上げた踊り手、ステップクイズの三選択肢が提灯で並ぶ |
| pages/g08 | すいか割り屋台。縞模様のスイカと左右の的、頭の向きで選んだ側が光る |
| pages/g09 | くじ引き屋台。くじ箱と引いた札、三選択肢が提灯で並ぶ |
| pages/g10 | お面屋台。お面の顔と頬の灯り、三選択肢が提灯で並ぶ |
| pages/g11 | たこ焼き屋台。鉄板のたこ焼きと湯気、数えた個数が灯りで並ぶ（目標10個） |
| pages/g12 | りんご飴屋台。飴の光沢と棒、色当ての三選択肢が提灯で並ぶ |
| pages/g13 | 花火屋台。放射する花火、色順クイズの三選択肢が提灯で並ぶ |
| pages/g14 | うちわ屋台。骨の見えるうちわ、扇いだ回数が灯りで並ぶ（目標20回） |
| pages/g15 | 提灯屋台。提灯の輪郭と灯り、数えた個数が灯りで並ぶ（目標12個） |
| pages/g16 | 綿あめ屋台。雲のような綿あめと棒、量選びの三選択肢が提灯で並ぶ |
| pages/g17 | スーパーボールすくい屋台。たらいと跳ねるボール、すくった個数が灯りで並ぶ（目標7個） |
| pages/g18 | 盆踊り音当て屋台。笛と音符、三選択肢が提灯で並ぶ |
| pages/g19 | 神輿屋台。神輿と担ぎ手、掛け声の回数が灯りで並ぶ（目標16回） |
| pages/g20 | 夜店買い物計算屋台。硬貨と財布、おつり計算の三選択肢が提灯で並び、遊んだ記録数も出る |

## 内容セット

屋台ゲーム二十件。数えるページ八件（太鼓8回／金魚5匹／ヨーヨー6つ／たこ焼き10つ／うちわ20回／提灯12つ／ボール7つ／掛け声16回）、選択式の問答十ページ（各3問・3つの選択肢・正誤の TTS と解説、回答完了時にスコアを記録）、方向を選ぶページ二件（各3つの的、左右の頭の向きとキー）。各ゲームページで機能と収録内容は異なり、状態の違いだけでページ数を数えることはしない。ゲームの記録は実際の件数で数える。

## セッションをまたぐ保存

保存キー `matsuriGameShuuV1`（選択中の項目、チェック／回答／カウントの状態、完了記録の配列、`lastError`）。

## 権限

なし。TTS とセンサーにマニフェスト権限は不要で、カメラは一切呼び出さない。

## ジェスチャ対応

| ジェスチャ（テンプル側タッチパッド） | キーイベント | 本エージェントでの役割 |
|---|---|---|
| 一回タップ | Enter | 現在の焦点ラベルを実行（ひらく／次へ／音声案内、もどる／数える・決定する・決める／選択肢など） |
| 上スワイプ／下スワイプ | ArrowUp / ArrowDown | 描画ラベル間の焦点移動のみ。スワイプでは実行しない |
| うなずき | `onHeadGesture('nod')` | 主確認（入口では屋台を開く、各ゲームでは数える・決定・方向の確定） |
| 二回タップ | Backspace | 前のページに戻る（子ページ） |

ラベルは canvas に描かれ、ボタンではありません。シミュレーターのスワイプ（keyup のみ）は焦点移動だけに働き、長押しの解放で二重実行しません。実行はタップとうなずきだけです。方向ページでは頭を左右に振ること自体が選択を動かします。

## エラーコード

失敗した場合は眼鏡の画面に裸のコードを表示し、直近のエラーを保存データの `lastError` に書き込む（含まれるのはコード、本エージェントの slug、バージョン、原文）。コードに実際に配線されたコードは次の四つです。

- `E5001` 記録の保存に失敗（保存の書き込みで例外）
- `E3005` 読み上げに失敗（TTS の speak で例外）
- `E8001` ページ切り替えに失敗（navigateTo / navigateBack で例外）
- `E7001` 方向センサーが使えない（AbsoluteOrientationSensor の生成／開始に失敗、g04・g08）

読み取り失敗はコードなしで既定値に戻ります。その状態は v1.0.0 と同じです。

## 判定説明

各ゲームの採点は本人の操作・選択によります。数えるページは目標に達した時点で記録が一組残り、クイズは最後の問に答えた時点でスコアが記録され、方向ページは確定のたびに選んだ方向が記録されます。エージェントは遊びの上手さを自動判定しません。

## 正直な境界

- 各ゲームの採点は本人の操作・選択による。エージェントは遊びの上手さを自動判定しない。
- 方向ゲームの頭センサーは、あるときだけ補助します。センサーがないときはキーで選べます。
- 景品・料金は収録済みの定型内容です。実際の屋台の案内が正です。
- プレビュー環境では頭センサーとうなずき検出に到達できず、方向ページはキー選択の状態で確認する。実機検証は未完了。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 の眼鏡キャンバス、2 倍出力 960×704）：

![preview-matsuri-game-shuu-index.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-index.png)
![preview-matsuri-game-shuu-g01.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g01.png)
![preview-matsuri-game-shuu-g02.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g02.png)
![preview-matsuri-game-shuu-g03.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g03.png)
![preview-matsuri-game-shuu-g04.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g04.png)
![preview-matsuri-game-shuu-g05.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g05.png)
![preview-matsuri-game-shuu-g06.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g06.png)
![preview-matsuri-game-shuu-g07.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g07.png)
![preview-matsuri-game-shuu-g08.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g08.png)
![preview-matsuri-game-shuu-g09.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g09.png)
![preview-matsuri-game-shuu-g10.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g10.png)
![preview-matsuri-game-shuu-g11.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g11.png)
![preview-matsuri-game-shuu-g12.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g12.png)
![preview-matsuri-game-shuu-g13.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g13.png)
![preview-matsuri-game-shuu-g14.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g14.png)
![preview-matsuri-game-shuu-g15.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g15.png)
![preview-matsuri-game-shuu-g16.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g16.png)
![preview-matsuri-game-shuu-g17.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g17.png)
![preview-matsuri-game-shuu-g18.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g18.png)
![preview-matsuri-game-shuu-g19.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g19.png)
![preview-matsuri-game-shuu-g20.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g20.png)
![preview-matsuri-game-shuu-g01-s2.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g01-s2.png)

## 審査提出資料

### Feature Description

祭りゲーム集：祭りの待ち時間向けコレクションです。屋台通りを俯瞰した入口に二十の屋台が暖簾を連ね、数える遊び、クイズ、頭の方向で選ぶ遊びを一つのエージェントに収めます。各ゲームは独自の収録内容と品物の絵を持ち、進捗が屋台の台に並び、プレイ記録は保存されます。

### Opening Message

夏祭りの待ち時間ですね。屋台ゲームを20個、眼鏡一本で回しましょう。

### Preview Media

[preview-matsuri-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-video.mp4)
![preview-matsuri-game-shuu-index.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-index.png)
![preview-matsuri-game-shuu-g01.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g01.png)
![preview-matsuri-game-shuu-g04.png](../../screenshots/matsuri-game-shuu/preview-matsuri-game-shuu-g04.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の屋台通り（二十一ページ canvas：神輿を中央に二十屋台が並ぶ俯瞰入口、各屋台正面の品物の小景と進捗の灯り、クイズ選択肢の提灯、方向ページの左右の的）；描画図 proposal-matsuri-game-shuu-drawn.png；15 秒プレビュー動画の再録画；keyup ペアリング台帳でシミュレーターのスワイプは焦点移動のみ、長押し解放で二重実行しない
- Improvements: 各ページの def に navigationBarTitleText を併記（aix check クリーン）；描画プリミティブを lib.js に集約；ボタンではなく canvas 上のラベルで操作；README を解説叙事で再構成
- Fixes: なし（機構、内容セット、API 接線、保存キー、エラーコード、権限は v1.0.0 と同一）

#### Build 1.0.0

- Features added: 初版。夏祭りの待ち時間、家族が眼鏡一本で20の屋台ゲームを回す

## 実機テスト情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
