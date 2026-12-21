# 桜の花見写真

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-sakura-hanami-photo
```

**AIX 直リンクダウンロード**（最新 v1.1.0）：[sakura-hanami-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/sakura-hanami-photo.aix)

![機構の描画：太い枝が斜めに走り、十二の撮影点は枝先の花房、印を付けた房は五弁の花が開き、花びらが舞う](../screenshots/sakura-hanami-photo/proposal-sakura-hanami-photo-drawn.png)

> *枝がそのまま進み具合になる。* JP61 · 日本在地 × 指向性 × 注意力。v1.1.0 の画面は桜の枝そのもの：太い枝が斜めに走り、6 か所の名所 × 2 点＝12 の撮影点は枝先の花房として並ぶ。まだの点は蕾、印を付けた点は五弁の花が開いて花びらが舞う。撮影ページでは取景の枠が現在の花房を囲み、記録ページは満開度で枝全体の開き具合を見せる。

## なぜ作るか — 両手がふさがるのが花見の本番

花見の観光客の両手は、弁当と案内冊子でふさがっている。桜の名所に立って「ここを撮りたい」と思った瞬間に、鞄を探り、スマートフォンを取り出し、画面を見て構える——その間に視線は桜から外れ、手は荷物から離れる。

このエージェントは順序を逆にする。名所を見てうなずくだけで写真が撮れ、撮影点に印が付く。12 か所すべてに印が付き、撮影が済んだときだけ完了になる。撮ること自体が閉環の必須の一歩で、後付けの記録ではない。

## なぜ眼鏡か — スマートフォン、腕時計、イヤホンとの違い

- **スマートフォン**：カメラは高性能でも、取り出す手と構える目が要る。両手がふさがった花見では、その二つが一番足りない。
- **腕時計**：撮影点の残りは数えられても、桜を撮ることはできない。視線の先にあるものを写す道具ではない。
- **イヤホン**：「次は千鳥ヶ淵」と読み上げられても、撮れたかどうか、どこまで開いたかは見えない。
- **眼鏡**：見ている方向そのものが取景になる。うなずきで撮り、頭を向けて名所を切り替え、枝の開花具合が視界の中で進む。第一人称の即時撮影は、両手がふさがった姿勢でしか意味を持たない能力である。

## 機能

花見の観光客が両手のふさがったまま桜の名所を見てうなずいて写真を撮り、12 の撮影点に一つずつ印を付ける。6 か所の名所をめぐり、12 か所すべてに印が付き撮影が済んだときだけ完了を記録する。名所選び → 撮影 → 印付け → 完了確認の閉環を、花見のあいだ繰り返し使える。

## 場面

花見の観光客が、弁当と案内冊子で両手がふさがったまま、桜の名所を見てうなずくだけで写真を撮り、12 の撮影点に印を付けて花見を終える。

## 方向構成

日本在地 × 指向性（見た名所へ向けて撮る）× 注意力（12 の撮影点の見守り）。指向性は見る方向で名所を切り替える仕組みを担い、注意力は 12 の撮影点の逐項確認を担う。

## 眼鏡だけの能力

両手がふさがったときの第一人称での即時撮影：弁当と案内冊子で両手がふさがっていても、桜の名所を見てうなずくだけで写真が撮れ、撮影が完了への必須の一歩になる。接線は実コード通り：app.json に CAMERA を宣言し、pages/photo の photoTap が getUserMedia＋ImageCapture.takePhoto（mode: 'wide'）で撮り、Blob から data URL への変換は arrayBuffer＋分割 btoa。撮影なしでは完了を確認できない。頭の向きは pages/photo の AbsoluteOrientationSensor（存在確認あり）と _onYaw が担い、左右を向くと名所が切り替わり、正面に戻ると再び受け付ける。センサーが使えないときはラベル操作で進められ、読み取り失敗は E7001 を残す。

## ページ

三ページとも canvas 描画（480×352、単色の緑の階調）で、ページごとに構図が違う。選択枠も項目行もない：

| ページ | 画面 |
|---|---|
| pages/index | 太い枝と十二の花房。選んだ名所の二房が光り、蕾と開花で進み具合が見える |
| pages/photo | 同じ枝に取景の枠が現在の花房を囲み、撮影ずみかどうかはシャッターの円で示す |
| pages/record | 枝全体の満開度と記録件数、下に十二の花の目盛り |

## 内容集

名所 6 か所（上野恩賜公園／千鳥ヶ淵／目黒川／新宿御苑／隅田公園／井の頭恩賜公園）×撮影点 12 か所（1 か所 2 点、合計 12 点）：上野恩賜公園・桜並木の入口／不忍池のほとり、千鳥ヶ淵・桜のトンネル／ボート乗り場前、目黒川・川沿いの桜並木／橋の上から、新宿御苑・桜園の入口／芝生の桜の下、隅田公園・桜のトンネル／スカイツリーと桜、井の頭恩賜公園・井の頭池のほとり／桜の小道。記録は実数で数える。

## セッションをまたぐ保存

保存キー `sakuraHanamiPhotoV1`。選んだ名所、撮影点ごとの印、撮影の時刻とバイト数、花見の記録の配列、lastError を保存する。写真そのものはその場だけに置き、保存はしない。

## 権限

`CAMERA`（桜の名所の撮影）。音声読み上げに権限はいらない。位置情報は使わない。

## ジェスチャー対応

| ジェスチャー（つるのタッチパッド） | キーイベント | 本台での役割 |
|---|---|---|
| 単指タップ | Enter | 現在の焦点ラベルを実行（撮影へ／撮影する／印を付ける等） |
| 上下スワイプ | ArrowUp / ArrowDown | 描かれたラベルの間で焦点を移すだけ。スワイプでは実行しない |
| うなずき | onHeadGesture('nod') | 主確認（名所ページでは撮影へ、撮影ページでは撮影） |
| ダブルタップ | Backspace | 前のページへ戻る |

ラベルは canvas に描かれたもので、ボタンではない：シミュレーターのスワイプ（keyup のみ）では焦点が移るだけで誤実行せず、長押しを離しても二重に実行しない。実行はタップとうなずきだけが担う。撮影ページでは頭を左右に向けて名所を切り替える。

## エラーコード

失敗したときは画面に裸のコードだけを出し、最新のエラーを保存の `lastError`（裸コード、本台の slug、バージョン、原文）に残す。本台が出しうるのは：

- `E5001` 保存の書き込み失敗
- `E5002` 保存の読み込み失敗
- `E3005` 音声読み上げ失敗
- `E8001` ページ遷移失敗
- `E7001` 頭部センサー不可または読取失敗
- `E8004` カメラが見つからない
- `E2001` 撮影失敗
- `E2013` 写真の符号化失敗

## 判定の説明

撮影が完了の必須条件であることが本台の判定である：印だけでは完了にならず、撮影だけでも完了にならない。12 か所すべての印と撮影済みの両方がそろって初めて記録を書く。写真は本人の確認だけに使い、名所の自動識別は主張しない。

## 正直な境界

- 写真は本人の確認だけに使う。他の人の顔を識別しないし、名所を自動で識別するとは言わない。
- 撮影なしでは完了を確認できない。印が付いていない撮影点があるときは記録を書かない。
- プレビューにカメラはないので撮影は失敗として表示し（E8004）、成功したふりはしない。撮影済みと完了の状態はプレビューでは到達できない。
- プレビューには頭部センサーもないため、頭の向きでの名所切替は実機でしか確かめられない。ラベル操作では同じ流れを進められる。
- 写真そのものは保存しない。残るのは撮影の時刻とバイト数だけである。

## プレビュー画像

v1.1.0 ローカルプレビュー描画（480×352 の眼鏡キャンバス、2 倍出力 960×704）。名所選び → 撮影（プレビューにカメラがなく正直に失敗）→ 記録の流れ：

![preview-sakura-hanami-photo-index.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-index.png)
![preview-sakura-hanami-photo-photo.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-photo.png)
![preview-sakura-hanami-photo-photo-s2.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-photo-s2.png)
![preview-sakura-hanami-photo-record.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-record.png)

## 提審資料

### Feature Description

花見の観光客が、弁当と案内冊子で両手がふさがったまま、桜の名所を見てうなずくだけで写真を撮り、12 の撮影点に印を付ける。6 か所の名所（上野恩賜公園、千鳥ヶ淵、目黒川、新宿御苑、隅田公園、井の頭恩賜公園）は太い枝の花房として描かれ、印を付けるたびに一房ずつ五弁の花が開く。スワイプで焦点を移し、タップとうなずきで実行する。12 か所すべてに印が付き撮影が済んだときだけ完了を記録し、写真は本人の確認だけに使う。

### Opening Message

花見で両手がふさがっていても大丈夫。桜の名所を見て、うなずいて写真を撮ろう。枝の花が一房ずつ開いていくよ。

### Preview Media

[preview-sakura-hanami-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-video.mp4)
![preview-sakura-hanami-photo-index.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-index.png)
![preview-sakura-hanami-photo-photo.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-photo.png)
![preview-sakura-hanami-photo-record.png](../screenshots/sakura-hanami-photo/preview-sakura-hanami-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の桜の枝の画面（三ページ canvas：花房の名所選び、取景枠の撮影、満開度の記録）；機構の描画図 proposal-sakura-hanami-photo-drawn.png；15 秒プレビュー動画の撮り直し；keyup 対応の帳簿でシミュレーターのスワイプは焦点移動のみ、長押しを離しても二重実行しない
- Improvements: 各ページの def に navigationBarTitleText を併記（aix check 問題なし）；描画の部品を lib.js に集約；ボタンではなく canvas のラベルで操作；README を説明の叙事で作り直し
- Fixes: なし（機構、内容集、API 接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版；6 か所の名所と 12 の撮影点、うなずき撮影、印付け、完了記録のセッションをまたぐ保存

## デバイス試験情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 未実機検証 |
