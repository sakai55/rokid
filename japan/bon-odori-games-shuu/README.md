# 盆踊りゲーム集

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-bon-odori-games-shuu
```

**AIX 直接ダウンロード（最新版）：** [bon-odori-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/bon-odori-games-shuu.aix)

![櫓を真ん中に置いた盆踊りの輪。二十のゲームは櫓を囲む踊り手の位置で、選んだ位置の提灯が灯る](../../screenshots/bon-odori-games-shuu/proposal-bon-odori-games-shuu-drawn.png)

> ゲームの一覧は表ではない。櫓を囲む盆踊りの輪だ。二十のゲームは輪の中の踊り手の位置で、選んだ位置だけ提灯が灯って腕が上がる。

## なぜこの作品か

盆踊り会場の待ち時間、家族みんなで眼鏡一台を使って遊びたい。うちわや提灯で両手がふさがっていても、頭を向けてえらび、うなずいて決められれば、輪の外に立ったまま遊べる。ゲームは二十本——数える、順番、クイズ、方向当て、計算——で、ベストと記録は次も残る。待ち時間がそのまま盆踊りの予習になる。

## なぜ眼鏡か — 携帯電話・時計・イヤーバドとの違い

- **携帯電話**：うちわと提灯で両手がふさがっているとき取り出せず、輪の中で見下ろすのも危ない。
- **時計**：手首を上げて小さな画面を読む必要があり、選ぶには反対の手がいる。
- **イヤーバド**：音声だけでは、提灯が幾つ灯り、踊り手が輪のどこまで進んだかを見せられない。
- **眼鏡**：櫓と輪が視線の真ん中にある。スワイプで輪を回り、うなずくだけで提灯が灯り、踊り手が進む。

正直に書く。これは眼球追跡ではなく頭の向きである。全ゲーム頁のうなずき onHeadGesture('nod') が主確認で、方向当て頁 t05／t08／t13／t18 は AbsoluteOrientationSensor の yaw を左・中・右の三区で読み、中へ戻って再武装し、一回の向きで一区だけ変わる。センサーが使えないときはスワイプとラベルでえらぶ。遊びの判定はデモの判定で、本物の盆踊りの動きを読み取るものではない。数えゲームの数は、目の前の提灯や踊り手を自分で見て数えた数を入れるもので、カメラで数えるものではない。

## 方向と排他の哲学

この作品で方向は櫓を囲んで回ることだ。盆踊りの輪は中心の太鼓を囲んで回り続け、ゲームもその輪の位置として並ぶ。排他性はうちわと提灯に両手を取られた会場の待ち時間にある。手が空いていれば携帯電話で遊べばよく、手が縛られているとき、輪を回る選択とうなずきの決定は他のどんな入力も代われない遊び方になる。

## 機能

入口は櫓を真ん中に置いた輪で、二十の踊り手が楕円に並ぶ。選んだ位置の提灯が灯って腕が上がり、ベストを持つ位置には小さな灯りが付く。各ゲームの画面も櫓と提灯と踊り手で描く。数えるゲームでは目標の数だけ提灯が並び、うなずくたび一つ灯る。順番ゲームでは五人の踊り手が輪の弧に並び、順に進んで提灯が灯る。クイズと計算では三つの提灯から選び、選んだ提灯が灯る。方向当てでは左・中・右の踊り手に目標の提灯が付き、自分の向きの踊り手が大きくなる。記録頁では最近の記録が提灯の列に灯る。

## ページ

| ページ | 役割 |
|---|---|
| pages/index | 櫓を囲む輪で二十のゲームを選ぶ |
| pages/t01 | 盆踊り数え |
| pages/t02 | 盆踊り提灯数え |
| pages/t03 | 盆踊り順番 |
| pages/t04 | 盆踊りクイズ |
| pages/t05 | 提灯方向当て |
| pages/t06 | うちわ数え |
| pages/t07 | やぐら飾り順番 |
| pages/t08 | 盆踊り方向当て |
| pages/t09 | 提灯順番 |
| pages/t10 | 提灯色当て |
| pages/t11 | 浴衣色当て |
| pages/t12 | 盆踊りお盆クイズ |
| pages/t13 | 浴衣方向当て |
| pages/t14 | 提灯計算 |
| pages/t15 | 盆踊り振り付け順番 |
| pages/t16 | 盆踊り計算 |
| pages/t17 | 浴衣数え |
| pages/t18 | うちわ方向当て |
| pages/t19 | 浴衣計算 |
| pages/t20 | 盆踊り記録 |

二十一ページとも 480×352 のキャンバスに直接描いた画面である。

## 内容集

20のゲーム：数え4つ（盆踊り数え10／盆踊り提灯数え12／うちわ数え8／浴衣数え15）＋方向当て4つ（提灯方向当て／盆踊り方向当て／浴衣方向当て／うちわ方向当て、1回に6回）＋クイズ4つ（盆踊りクイズ／提灯色当て／浴衣色当て／盆踊りお盆クイズ）＋順番4つ（盆踊り順番／やぐら飾り順番／提灯順番／盆踊り振り付け順番、5段階ずつ）＋計算3つ（提灯計算 8+6／盆踊り計算 7+5／浴衣計算 9+4）＋盆踊り記録1つ。クイズの答えは本物の盆踊りの事実（やぐらで太鼓を打つ／提灯はふつう赤／浴衣は藍色が多い／盆踊りはお盆にご先祖さまを迎える踊り）。

## セッションをまたぐ保存

保存キー `bonOdoriGamesShuuV1`。えらんだゲーム、ゲームごとのベスト、終わった記録、lastError を保存する。

## 権限

権限の宣言なし。音声読み上げは宿主管理で、宣言は不要。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー | キー | 役割 |
|---|---|---|
| 単指タップ | Enter | 主確認（ゲームを開く・進む・決める） |
| 上下スワイプ | ArrowUp / ArrowDown | 焦点移動：輪の位置、動作ラベル間の移動 |
| 頭の向き | 頭の向き yaw | 方向当てで左・中・右を合わせる |
| うなずき | onHeadGesture('nod') | 主確認と同じ |
| ダブルタップ | Backspace | 前のページへ、一層だけ戻る |

スワイプは焦点だけを移し、実行は単指タップとうなずきだけが認められる。キー入力は keydown と keyup の対応帳簿を使う：keydown が実行して帳簿に付け、対応する keyup は長押しの長さによらず捨てる。対応のない keyup（シミュレータのスワイプは keyup だけを送る）はそのまま焦点を移す。画面のラベルはボタンではない view なので、スワイプが誤って実行させることはない。

## エラーコード

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗

失敗したときは画面に裸のコードを出し、lastError にコード・slug・バージョン・原文を残す。

## 正直な境界

- 得点は本物のうなずきとタップだけで決まり、作った得点はない。
- 遊びの判定はデモの判定で、本物の盆踊りの動きを読み取るものではなく、えらんだものが目標と合うかだけで決める。
- 数えゲームの数は自分で見て数えた数で、カメラで数えるものではない。
- 一回の向きでは一区だけ変わり、中へ戻らないとまた変えられず、くるくる回らない。
- センサーが使えないときはスワイプとラベルでえらぶ。センサー失敗は E7001 を残す。

## プレビュー画像

![櫓を囲む輪：盆踊り数えの位置で提灯が灯った](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-index.png)
![輪を回って提灯方向当てを選んだところ](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-index-s2.png)
![盆踊り数え：提灯が並んで数えるのを待つ](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t01.png)
![盆踊り提灯数え](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t02.png)
![盆踊り順番：五人の踊り手が輪の弧に並ぶ](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t03.png)
![盆踊りクイズ：三つの提灯から選ぶ](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t04.png)
![提灯方向当て：目標の提灯が左に付いた](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t05.png)
![うちわ数え](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t06.png)
![やぐら飾り順番](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t07.png)
![盆踊り方向当て](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t08.png)
![提灯順番](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t09.png)
![提灯色当て](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t10.png)
![浴衣色当て](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t11.png)
![盆踊りお盆クイズ](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t12.png)
![浴衣方向当て](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t13.png)
![提灯計算](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t14.png)
![盆踊り振り付け順番](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t15.png)
![盆踊り計算](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t16.png)
![浴衣数え](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t17.png)
![うちわ方向当て](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t18.png)
![浴衣計算](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t19.png)
![盆踊り記録：提灯の列に記録が灯る](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t20.png)

## 提審資料

### Feature Description

盆踊り会場の待ち時間、家族みんなで眼鏡一台を使って盆踊りのゲーム二十本で遊びます。入口は櫓を囲む輪で、選んだ位置の提灯が灯ります。数えるゲームでは提灯が一つずつ灯り、順番ゲームでは踊り手が輪を進み、ベストと記録は次も残ります。

### Opening Message

盆踊りゲーム集です。輪を回ってゲームをえらび、うなずいて提灯を灯しましょう。二十本のゲームが櫓の周りで待っています。

### Preview Media

[preview-bon-odori-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-video.mp4)
![preview-bon-odori-games-shuu-index.png](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-index.png)
![preview-bon-odori-games-shuu-t03.png](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t03.png)
![preview-bon-odori-games-shuu-t20.png](../../screenshots/bon-odori-games-shuu/preview-bon-odori-games-shuu-t20.png)

合計 4 ファイル（動画 1 本、画像 3 枚）。動画はプレビューで輪を回ってゲームを開き、提灯を灯す実際の流れの録画である。

### Change Log

- Features：盆踊りゲーム20本、ベストと記録の保存、読み上げ。
- Improvements：1.1.0 で二十一ページともキャンバス描画に描き直した。櫓を囲む輪と灯る提灯、踊り手。キー入力に keyup 対応帳簿を入れ、シミュレータのスワイプで焦点が移り、長押しを離しても二度実行されない。
- Fixes：なし。

## デバイス試験情報

| 項目 | 値 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 未記入 |
