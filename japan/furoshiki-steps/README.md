# 風呂敷の包み方

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-furoshiki-steps
```

**AIX 直接ダウンロード（最新版）：** [furoshiki-steps.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/furoshiki-steps.aix)

![広げた風呂敷を真上から見た図。六つの包み方は柄の違う菱形の布で、選んだ布が真ん中で大きくなる](../../screenshots/furoshiki-steps/proposal-furoshiki-steps-drawn.png)

> 包み方の手順は一覧ではない。一枚の布だ。四隅が一つずつ中央へ折れ、最後に結び目が中央で形になる。進み具合は折れた角の数そのものだ。

## なぜこの作品か

贈り物を風呂敷で包む人は、布と荷物で両手がふさがっている。包み方は六種あり、それぞれ四つの手順がある。手順書を開く手も、携帯電話を置く場所もない。この案内は広げた布を真上から見た図を目の前に置き、頭の向きで包み方を選び、うなずきで手順を一つずつ進め、包み終えたら記録する。次の手順は声でも聞ける。

## なぜ眼鏡か — 携帯電話・時計・イヤーバドとの違い

- **携帯電話**：布と荷物で両手がふさがっているとき取り出せず、包みの横に置いて見下ろすのも難しい。
- **時計**：手首を上げて小さな画面を読む必要があり、進めるには反対の手がいる。
- **イヤーバド**：音声だけでは、どの角が折れて、次にどの角を折るのかを見せられない。
- **眼鏡**：布が視線の真ん中にある。頭を向けるだけで包み方が変わり、うなずくだけで角が一つ中央へ折れる。

正直に書く。これは眼球追跡ではなく頭の向きである。包み方の選択は AbsoluteOrientationSensor の yaw を読み（±0.35 で切替、まっすぐで再武装）、うなずきは onHeadGesture('nod')。センサーが使えないときはスワイプで選び、センサー読取失敗は E7001 を出す。包み方の手順は目安で、布の大きさや荷物の形に合わせて加減する。

## 方向と排他の哲学

この作品で方向は四隅から中央へ向かうことだ。布の角は外側から中心へ集まり、結び目は中心で生まれる。排他性は布と荷物に両手を取られた包みの最中、その数分間にある。手が空いていれば手順書を見ながら包めばよく、手が縛られているとき、頭の向きとうなずきは他のどんな入力も代われない手順の進め方になる。

## 機能

六つの包み方（本包み、花包み、瓶包み、箱包み、二つ包み、結び目包み）が柄の違う菱形の布として並ぶ。水玉、花の紋、縦縞、格子、中央で二分、青海波。選んだ布が真ん中で大きくなり、中央には荷物の形——箱、花の結び、瓶、二つの荷物——が置かれる。記録は畳んだ布の重なりとして選択の端にある。手順画面では布の四隅が一つずつ中央へ折れた三角形になり、次に折る角には点線の折り目と矢印が出る。四つ折れたら結び目が中央で形になる。記録画面では包み終わった包みが列になる。

## ページ

| ページ | 役割 |
|---|---|
| pages/index | 菱形の布で包み方を選ぶ、選んだ布が真ん中で拡大 |
| pages/confirm | 四隅が中央へ折れ、結び目が形になる手順画面 |
| pages/record | 包み終わった包みの列として残る記録 |

三ページとも 480×352 のキャンバスに直接描いた画面である。

## 内容集

包み方 6 種（本包み／花包み／瓶包み／箱包み／二つ包み／結び目包み）×手順 4 つ、合計 24 手順。記録は件数で数える。

## セッションをまたぐ保存

保存キー `furoshikiStepsV1`。選んだ包み方、包み方ごとの確認ずみ手順数、包み記録の配列、lastError を保存する。

## 権限

権限なし。音声読み上げに権限はいらない。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー | キー | 役割 |
|---|---|---|
| 単指タップ | Enter | 主確認（包み方の選択・手順を進める） |
| 上下スワイプ | ArrowUp / ArrowDown | 焦点移動：包み方の選択、動作ラベル間の移動 |
| 頭の向き | 頭の向き yaw | 包み方の切替 |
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

- 包み方の手順は目安で、布の大きさや荷物の形に合わせて加減する。
- 記録は包み終えた記録のみで、包みの出来ばえの判定はしない。
- センサーが使えないときはスワイプで選ぶ。記録は 4 つの手順を全部終えたときだけ付く。

## プレビュー画像

![菱形の布：本包みが真ん中で拡大](../../screenshots/furoshiki-steps/preview-furoshiki-steps-index.png)
![頭を向けて瓶包みを選んだところ](../../screenshots/furoshiki-steps/preview-furoshiki-steps-index-s2.png)
![手順画面：次に折る角に点線の折り目](../../screenshots/furoshiki-steps/preview-furoshiki-steps-confirm.png)
![二つ折れたところ：角の三角形が中央に届いた](../../screenshots/furoshiki-steps/preview-furoshiki-steps-confirm-s2.png)
![記録画面：包み終わった包みの列](../../screenshots/furoshiki-steps/preview-furoshiki-steps-record.png)

## 提審資料

### Feature Description

贈り物を風呂敷で包む人が、布と荷物で両手がふさがったまま、頭の向きで包み方を選び、うなずきで手順を一つずつ進め、一包みできたら記録します。画面は広げた布を真上から見た図で、四隅が中央へ折れる様子がそのまま進み具合になります。

### Opening Message

風呂敷の包み方です。頭を向けて包み方を選び、うなずくと布の角が一つずつ中央へ折れます。両手がふさがっていても包み終えられます。

### Preview Media

[preview-furoshiki-steps-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/furoshiki-steps/preview-furoshiki-steps-video.mp4)
![preview-furoshiki-steps-index.png](../../screenshots/furoshiki-steps/preview-furoshiki-steps-index.png)
![preview-furoshiki-steps-confirm-s2.png](../../screenshots/furoshiki-steps/preview-furoshiki-steps-confirm-s2.png)
![preview-furoshiki-steps-record.png](../../screenshots/furoshiki-steps/preview-furoshiki-steps-record.png)

合計 4 ファイル（動画 1 本、画像 3 枚）。動画はプレビューで包み方を選び手順を進める実際の流れの録画である。

### Change Log

- Features：包み方6種の頭向き選択、手順4つのうなずき推進、包み記録と読み上げ。
- Improvements：1.1.0 で三ページともキャンバス描画に描き直した。布の真上図と中央へ折れる四隅、結び目。キー入力に keyup 対応帳簿を入れ、シミュレータのスワイプで焦点が移り、長押しを離しても二度実行されない。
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
