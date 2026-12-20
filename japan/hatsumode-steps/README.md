# 初詣の参拝手順

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-hatsumode-steps
```

**AIX 直接下载（最新版）：** [hatsumode-steps.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/hatsumode-steps.aix)

![神社の参道の縦深：石灯籠が左右に並び、選んだ灯籠に火が入り、一歩進むごとに小灯籠が一つずつ点灯する](../../screenshots/hatsumode-steps/proposal-hatsumode-steps-drawn.png)

> 初詣の手順は一覧ではない。参道を歩くことそのものだ。段階は沿道の石灯籠、一歩進むごとに灯りが一つ増える。

## なぜこの作品か

初詣に来た高齢者の両手は、お守りと絵馬でふさがっている。参拝の作法は頭にあっても、六段階二十四歩の今どこにいるかは、手がふさがるほど曖昧になる。携帯電話を取り出すには、持ったものをどこかへ置かなければならない。この案内は参道そのものを目の前に置き、うなずくだけで次の一歩へ進み、次の一歩が声で聞ける。灯籠の火が増えることで、数字を読まなくても今の場所がわかる。

## なぜ眼鏡か — 携帯電話・時計・イヤーバドとの違い

- **携帯電話**：お守りと絵馬を持ったまま取り出せず、見下ろす瞬間に本殿から視線が離れる。
- **時計**：手首を上げて小さな画面を読む必要があり、送るには反対の手がいる。その手もふさがっている。
- **イヤーバド**：音声だけでは、参道のどこまで進んだかを見せられない。
- **眼鏡**：案内が視線と同じ軸の上にある。本殿を見る目そのままで今の一歩を見て、うなずき一つで確定する。

正直に書く。これは眼球追跡ではなく、うなずき確認である。眼鏡に視線追跡はなく、この設計はあるふりをしない。参拝の作法は一般的な手順で、神社ごとの違いは境内の案内が正解である。

## 方向と排他の哲学

この作品で方向は参道の縦深である。奥の鳥居と本殿へ向かう道が、そのまま手順の進む向きになる。排他性は両手がお守りと絵馬に縛られたその瞬間にある。手が空いていればうなずく理由はなく、手が縛られているとき、うなずきは他のどんな入力も代われない唯一の確認になる。

## 機能

参拝六段階（参道に入る、手水舎、参拝、賽銭と鈴、お守りと絵馬、帰りの確認）×各四歩、合計二十四歩。最初の画面では六段階が参道脇の石灯籠として並び、選んだ灯籠に火が入り、段階の絵が参道の真ん中に大きく出る。絵馬掛けの記録も選択の輪の最後にある。段階画面では四歩が小灯籠として並び、うなずくごとに一つずつ点灯する。四歩を終えた段階は参拝記録に残り、記録画面では絵馬掛けに下がる絵馬の列になる。

## ページ

| ページ | 役割 |
|---|---|
| pages/index | 参道の縦深と六基の石灯籠で段階を選ぶ |
| pages/guide | 段階の絵と四基の小灯籠、うなずきで一歩ずつ点灯 |
| pages/record | 絵馬掛けに下がる参拝記録 |

三ページとも 480×352 のキャンバスに直接描いた画面で、構成はページごとに異なる。

## 内容集

参拝 6 段階 × 各 4 歩、合計 24 歩。記録は件数で数える。

## セッションをまたぐ保存

保存キー `hatsumodeStepsV1`。選んだ段階、段階ごとの終えた歩数、参拝記録の配列、lastError を保存する。

## 権限

権限なし。音声読み上げに権限はいらない。カメラと位置情報は使わない。

## ジェスチャー対応

| ジェスチャー | キー | 役割 |
|---|---|---|
| 単指タップ | Enter | 主確認（段階の選択・一歩の進行） |
| 上下スワイプ | ArrowUp / ArrowDown | 焦点移動：段階の選択、動作ラベル間の移動 |
| うなずき | onHeadGesture('nod') | 主確認と同じ |
| ダブルタップ | Backspace | 前のページへ、一層だけ戻る |

スワイプは焦点だけを移し、実行は単指タップとうなずきだけが認められる。キー入力は keydown と keyup の対応帳簿を使う：keydown が実行して帳簿に付け、対応する keyup は長押しの長さによらず捨てる。対応のない keyup（シミュレータのスワイプは keyup だけを送る）はそのまま焦点を移す。画面のラベルはボタンではない view なので、スワイプが誤って実行させることはない。

## エラーコード

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗

失敗したときは画面に裸のコードを出し、lastError にコード・slug・バージョン・原文を残す。

## 正直な境界

- 参拝の作法は一般的な手順で、神社ごとの違いは境内の案内が正解です。
- 4歩を終えていない段階は記録しません。
- うなずきが使えないときはタップで進めます。

## プレビュー画像

![参道の縦深：六基の石灯籠と鳥居](../../screenshots/hatsumode-steps/preview-hatsumode-steps-index.png)
![参拝の段階を選んだところ：本殿の絵と灯る灯籠](../../screenshots/hatsumode-steps/preview-hatsumode-steps-index-s2.png)
![段階画面：次の一歩と四基の小灯籠](../../screenshots/hatsumode-steps/preview-hatsumode-steps-guide.png)
![二歩進んだところ：小灯籠が二つ点灯](../../screenshots/hatsumode-steps/preview-hatsumode-steps-guide-s2.png)
![記録画面：絵馬掛けに下がる絵馬](../../screenshots/hatsumode-steps/preview-hatsumode-steps-record.png)

## 提審資料

### Feature Description

初詣に来た高齢者が両手にお守りと絵馬を持ったまま、携帯電話を取り出さずに、うなずきで6段階24歩の参拝手順を一つずつ進め、段階を終えたら参拝を記録します。画面は神社の参道の縦深で、段階は沿道の石灯籠、一歩進むごとに小灯籠が点灯します。

### Opening Message

初詣の参拝手順です。段階を選んでうなずくと次の一歩へ進みます。両手がふさがっていても、灯籠の火と音声で二十四歩を終えられます。

### Preview Media

[preview-hatsumode-steps-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/hatsumode-steps/preview-hatsumode-steps-video.mp4)
![preview-hatsumode-steps-index.png](../../screenshots/hatsumode-steps/preview-hatsumode-steps-index.png)
![preview-hatsumode-steps-guide-s2.png](../../screenshots/hatsumode-steps/preview-hatsumode-steps-guide-s2.png)
![preview-hatsumode-steps-record.png](../../screenshots/hatsumode-steps/preview-hatsumode-steps-record.png)

合計 4 ファイル（動画 1 本、画像 3 枚）。動画はプレビューで段階を選び歩を進める実際の流れの録画である。

### Change Log

- Features added：6段階24歩の案内、うなずき進行と音声読み上げ、参拝記録。
- Improvements：1.1.0 で三ページともキャンバス描画に描き直した。参道の縦深と石灯籠の点灯で進み具合を示す。キー入力に keyup 対応帳簿を入れ、シミュレータのスワイプで焦点が移り、長押しを離しても二度実行されない。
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
