# 回転寿司注文

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-kaiten-sushi-order
```

**AIX 直接ダウンロード（最新版）：** [kaiten-sushi-order.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/kaiten-sushi-order.aix)

![回転レーンを真上から見た図。六つの皿が楕円のベルトを回り、選んだ皿だけ箸に挟まれて真ん中へ持ち上がる](../../screenshots/kaiten-sushi-order/proposal-kaiten-sushi-order-drawn.png)

> 注文票は一覧ではない。回るベルトだ。皿はレーンを巡り、選んだ皿だけが箸に挟まれて持ち上がり、ベルトには空いた場所が残る。その空きが注文の進み具合になる。

## なぜこの作品か

回転寿司のレーンの前で、両手に荷物と醤油皿を持ったまま寿司を選ぶ場面は珍しくない。レーンは流れ続け、迷っている間にも皿は過ぎていく。寿司を決め、添え物を四つ確認し、注文票を声で読み上げるまでを、荷物を置かずに終えたい。この案内はレーンを真上から見た図を目の前に置き、頭の向きで寿司を選び、うなずきで添え物を一つずつ皿の周りに付ける。

## なぜ眼鏡か — 携帯電話・時計・イヤーバドとの違い

- **携帯電話**：荷物と醤油皿で両手がふさがっているとき取り出せず、レーンの前で見下ろす余裕もない。
- **時計**：手首を上げて小さな画面を読む必要があり、選ぶには反対の手がいる。
- **イヤーバド**：音声だけでは、どの皿が持ち上がり、添え物が幾つ付いたかを見せられない。
- **眼鏡**：レーンが視線の真ん中にある。頭を向けるだけで皿が変わり、うなずくだけで添え物が皿に付く。

正直に書く。これは眼球追跡ではなく頭の向きである。寿司の選択は AbsoluteOrientationSensor の yaw を読み（±0.35 で切替、まっすぐで再武装）、うなずきは onHeadGesture('nod')。センサーが使えないときはスワイプで選び、センサー読取失敗は E7001 を出す。寿司と値段は内蔵の見本で、レーンの表示が正しい。注文は記録のみで、店への送信はしない。

## 方向と排他の哲学

この作品で方向はベルトを回ることだ。皿は楕円のレーンを巡り続け、選ばれた皿だけが輪から外れて真ん中へ上がる。排他性は両手が荷物と醤油皿に縛られたレーンの前、その一分間にある。手が空いていれば皿を直接取ればよく、手が縛られているとき、頭の向きとうなずきは他のどんな入力も代われない注文の手段になる。

## 機能

寿司六種（まぐろ、サーモン、えび、たまご、いくら、あなご）が楕円ベルトの上の皿として巡る。握りの形は種ごとに違う：まぐろの赤身の板、サーモンの脂の縞、えびの曲がった身と尾、たまごの海苔の帯、いくらの軍艦の粒、あなごの長い身にたれの線。選んだ皿は箸に挟まれて真ん中へ持ち上がり、ベルトには点線の空きが残る。確認ずみの添え物は皿の縁の点で分かる。記録はカウンター脇の重ね皿として選択の端にある。確認画面では四つの添え物（わさび多め、しょうゆ多め、ねぎ増し、生姜）が皿の周りに付き、記録画面では重ねた皿の山になる。

## ページ

| ページ | 役割 |
|---|---|
| pages/index | レーンの真上図で寿司を選ぶ、選んだ皿が箸で持ち上がる |
| pages/confirm | 添え物が皿の周りに付いていく確認画面 |
| pages/record | 重ねた皿の山として残る注文記録 |

三ページとも 480×352 のキャンバスに直接描いた画面である。

## 内容集

寿司 6 種（まぐろ／サーモン／えび／たまご／いくら／あなご）×トッピング 4 つ（わさび多め／しょうゆ多め／ねぎ増し／生姜）。注文記録は実数で数える。

## セッションをまたぐ保存

保存キー `kaitenSushiOrderV1`。選んだ寿司、寿司ごとの確認ずみトッピング数、注文記録の配列、lastError を保存する。

## 権限

権限なし。音声読み上げに権限はいらない。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー | キー | 役割 |
|---|---|---|
| 単指タップ | Enter | 主確認（寿司の選択・トッピングの確認） |
| 上下スワイプ | ArrowUp / ArrowDown | 焦点移動：寿司の選択、動作ラベル間の移動 |
| 頭の向き | 頭の向き yaw | 寿司の切替 |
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

- 寿司と値段は内蔵の見本で、レーンの表示が正しい。
- 注文は記録のみで、店への送信はしない。
- センサーが使えないときはスワイプで選ぶ。注文記録は 4 つのトッピングを全部確認したときだけ付く。

## プレビュー画像

![レーンの真上図：まぐろの皿が箸で持ち上がった](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-index.png)
![頭を向けてえびを選んだところ、ベルトに空きが残る](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-index-s2.png)
![確認画面：添え物が皿の周りで順番を待つ](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-confirm.png)
![二つ確認したところ：わさびとしょうゆが付いた](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-confirm-s2.png)
![記録画面：重ねた皿の山](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-record.png)

## 提審資料

### Feature Description

回転寿司のレーンの前で、両手に荷物と醤油皿を持ったまま、頭の向きで寿司を選び、うなずきでトッピングを一つずつ確認し、注文票を声で読み上げます。画面は回転レーンを真上から見た図で、選んだ皿が箸に挟まれて持ち上がり、ベルトの空きが進み具合になります。

### Opening Message

回転寿司注文です。頭を向けて寿司を選び、うなずくと添え物が一つずつ皿に付きます。両手がふさがっていても注文を終えられます。

### Preview Media

[preview-kaiten-sushi-order-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-video.mp4)
![preview-kaiten-sushi-order-index.png](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-index.png)
![preview-kaiten-sushi-order-confirm-s2.png](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-confirm-s2.png)
![preview-kaiten-sushi-order-record.png](../../screenshots/kaiten-sushi-order/preview-kaiten-sushi-order-record.png)

合計 4 ファイル（動画 1 本、画像 3 枚）。動画はプレビューで寿司を選びトッピングを確認する実際の流れの録画である。

### Change Log

- Features：寿司6種の頭向き選択、トッピング4つのうなずき確認、注文記録と読み上げ。
- Improvements：1.1.0 で三ページともキャンバス描画に描き直した。レーンの真上図と箸で持ち上がる皿、ベルトの空き。キー入力に keyup 対応帳簿を入れ、シミュレータのスワイプで焦点が移り、長押しを離しても二度実行されない。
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
