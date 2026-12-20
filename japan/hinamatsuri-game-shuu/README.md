# ひな祭りゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-hinamatsuri-game-shuu
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[hinamatsuri-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/hinamatsuri-game-shuu.aix)

![仕組みの描画：五段の雛壇に二十の席が並び、選んだ席の雛人形が光る](../../screenshots/hinamatsuri-game-shuu/proposal-hinamatsuri-game-shuu-drawn.png)

> *雛壇そのものが一覧で、席がゲーム。* JP71・日本在地 × ゲーム × 指向性 × 注意力。v1.1.0 の画面は五段の雛壇（2・3・5・5・5 の二十席）として描かれ、選んだ席の人形が光り、ベストのある席には桃の花の印が付く。各ゲーム頁ではその席の人形が大きく座り、横に数える・段取り・クイズ・向きの小景が進み具合を描く。記録頁 t20 は雛壇全体の完成度を示す。

## なぜ作るか — 待ち時間は家族の真ん中にある

ひな祭りの日、飾り付けが終わってちらしずしが並ぶまでの待ち時間は、子どもには長く、大人には手が離せない。スマホを渡せば各自の画面に散ってしまう。この集は眼鏡一台を家族で回し、うなずいて数え、頭を向けて当て、得点を決めて次に残す——待ち時間をひな祭りの中に留めるための二十本である。

## なぜ眼鏡か — スマホ・時計・イヤホンとの違い

- **スマホ**：手に持つと家族の輪から一人抜ける。両手が飾り付けや料理で塞がっていても遊べない。
- **時計**：小さな画面で二十本の席は見渡せず、頭の向きも使えない。
- **イヤホン**：読み上げはできても、雛壇のどこを選んでいるかは見えない。
- **眼鏡**：五段の雛壇が視界いっぱいに並び、選んだ席が光る。向きゲームは頭の方向そのものが入力で、うなずきが主確認。両手は空いたまま、視線は家族と雛壇の間にある。

## 機能

ひな祭りの待ち時間、家族みんなで眼鏡一台を使ってひな祭りのゲーム20本で遊び、ゲームごとに得点を決めて、次も残る。選ぶ → 遊ぶ → 決める → 記録とベストが残る、の閉環を繰り返せる。

## シーン

ひな祭りの待ち時間、家族みんなで眼鏡一台を使ってひな祭りのゲームで遊び、得点を決める。

## 方向構成

日本在地 × ゲーム × 指向性 × 注意力。指向性は向きゲーム4本の頭部方向連携、注意力は数える・段取り・クイズで一つずつ進める進め方を担う。

## 眼鏡だけの能力

頭の方向の連携＋うなずきが主確認：両手がふさがっていても、頭を向けて向きを選び、うなずくだけで遊べる。接線：全ゲーム頁の onHeadGesture('nod') が primaryTap と同じ主確認、方向ゲーム頁 t05／t08／t13／t18 の _startSensor（AbsoluteOrientationSensor、存在性ガード）＋ _onYaw。センサーが使えないときは「次へ」ラベルで向きを選べ、センサー読取失敗は E7001 を出す。権限の宣言はなく、カメラと位置情報は使わない。

## ページ

全21頁 canvas 描画（480×352、単色緑の階調）。選択枠と項目行はなく、頁ごとに構図が違う：

| ページ | 画面 |
|---|---|
| pages/index | 五段の雛壇二十席。屏風とぼんぼりの下、選んだ席が光り、ベストのある席に花の印 |
| pages/t01 | 雛人形数え：大きな人形の横に小さな人形が目標10まで並ぶ |
| pages/t02 | 桃数え：桃の実が目標12まで実る |
| pages/t03 | ひな壇順番：五つの段を登る階段、済んだ段に人形 |
| pages/t04 | ひな祭りクイズ：菱餅の台三つ、選んだ台が持ち上がる |
| pages/t05 | 桃方向当て：左・中・右の桃の鉢植え、目標の鉢に輪 |
| pages/t06 | 桜餅数え：桜餅が目標8まで並ぶ |
| pages/t07 | ひな壇飾り順番：飾る段取りの階段五段 |
| pages/t08 | 雛人形方向当て：三つの桃の鉢、頭の向きで選ぶ |
| pages/t09 | 桃の花順番：花を生ける段取りの階段 |
| pages/t10 | 桜餅色当て：菱餅の台三つで色を選ぶ |
| pages/t11 | 雛人形色当て：菱餅の台三つで色を選ぶ |
| pages/t12 | 桃色当て：菱餅の台三つで色を選ぶ |
| pages/t13 | 雛方向当て：三つの桃の鉢、目標に輪 |
| pages/t14 | 桃計算：菱餅の台三つに答えの数 |
| pages/t15 | ひな祭りステップ：祝う段取りの階段五段 |
| pages/t16 | 雛計算：菱餅の台三つに答えの数 |
| pages/t17 | ひな数え：桃の花が目標15まで咲く |
| pages/t18 | 桜方向当て：三つの桃の鉢、目標に輪 |
| pages/t19 | ひな計算：菱餅の台三つに答えの数 |
| pages/t20 | ひな祭り記録：雛壇全体の完成度と、数える菱餅の進み具合 |

## 内容集

20本：19ゲーム（数える 4、クイズ 4、向き 4、段取り 4、算数 3）＋記録1本。数える目標 10／12／8／15、向きは1局6回、段取りは1局5手順、クイズと算数は三択で決めると得点が付く。

## セッションをまたぐ保存

保存キー `hinamatsuriGameShuuV1`（選んだゲーム、ゲームごとのベスト、決まった記録、lastError）。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | この台の役割 |
|---|---|---|
| 単指タップ | Enter | 現在の焦点ラベルを実行（開く／進める／次へ／戻る／読み上げ） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベル間の焦点移動だけ。スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（開く／進める） |
| ダブルタップ | Backspace | 一つ戻る |

ラベルは canvas に描かれ、ボタンではない。シミュレーターのスワイプ（keyup のみ）では焦点が動くだけで、長押しを離しても二重に実行しない。実行はタップとうなずきだけ。

## エラーコード

失敗時は眼鏡に裸のコードだけが出て、最新のエラーは保存の `lastError`（裸コード、この台の slug、バージョン、原文）に残る。この台で出るのは：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー読取失敗（向きゲーム4頁）

## 判定の説明

得点は「決める」操作で確定し、記録とベストに残る。決める前に戻れば記録は付かない。クイズと算数は正解の選択肢を選んで決めたときだけ得点が付き、向きは1局6回のうち目標の向きに合った回数が得点になる。

## 正直な境界

- 得点は本物のタップとうなずきだけで決まり、作った得点はない。
- センサーが使えないときは「次へ」ラベルで向きを選べ、向きゲームの遊び方自体は変わらない。センサーが無いこと自体はエラーにせず、読取に失敗したときだけ E7001 を出す。
- プレビュー宿主には頭部センサーとうなずきが無いため、向きは「次へ」ラベルで回して確認する形になる。実機検証は未了。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 眼鏡画布、2倍出力 960×704）：

![preview-hinamatsuri-game-shuu-index.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-index.png)
![preview-hinamatsuri-game-shuu-t01.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t01.png)
![preview-hinamatsuri-game-shuu-t02.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t02.png)
![preview-hinamatsuri-game-shuu-t03.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t03.png)
![preview-hinamatsuri-game-shuu-t04.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t04.png)
![preview-hinamatsuri-game-shuu-t05.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t05.png)
![preview-hinamatsuri-game-shuu-t06.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t06.png)
![preview-hinamatsuri-game-shuu-t07.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t07.png)
![preview-hinamatsuri-game-shuu-t08.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t08.png)
![preview-hinamatsuri-game-shuu-t09.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t09.png)
![preview-hinamatsuri-game-shuu-t10.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t10.png)
![preview-hinamatsuri-game-shuu-t11.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t11.png)
![preview-hinamatsuri-game-shuu-t12.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t12.png)
![preview-hinamatsuri-game-shuu-t13.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t13.png)
![preview-hinamatsuri-game-shuu-t14.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t14.png)
![preview-hinamatsuri-game-shuu-t15.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t15.png)
![preview-hinamatsuri-game-shuu-t16.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t16.png)
![preview-hinamatsuri-game-shuu-t17.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t17.png)
![preview-hinamatsuri-game-shuu-t18.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t18.png)
![preview-hinamatsuri-game-shuu-t19.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t19.png)
![preview-hinamatsuri-game-shuu-t20.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t20.png)
![preview-hinamatsuri-game-shuu-t01-s2.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t01-s2.png)

## 提審資料

### Feature Description

ひな祭りの待ち時間、家族みんなで眼鏡一台を使ってひな祭りのゲーム20本で遊び、ゲームごとに得点を決めて、次も残る。五段の雛壇二十席がそのまま一覧で、選んだ席が光る。数える・段取り・クイズ・向き・算数の五つの型を、うなずきと頭の向きで進め、決めた得点は記録とベストに残る。

### Opening Message

ひな祭りへようこそ。ゲームを選んで、うなずいて遊ぼう。得点はちゃんと残るよ。

### Preview Media

[preview-hinamatsuri-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-video.mp4)
![preview-hinamatsuri-game-shuu-index.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-index.png)
![preview-hinamatsuri-game-shuu-t01.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t01.png)
![preview-hinamatsuri-game-shuu-t02.png](../../screenshots/hinamatsuri-game-shuu/preview-hinamatsuri-game-shuu-t02.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の五段雛壇画面（全21頁 canvas：二十席の一覧、席ごとの小景、雛壇の完成度）；仕組みの描画図 proposal-hinamatsuri-game-shuu-drawn.png；15秒プレビュー動画の撮り直し；keyup 対応の帳簿で、シミュレーターのスワイプは焦点移動だけ、長押しを離しても二重実行しない
- Improvements: 各頁 def に navigationBarTitleText（aix check 診断なし）；描画の部品を lib.js に集約；ボタンに代えて canvas のラベル；README を説明文の形に作り直し
- Fixes: なし（仕組み・内容集・API 接線・保存キー・エラーコード・権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版。ひな祭りゲーム20本、得点を決めて記録とベストをセッションをまたいで保存

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
