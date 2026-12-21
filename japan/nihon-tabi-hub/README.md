# 日本旅行手帳

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-nihon-tabi-hub
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[nihon-tabi-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/nihon-tabi-hub.aix)

![機構の描画：日本列島の輪郭に二十の提灯ピンが立ち、選んだ提灯が光る](../../screenshots/nihon-tabi-hub/proposal-nihon-tabi-hub-drawn.png)

> *手帳は列島そのもの、道具は各地の提灯。* JP42 · 日本在地 × 集合総控 × 注意力。v1.1.0 の画面は日本列島の輪郭（北海道・本州・四国・九州）で、旅行道具20種は列島各地に立つ提灯ピンです。選んだ提灯が光って光の筋が届き、済んだ道具の提灯は灯り、全体の進み具合は下の線路を走る列車の位置で示します。各道具のページでは隅に小さな列島とその提灯を残し、その土地の小景（新幹線の鼻先、天守、水槽、カフェのカップ…）の中に進み具合を織り込みます。

## なぜ作るか — 旅の手は荷物でふさがっている

日本の旅で確認が要るのは、駅のホームで乗換を確かめるとき、宿の玄関で鍵を受け取るとき、市場の人混みで小銭を探すときです。そのたびにスマホを出して手帳アプリを開くのは、荷物と切符でふさがった手にさらにもう一つの仕事を足すことです。

この手帳は確認を視線の中に置きます。乗換・宿泊・お土産・忘れ物のチェック、クイズ、声で伝える定型文、数え上げ——二十の道具を列島の提灯として一目で見渡し、うなずきとスワイプだけで一つずつ済ませていきます。済んだ提灯は灯ったまま残るので、旅の進み具合そのものが地図になります。

## なぜ眼鏡か — スマホ・時計・イヤホンとの違い

- **スマホ**：手帳としては優秀でも、開くたびに片手と視線の低下が要ります。ホームの端や市場の通路ではその一瞬が惜しい。
- **時計**：腕を上げれば見えますが、二十の道具の全体像と各項目の文は小さな画面に収まりません。
- **イヤホン**：読み上げはできても、どこまで済んだかの全体像は音だけでは掴めません。
- **眼鏡**：列島と提灯が視線の軸にあり、確認はうなずき、選択はこめかみのスワイプ。顔を上げたまま、景色を見ながら手帳が進みます。

## 機能

日本を旅する人が、旅行道具20種を一冊の手帳で回し終えます。ハブで道具を選び、各ページでチェック・クイズ・定型文・数え上げを行い、進み具合と旅行記録が端末に残ります。入り口→過程→結果の閉環を旅のあいだ何度でも回せます。

## 場面

日本を旅する人が、駅・宿・城・市場といった現場で、荷物を持ったまま確認と記録を済ませる場面です。

## 方向構成

日本在地 × 集合総控 × 注意力。日本在地は新幹線・在来線の乗換、宿泊、土産、城・庭園・博物館・水族館・市場・駅弁という日本の旅の場面だけを扱い、画面の文言はすべて日本語です。集合総控は旅行道具20種を一冊に集め、ハブが各道具の済み数と全体の進み具合を示します。注意力はチェックリストで忘れ物を防ぎ、数え上げで散策と乗換の確認を最後まで見届け、記録ページで旅の足跡を振り返ります。

## 眼鏡ならではの能力

第一視点で両手を空ける確認の閉環です。接線は正直に書きます。権限は無し（app.json の permissions は空）、カメラ・GPS・マイクは呼びません。使うのは宿主の音声読み上げ（speechSynthesis、失敗は E3005）と頭のうなずき検出（onHeadGesture の nod が主確認と等価）、こめかみタッチパッドのキー（Enter / ArrowUp / ArrowDown / Backspace）だけです。スマホの手帳アプリに置き換えると、現場で片手と視線を奪う点で劣ります。独占性は姿勢にあり、算法にはありません。

## ページ

21ページ全て canvas 描画（480×352、緑色階のみ）で、選択枠や項目行のテンプレート顔はありません。道具ページは隅の小列島で自分の提灯を灯し、土地の小景に状態を描きます。

| ページ | 画面 |
|---|---|
| pages/index | 列島全景：二十の提灯ピン、選んだ提灯が光り光の筋が届く。進み具合は線路上の列車位置 |
| pages/t01 新幹線乗換 | 新幹線の鼻先と線路。確認項目は飛び石、済むと印が付く |
| pages/t02 在来線乗換 | 在来線の車両と信号機。項目は飛び石 |
| pages/t03 バス路線 | バスと停留所の標識。項目は飛び石 |
| pages/t04 宿泊チェック | 宿の屋根と暖簾、玄関の提灯。項目は飛び石 |
| pages/t05 お土産リスト | 土産袋と包み箱。項目は飛び石 |
| pages/t06 お城見学 | 石垣の上の天守。項目は飛び石 |
| pages/t07 庭園散策 | 松と池と飛び石。数えた数が大きく出て、飛び石が埋まる |
| pages/t08 博物館 | 列柱と三角破風。項目は飛び石 |
| pages/t09 水族館 | 水槽の中の魚とクラゲ。選択肢は三つの提灯 |
| pages/t10 市場食べ歩き | 屋台の庇と並んだ品。項目は飛び石 |
| pages/t11 カフェ注文 | 湯気の立つカップ。選んだ言葉は吹き出し、伝えた数は提灯 |
| pages/t12 両替計算 | 紙幣と硬貨。選択肢は三つの提灯 |
| pages/t13 天気服装 | 太陽と雲とシャツ。選択肢は三つの提灯 |
| pages/t14 写真スポット | カメラと取景の四隅。項目は飛び石 |
| pages/t15 忘れ物チェック | 鞄と鍵と傘。項目は飛び石 |
| pages/t16 緊急電話 | 受話器と電波の弧。選んだ言葉は吹き出し、伝えた数は提灯 |
| pages/t17 駅弁選び | 区切りのある駅弁箱と箸。選択肢は三つの提灯 |
| pages/t18 乗換時間 | 駅の時計とのりば標識。数えた数が大きく出る |
| pages/t19 荷物預かり | コインロッカーの列、開いた扉が光る。項目は飛び石 |
| pages/t20 旅行記録 | 列島全景と灯った提灯の数、直近の記録は朱印の列 |

## 内容集

旅行道具20種。チェックリスト11ページ・計51項目、選択式クイズ4ページ・計12問（各3択・計36選択肢）、声で伝える定型文2ページ・計8文、数え上げ2ページ（目標5か所と4回）、記録ページ1ページ（直近6件と総件数）。全体の進み具合の分母は80（チェック51＋クイズ12＋定型文8＋数え上げ9）で、t20 の済み数は分母に入りません。記録は実際の件数で数えます。

## セッションを越える保存

保存キー `nihonTabiHubV1`（選んだ道具 `selected`、道具ごとの済み数と総数 `tools.<tXX>`、チェック状態 `marks`、数え上げ状態 `counts`、クイズ状態 `quiz`、伝えた言葉 `spoken`、完了記録の配列 `records`、`lastError`）。ハブは開く前に `selected` を保存し、道具ページは固定の `tXX` 鍵で書き込みます。

## 権限

無し。音声案内と頭の動きの検出にマニフェストの権限は要らず、カメラは呼びません。

## ジェスチャ対応

| ジェスチャ（眼鏡のタッチパッド） | キーイベント | この Agent での役割 |
|---|---|---|
| 一度タップ | Enter | 現在の焦点ラベルを実行（開く／チェック／決定する／数える等） |
| 上へ／下へスワイプ | ArrowUp / ArrowDown | 描かれたラベルの間で焦点を移すだけ。スワイプでは実行しない |
| うなずき（頭が安定したとき） | `onHeadGesture('nod')` | 主確認と同等 |
| 二度タップ | Backspace | 前のページへもどる（道具ページ） |

ラベルは canvas に描かれたもので、ボタンではありません。シミュレータのスワイプ（keyup のみ）では焦点が移るだけで誤実行せず、長押しを離しても二度実行しません。実行はタップとうなずきだけです。数え上げページの「リセット」は焦点を合わせてタップで実行します。

## エラーコード

失敗したときは画面に裸のコードだけを示し、直近の失敗は保存データの `lastError` に残ります（コード、この機器の slug、バージョン、原文を含みます）。この機器で出うるコード：

- `E5001` 記録の保存失敗（保存の書き込み中の例外）
- `E5002` 記録の読み込み失敗（読み込み・解析中の例外）
- `E3005` 音声案内失敗（音声読み上げ中の例外）
- `E8001` ページ移動失敗（ページ移動・もどる操作中の例外）

## 判定の説明

集合総控の重度ハブとして、道具20種の内容集が逐項数えられること、全体の進み具合の分母80が内容集の合計と一致すること、記録ページの済み数を分母に入れないことを判定の核とします。各道具ページの働きと内容集は互いに異なり、状態の変化をページ数には数えません。

## 誠実な境界

- 各道具の案内・設問・定型文は収録済みの定型内容です。実際の時刻表・運賃・店舗の案内が基準であり、この手帳は生の時刻表や在庫の情報を出しません。
- 声で伝える言葉は、本人が選んだ定型文だけを読みます。現場で新しく作った言葉ではありません。
- クイズの解説は収録済みの説明であり、現地の最新情報の代わりにはなりません。
- 列島と提灯は進み具合の描画であり、実際の地理的位置や GPS とは結びつきません。提灯の位置は道具の割り当てで、現地の場所を示しません。
- プレビューでは音声読み上げとうなずきは実機通りには再現されません。実機検証は未了です。

## プレビュー画像

v1.1.0 の描画で撮り直した画像です（480×352 の眼鏡画布、2倍出力）。

![preview-nihon-tabi-hub-index.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-index.png)
![preview-nihon-tabi-hub-t01.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t01.png)
![preview-nihon-tabi-hub-t02.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t02.png)
![preview-nihon-tabi-hub-t03.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t03.png)
![preview-nihon-tabi-hub-t04.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t04.png)
![preview-nihon-tabi-hub-t05.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t05.png)
![preview-nihon-tabi-hub-t06.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t06.png)
![preview-nihon-tabi-hub-t07.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t07.png)
![preview-nihon-tabi-hub-t08.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t08.png)
![preview-nihon-tabi-hub-t09.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t09.png)
![preview-nihon-tabi-hub-t10.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t10.png)
![preview-nihon-tabi-hub-t11.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t11.png)
![preview-nihon-tabi-hub-t12.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t12.png)
![preview-nihon-tabi-hub-t13.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t13.png)
![preview-nihon-tabi-hub-t14.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t14.png)
![preview-nihon-tabi-hub-t15.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t15.png)
![preview-nihon-tabi-hub-t16.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t16.png)
![preview-nihon-tabi-hub-t17.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t17.png)
![preview-nihon-tabi-hub-t18.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t18.png)
![preview-nihon-tabi-hub-t19.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t19.png)
![preview-nihon-tabi-hub-t20.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t20.png)
![preview-nihon-tabi-hub-t01-s2.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t01-s2.png)

## 提審資料 (Review Submission)

### Feature Description

日本旅行手帳：日本を旅する人のための手帳一冊。新幹線の乗換から宿泊、お土産、駅弁選びまで旅行道具20種を日本列島の提灯として描き、チェックリスト、クイズ、声で伝える言葉、数え上げで進み具合と記録を端末に保存します。うなずきとスワイプだけで進められ、済んだ道具の提灯は灯ったまま残ります。

### Opening Message

日本を旅しますか。旅行道具20種を列島の提灯にまとめました。乗換も宿泊もお土産も、ここから一つずつ灯していきましょう。

### Preview Media

[preview-nihon-tabi-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-video.mp4)
![preview-nihon-tabi-hub-index.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-index.png)
![preview-nihon-tabi-hub-t01.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t01.png)
![preview-nihon-tabi-hub-t20.png](../../screenshots/nihon-tabi-hub/preview-nihon-tabi-hub-t20.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の列島界面（21ページ canvas：列島と提灯ピンのハブ、各道具の土地の小景、朱印の記録ページ）；機構の描画図 proposal-nihon-tabi-hub-drawn.png；15秒プレビュー動画の撮り直し；keyup ペアリング台帳でシミュレータのスワイプは焦点移動のみ、長押し離しで二度実行しない
- Improvements: 各ページの def に navigationBarTitleText を併記（aix check 診断ゼロ）；描画原語を lib.js に集約；ボタンではなく canvas 上のラベルで操作；README を解説叙事で作り直し
- Fixes: 無し（機構、内容集、保存キー、エラーコード、権限は v1.0.0 と同一）

#### Build 1.0.0

- Features added: 初版。旅行手帳ハブ（道具20種・進み具合と記録件数の表示）、チェックリスト11ページ、選択式クイズ4ページ、声で伝える言葉2ページ、数え上げ2ページ、旅行記録ページ、保存キー `nihonTabiHubV1` によるセッションを越える保存。

## 機器テスト情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 記入予定 |
| Version / Build | 1.1.0 |
| App Category | 記入予定 |
| Intent Description | 記入予定 |
| Agent ID | 記入予定 |
| 状態 | 実機検証前 |
