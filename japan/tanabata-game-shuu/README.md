# 七夕ゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-tanabata-game-shuu
```

**AIX 直接ダウンロード（最新版 v1.1.0）：** [tanabata-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/tanabata-game-shuu.aix)

![大きな笹の枝が画面を横切り、二十のゲームが短冊・吹き流し・星飾り・投網・折り鶴として吊るされ、選んだ飾りが揺れて光る](../../screenshots/tanabata-game-shuu/proposal-tanabata-game-shuu-drawn.png)

> ゲームの一覧は表ではない。七夕の笹飾りだ。大きな笹の枝が画面を横切り、二十のゲームは枝に吊るされた短冊・吹き流し・星飾りで、選んだ飾りだけが風に揺れて光る。JP68、日本在地 × ゲーム × 指向性 × 注意力。v1.1.0 で二十一ページともキャンバス描画に描き直した。仕組み・内容集・保存キー・エラーコードは v1.0.0 と同じである。

## なぜこの作品か

七夕の待ち時間、家族みんなで眼鏡一台を使って七夕のゲーム二十本で遊び、ゲームごとに得点を決めて、次も残したい。短冊を結ぶ手、飾りを見上げる顔——両手も視線も笹に向いている場面で、携帯電話を取り出して一覧をめくるのは場違いだ。笹の枝そのものが一覧なら、見上げたまま飾りを選び、うなずいて始められる。待ち時間がそのまま七夕の予習になる。

## なぜ眼鏡か — 携帯電話・時計・イヤーバドとの違い

- **携帯電話**：短冊や飾りで両手がふさがっているとき取り出せず、笹から目を離して見下ろすことになる。
- **時計**：手首を上げて小さな画面を読む必要があり、選ぶには反対の手がいる。
- **イヤーバド**：音声だけでは、どの飾りが選ばれ、星が幾つ灯り、笹がどこまで完成したかを見せられない。
- **眼鏡**：笹の枝が視線の正面を横切る。スワイプで焦点を移し、うなずくだけで飾りが揺れてゲームが進む。

正直に書く。これは眼球追跡ではなく頭の向きである。全ゲーム頁のうなずき onHeadGesture('nod') が主確認で、方向当て頁 t05／t08／t13／t18 は AbsoluteOrientationSensor の yaw を左・中・右の三区で読み、中へ戻って再武装し、一回の向きで一区だけ変わる。センサーが使えないときは「次へ」で向きを選べる。遊びの判定はデモの判定で、本物の七夕の動きを読み取るものではない。数えゲームの数は、目の前の星や短冊を自分で見て数えた数を入れるもので、カメラで数えるものではない。

## 機能

入口は二本の笹の枝で、二十の飾りが十個ずつ吊るされる。選んだ飾りが大きく揺れて光り、名前が下に大きく出る。ベストを持つゲームの飾りには小さな灯りが付く。各ゲームの画面はその飾りの小景である。数えるゲームでは目標の数だけ星や短冊が並び、数えるたび一つ灯る。手順ゲームでは五つの飾りが笹の茎・願い短冊・天の川の渡り星・機織りの縦糸の上を進む。クイズと計算では三つの飾りから選び、選んだ飾りが揺れる。方向当てでは左・中・右の飾りに目標の星が付き、自分の向きの飾りが大きくなる。記録頁では笹全体の完成度——ベストを持つゲームの割合——と決まり記録の件数が出る。

## シーン

七夕の待ち時間、家族みんなで眼鏡一台を使って七夕のゲームで遊び、得点を決める。

## 方向構成

日本在地 × ゲーム × 指向性 × 注意力。

## 眼鏡だけの能力

頭の方向の連携＋うなずきが主確認：両手がふさがっていても、頭を向けて向きを選び、うなずくだけで遊べる。接線は実コードの通り——全ゲーム頁の onHeadGesture('nod') が primaryTap と同じ主確認、方向ゲーム頁 t05／t08／t13／t18 の _startSensor（AbsoluteOrientationSensor、存在性ガード）＋ _onYaw（yaw のしきい値 ±0.35、中 ±0.15 で再武装）。センサーが使えないときは「次へ」ラベルで向きを順に選べ、センサー読取失敗は E7001 を出す。音声読み上げは宿主管理の speechSynthesis で、失敗は E3005。

## ページ

| ページ | 画面 |
|---|---|
| pages/index | 二本の笹の枝に二十の飾り。選んだ飾りが揺れて光り、名前と記録件数が出る |
| pages/t01 | 星数え：星座の弧に十の星が並び、数えるたび灯る |
| pages/t02 | 短冊数え：枝に十二枚の短冊が吊るされ、数えた枚が明るくなる |
| pages/t03 | 七夕飾りステップ：笹の茎を登る五つの飾りと番号札 |
| pages/t04 | 七夕クイズ：短冊・絵馬・おみくじ、そのもの三つの姿から選ぶ |
| pages/t05 | 織姫方向当て：三羽の折り鶴、目標に星、自分の向きの鶴が揺れる |
| pages/t06 | 天の川星数え：天の川の帯に沿って八つの星が灯る |
| pages/t07 | 短冊願い順番：願い短冊が星へ向かって大きくなっていく |
| pages/t08 | 短冊方向当て：左・中・右の短冊、目標の短冊に星 |
| pages/t09 | 天の川渡り順番：織姫と彦星のあいだ、五つの渡り星 |
| pages/t10 | 天の川色当て：三つの星飾り、色は模様札と文字で示す |
| pages/t11 | 織姫色当て：三つの着物姿、織り模様がそれぞれ違う |
| pages/t12 | 短冊色当て：三枚の短冊、色は模様札と文字で示す |
| pages/t13 | 天の川方向当て：天の川の弧の上に三つの星飾り |
| pages/t14 | 短冊計算：答えを書いた三枚の短冊 |
| pages/t15 | 織姫ステップ：機織りの縦糸と、進むたび横糸が織り込まれる |
| pages/t16 | 星計算：答えを添えた三つの星飾り |
| pages/t17 | 織姫星数え：機のそばの織姫の周りに十五の星が集まる |
| pages/t18 | 彦星方向当て：三つの吹き流し、牛と彦星が下にいる |
| pages/t19 | 七夕計算：答えを抱えた三つの吹き流し |
| pages/t20 | 七夕記録：笹全体の完成度と決まり記録の件数、六つの星の数え |

二十一ページとも 480×352 の画面に、452×252 のキャンバスへ直接描いた絵である。選択ボックスも項目行もボタンもない。

## 内容集

20本：19ゲーム（数える 4、クイズ 4、向き 4、段取り 4、算数 3）＋記録1本。数える目標は星数え 10／短冊数え 12／天の川星数え 8／織姫星数え 15、向きは1局6回、段取りは1局5手順、算数は 8+6／7+5／9+4。クイズは「七夕に願いを書くのはどれでしょう」（短冊・絵馬・おみくじ）、「天の川は何色に見えるでしょう」（白・青・赤）、「織姫の着物は何色でしょう」（白・赤・青）、「短冊で一番多い色はどれでしょう」（赤・青・黄）。段取りは七夕飾り（笹を立てる→願いを唱える）、短冊願い、天の川渡り、織姫の機織り。

## セッションをまたぐ保存

保存キー `tanabataGameShuuV1`（選んだゲーム、ゲームごとのベスト、決まった記録、lastError）。記録頁の完成度はこのベストの有無から数える。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー | キー | 役割 |
|---|---|---|
| 単指タップ | Enter | 焦点のラベルを実行（開く・進める・次へ・読み上げ・戻る） |
| 上下スワイプ | ArrowUp / ArrowDown | 焦点移動だけ。実行はしない |
| 頭の向き | 頭の向き yaw | 方向当てで左・中・右を合わせる |
| うなずき | onHeadGesture('nod') | 主確認（開く・進める）と同じ |
| ダブルタップ | Backspace | 前のページへ、一層だけ戻る |

スワイプは焦点だけを移し、実行は単指タップとうなずきだけが認められる。キー入力は keydown と keyup の対応帳簿を使う：keydown が実行して帳簿に付け、対応する keyup は長押しの長さによらず捨てる。対応のない keyup（シミュレータのスワイプは keyup だけを送る）はそのまま焦点を移す。宿主が全動作の前に送る GlobalHook は明示的に無視し、帳簿にも付けない。画面下のラベルはボタンではないので、スワイプが誤って実行させることはない。入口でゲームを替えるには「次へ」に焦点を移してタップする。

## エラーコード

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

失敗したときは画面に裸のコードを出し、lastError にコード・slug・バージョン・原文を残す。

## 判定説明

得点は本物のタップとうなずきだけで決まり、作った得点はない。数えるゲームは目標に達するか、一つ以上数えて「次へ」で決めると記録が残る。クイズと算数は選んだ答えが正解なら 10 点、違えば 0 点。段取りは五手順を終えるか、途中で「次へ」で決めると 5/5 として残る。方向当ては六回のうち目標の向きと合った回数が得点。ベストは前より大きいときだけ更新され、決まり記録は毎回追加される。

## 正直な境界

- 得点は本物のタップとうなずきだけで決まり、作った得点はない。
- 遊びの判定はデモの判定で、本物の七夕の動きを読み取るものではなく、えらんだものが目標と合うかだけで決める。
- 数えゲームの数は自分で見て数えた数で、カメラで数えるものではない。
- 一回の向きでは一区だけ変わり、中へ戻らないとまた変えられず、くるくる回らない。
- センサーが使えないときは「次へ」で向きを選べ、向きゲームの遊び方自体は変わらない。センサー失敗は E7001 を残す。
- 画面は単色の緑なので、色当ての色は模様札と文字で示す。実際の色は表示されない。
- 記録頁 t20 の仕組み自体は六つ数えて決める数えゲームで、完成度と記録件数は保存済みデータから描く。記録の一覧表示はない。
- プレビューでは頭の向き・うなずき・読み上げは再現できない。方向当ては「次へ」で向きを替えて確認する。

## プレビュー画像

[preview-tanabata-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-video.mp4)

![preview-tanabata-game-shuu-index.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-index.png)
![preview-tanabata-game-shuu-t01.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t01.png)
![preview-tanabata-game-shuu-t02.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t02.png)
![preview-tanabata-game-shuu-t03.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t03.png)
![preview-tanabata-game-shuu-t04.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t04.png)
![preview-tanabata-game-shuu-t05.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t05.png)
![preview-tanabata-game-shuu-t06.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t06.png)
![preview-tanabata-game-shuu-t07.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t07.png)
![preview-tanabata-game-shuu-t08.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t08.png)
![preview-tanabata-game-shuu-t09.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t09.png)
![preview-tanabata-game-shuu-t10.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t10.png)
![preview-tanabata-game-shuu-t11.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t11.png)
![preview-tanabata-game-shuu-t12.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t12.png)
![preview-tanabata-game-shuu-t13.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t13.png)
![preview-tanabata-game-shuu-t14.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t14.png)
![preview-tanabata-game-shuu-t15.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t15.png)
![preview-tanabata-game-shuu-t16.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t16.png)
![preview-tanabata-game-shuu-t17.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t17.png)
![preview-tanabata-game-shuu-t18.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t18.png)
![preview-tanabata-game-shuu-t19.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t19.png)
![preview-tanabata-game-shuu-t20.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t20.png)
![preview-tanabata-game-shuu-t01-s2.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t01-s2.png)

## 提審資料

### Feature Description

七夕の待ち時間、家族みんなで眼鏡一台を使って七夕のゲーム二十本で遊びます。入口は笹の枝に吊るされた二十の飾りで、選んだ飾りが揺れて光ります。数える・クイズ・向き・段取り・算数のゲームごとに得点を決めて、ベストと記録は次も残ります。頭を向けて向きを選び、うなずくだけで進めます。

### Opening Message

七夕へようこそ。笹の飾りを選んで、うなずいて遊ぼう。得点はちゃんと残るよ。

### Preview Media

[preview-tanabata-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-video.mp4)
![preview-tanabata-game-shuu-index.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-index.png)
![preview-tanabata-game-shuu-t05.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t05.png)
![preview-tanabata-game-shuu-t20.png](../../screenshots/tanabata-game-shuu/preview-tanabata-game-shuu-t20.png)

合計 4 ファイル（動画 1 本、画像 3 枚）。

### Change Log

#### Build 1.1.0

- Features：なし（仕組み・内容集は v1.0.0 と同じ）。
- Improvements：二十一ページともキャンバス描画に描き直した。笹の枝に吊るされた二十の飾り、選んだ飾りが揺れて光る。各ゲームはその飾りの小景で、進行・ベスト・記録件数・笹の完成度を絵の中に描く。キー入力に keyup 対応帳簿を入れ、GlobalHook を無視して、シミュレータのスワイプで焦点だけが移り、長押しを離しても二度実行されない。
- Fixes：なし。

#### Build 1.0.0

- Features：七夕ゲーム20本、ベストと記録の保存、読み上げ、方向当ての頭部センサー接線。
- Improvements：なし。
- Fixes：なし。

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 未実機検証 |
