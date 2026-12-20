# 引越し手帳ハブ

**Studio インポートアドレス**（Global AIUI Studio の Import Project 入力欄にコピー）：

```
https://github.com/sakai55/rokid/tree/agent-hikkoshi-hub
```

**AIX 直接ダウンロード**（最新 v1.1.0）：[hikkoshi-hub.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/hikkoshi-hub.aix)

![機構の描画：引越しトラックの荷台に段ボール箱が積み上がり、箱の面に品目のピクトグラムが描かれ、選んだ箱が開く](../../screenshots/hikkoshi-hub/proposal-hikkoshi-hub-drawn.png)

> *トラックの荷台がそのまま手帳で、選んだ箱が開く。* JP37 ・ 日本在地 × 集合総控 × 路縁坡 × 注意力。v1.1.0 では画面を引越しトラックそのものとして描く：荷台に20個の段ボール箱が積み上がり、箱の面には中身のピクトグラム（書類、電球、炎、蛇口、通帳、ランドセル、ソファ、天秤、時計など）が描かれ、選んだ箱の蓋が開く。道具ページでは開いた箱の中からその道具の品目が現れ、進み具合が箱の縁の丸印で進み、記録ページでは積み上がった箱の光り具合が完成度になる。

## なぜ作るのか — 手続きは荷物より先に山になる

引越しで一番重いのは家具ではない。転出届、転入届、電気、ガス、水道、郵便転送、銀行、免許、保険、学校、粗大ごみ——手続きの山が、荷造りの合間に何度も割り込んでくる。紙のリストは段ボールの下に埋まり、スマホのメモは両手がふさがった玄関先では開けない。

この Agent は20の手続きと道具をひとつの手帳に集め、道具ごとの進み具合と全体の進み具合をいつも同じ場所に示す。箱をひとつ開けて、項目をひとつ確認して、閉じる。その繰り返しで山が減っていく。

## なぜ眼鏡なのか — スマホ、時計、イヤホンとの違い

- **スマホ**：リストは正確だが、荷物を抱えた手と、役所の窓口で下を向く視線を要求する。
- **時計**：手首で進み具合は見えるが、20の道具の全体像と次の一手までは載らない。
- **イヤホン**：次の手続きを読み上げられるが、どこまで終わったかの絵は残らない。
- **眼鏡**：荷台の箱の積み上がりが視界の中にあり、終わった箱は光り、残りの箱は暗いまま残る。両手は荷物に、視線は前へ。進み具合が「読む数字」ではなく「積み上がった絵」で分かることが、この台の主張である。

## 機能

引越しをする人が、20の手続きと道具をひとつの手帳で進める。チェックリスト、手順、見積比較、採寸メモ、費用計算、記録の道具を備え、道具ごとの完了数と全体の進み具合を示し、記録はセッションをまたいで残る。

## 場面

引越しの準備から当日まで、荷造りと手続きを並行して進める人が、両手を空けずに次の一手と全体の進み具合を確認する。

## 方向構成

日本在地 × 集合総控 × 路縁坡 × 注意力。日本在地は転出届・転入届、電気・ガス・水道、郵便転送、運転免許、健康保険、学校の転校、粗大ごみといった日本の引越し固有の手続きを担う。集合総控は20の道具をひとつのハブに集め全体の進み具合を示す。路縁坡は手続きを小さな項目に分けて順番に確認できる形にし、初めての人を取り残さない。注意力は進み具合と記録を手帳に残し、次に何をすべきか一目で分かるようにする。

## 眼鏡ならではの能力

視界の中での段階指引と集合総控：荷台に積まれた20個の箱が全体像そのもので、選んだ箱が開いて中身の道具が現れ、項目ごとの進み具合が箱の縁に描かれる。接線は app.json の権限なし（permissions は空）、各道具ページの確認・手順・保存の操作と、保存キーへの記録、TTS の読み上げのみで、カメラも位置情報も使わない。スマホの同じリストは手と低頭を要求する。独占性は姿勢にあり、算法にはない。

## ページ

21ページすべて canvas 描画（480×352、単色緑の階調）で、ページごとに構図が異なり、選択枠や項目行はない：

| ページ | 画面 |
|---|---|
| pages/index | 引越しトラックの荷台に20個の段ボール箱が積み上がり、面のピクトグラムで道具が分かり、選んだ箱の蓋が開いて名前が大きく出る |
| pages/t01 | 転出届チェック：開いた箱から転出届の書類と印鑑が現れ、5項目の進み具合が箱の縁の丸印で進む |
| pages/t02 | 転入届チェック：開いた箱から転入届の書類と家の印が現れ、5項目の進み具合が箱の縁の丸印で進む |
| pages/t03 | 電気手続き：開いた箱から電球が光って現れ、4手順が箱の縁の丸印で進む |
| pages/t04 | ガス手続き：開いた箱からガスの炎が現れ、4手順が箱の縁の丸印で進む |
| pages/t05 | 水道手続き：開いた箱から蛇口と水滴が現れ、4手順が箱の縁の丸印で進む |
| pages/t06 | インターネット移転：開いた箱からルーターと電波が現れ、4手順が箱の縁の丸印で進む |
| pages/t07 | 郵便転送：開いた箱から郵便ポストが現れ、4手順が箱の縁の丸印で進む |
| pages/t08 | 銀行住所変更：開いた箱から通帳が現れ、5項目の進み具合が箱の縁の丸印で進む |
| pages/t09 | 運転免許住所変更：開いた箱から免許証が現れ、4手順が箱の縁の丸印で進む |
| pages/t10 | 健康保険手続き：開いた箱から十字の保険証が現れ、4手順が箱の縁の丸印で進む |
| pages/t11 | 学校転校手続き：開いた箱からランドセルが現れ、5項目の進み具合が箱の縁の丸印で進む |
| pages/t12 | 粗大ごみ申込：開いた箱からソファが現れ、6項目の進み具合が箱の縁の丸印で進む |
| pages/t13 | 部屋別荷造り：開いた箱から間取り図が現れ、6部屋の進み具合が箱の縁の丸印で進む |
| pages/t14 | 業者見積比較：開いた箱の上に天秤が立ち、3社の見積が金額とともに並び、選んだ社が輪で囲まれる |
| pages/t15 | 新居採寸メモ：開いた箱から巻尺が現れ、6部屋の記録済みが箱の縁の丸印で進む |
| pages/t16 | ご近所挨拶リスト：開いた箱から隣り合う家々が現れ、6軒の進み具合が箱の縁の丸印で進む |
| pages/t17 | 防災確認：開いた箱から防災ヘルメットが現れ、6項目の進み具合が箱の縁の丸印で進む |
| pages/t18 | 当日タイムライン：開いた箱から時計が現れ、8つの時間帯が箱の縁の丸印で進む |
| pages/t19 | 費用計算：開いた箱の左右に業者費とその他費用の柱が金額の高さで立ち、調整中の柱が光る |
| pages/t20 | 引越し記録：20個の段ボール箱が積み上がり、完了した道具の箱が光って完成度を示す |

## 内容集

道具20件。チェックリスト8ページ（t01 転出届5項目、t02 転入届5項目、t08 銀行5項目、t11 学校転校5項目、t12 粗大ごみ6項目、t13 部屋別荷造り6部屋、t16 ご近所挨拶6軒、t17 防災確認6項目）で計44項目。手順7ページ（t03 電気、t04 ガス、t05 水道、t06 インターネット移転、t07 郵便転送、t09 運転免許、t10 健康保険、各4手順）で計28手順。t14 業者見積比較は3社（A社 85000円・作業員3名・午前便、B社 72000円・作業員2名・午後便、C社 98000円・作業員4名・梱包付き）。t15 新居採寸メモは6部屋。t18 当日タイムラインは8つの時間帯。t19 費用計算は業者費とその他費用の2項目を5000円ずつ調整。t20 引越し記録は直近の記録と完了した道具の数、費用合計を示す。

## セッションをまたぐ保存

保存キー `hikkoshiHubV1`（選択中の道具、道具ごとの完了数と状態、記録の配列、費用計算、見積の選択、`lastError`）。

## 権限

なし。TTS にマニフェスト権限は不要で、カメラは一切呼び出さない。

## ジェスチャー対応表

| ジェスチャー（テンプル側タッチパッド） | キーイベント | 本 Agent での役割 |
|---|---|---|
| 1回タップ | Enter | 焦点のラベルを実行する（ひらく／前へ／次へ／切替／保存など） |
| 上スワイプ / 下スワイプ | ArrowUp / ArrowDown | 描かれたラベルの間で焦点を移す。スワイプでは実行しない |
| うなずき | `onHeadGesture('nod')` | 主な承認操作（各ページの primaryTap：開く、切替、手順を進める、確定など） |
| 2回タップ | Backspace | 前のページに1段だけ戻る |

ラベルは canvas に描かれたものでボタンではない：シミュレーターのスワイプ（keyup のみ）では焦点が移るだけで誤って実行せず、長押しの解放で二重に実行せず、実行はタップとうなずきだけである。

## エラーコード

失敗した場合は眼鏡の画面に裸のコードだけを表示し、直近のエラーを保存データの `lastError` に書き込む（含まれるのはコード、本 Agent の slug、バージョン、原文）。本 Agent で出る可能性があるコード：

- `E5001` 記録の保存に失敗（保存の書き込みで例外）
- `E3005` 読み上げに失敗（TTS の speak で例外）
- `E8001` ページ切り替えに失敗（navigateTo / navigateBack で例外）

## 判定の説明

完了数は利用者自身の確認操作による記録であり、役所や事業者への届出が済んだことの証明にはならない。見積の3社は比較のためのメモであり、実際の見積書ではない。

## 誠実な境界

- 手続き内容は一般的な手順の目安であり、役所・事業者の最新案内が優先です。実際の窓口、受付時間、必要書類は、利用する役所・事業者の案内で確認してください。
- 金額は利用者が入力・調整した目安であり、業者の見積そのものではありません。実際の費用は業者の見積書が正です。
- 完了数は利用者自身の確認操作による記録であり、役所や事業者への届出が済んだことの証明にはなりません。
- プレビューでは保存と読み上げの失敗状態は再現しにくく、実機検証は未完了です。

## プレビュー画像

v1.1.0 のローカルプレビュー描画（480×352 の眼鏡キャンバス、2倍出力 960×704）。ハブから各道具ページまでを順に描く：

![preview-hikkoshi-hub-index.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-index.png)
![preview-hikkoshi-hub-t01.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t01.png)
![preview-hikkoshi-hub-t02.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t02.png)
![preview-hikkoshi-hub-t03.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t03.png)
![preview-hikkoshi-hub-t04.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t04.png)
![preview-hikkoshi-hub-t05.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t05.png)
![preview-hikkoshi-hub-t06.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t06.png)
![preview-hikkoshi-hub-t07.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t07.png)
![preview-hikkoshi-hub-t08.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t08.png)
![preview-hikkoshi-hub-t09.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t09.png)
![preview-hikkoshi-hub-t10.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t10.png)
![preview-hikkoshi-hub-t11.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t11.png)
![preview-hikkoshi-hub-t12.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t12.png)
![preview-hikkoshi-hub-t13.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t13.png)
![preview-hikkoshi-hub-t14.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t14.png)
![preview-hikkoshi-hub-t15.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t15.png)
![preview-hikkoshi-hub-t16.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t16.png)
![preview-hikkoshi-hub-t17.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t17.png)
![preview-hikkoshi-hub-t18.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t18.png)
![preview-hikkoshi-hub-t19.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t19.png)
![preview-hikkoshi-hub-t20.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t20.png)
![preview-hikkoshi-hub-t01-s2.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t01-s2.png)

## 提審資料 (Review Submission)

### Feature Description

引越し手帳ハブ：引越しの手続きをひとつの手帳に集めた Agent です。転出・転入手続き、電気・ガス・水道、郵便転送などの20の道具を、トラックの荷台に積まれた段ボール箱として描き、選んだ箱が開いて中身の道具が現れます。チェックリスト、手順、見積比較、採寸メモ、費用計算、記録で進み具合を管理し、完了した箱が光って全体の完成度を示します。スワイプで焦点を移し、タップとうなずきで確認します。

### Opening Message

引越しの手続きですね。20の道具をひとつの手帳に集めました。箱をひとつずつ開けて、進めていきましょう。

### Preview Media

[preview-hikkoshi-hub-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/hikkoshi-hub/preview-hikkoshi-hub-video.mp4)
![preview-hikkoshi-hub-index.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-index.png)
![preview-hikkoshi-hub-t01.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t01.png)
![preview-hikkoshi-hub-t20.png](../../screenshots/hikkoshi-hub/preview-hikkoshi-hub-t20.png)

### Change Log

#### Build 1.1.0

- Features added: 描画版の引越しトラック画面（21ページ canvas：荷台の箱から選ぶ、開いた箱の中身と進み具合、積み上がった箱の完成度）；機構の描画 proposal-hikkoshi-hub-drawn.png；15秒プレビュー動画の再録画；keyup の対応付け台帳により、シミュレーターのスワイプでは焦点だけが移り、長押しで二重に実行しない
- Improvements: 各ページの def に navigationBarTitleText を併記（aix check がきれい）；描画の基本部品を lib.js に集約；ボタンではなく canvas にラベルを描く；README を解説の物語として書き直し
- Fixes: なし（機構、内容集、API の接線、保存キー、エラーコード、権限は v1.0.0 と同じ）

#### Build 1.0.0

- Features added: 初版。引越しをする人が、20の手続きと道具をひとつの手帳で進める

## デバイスのテスト情報

| 項目 | 内容 |
|---|---|
| Studio 名 | 未記入 |
| Version / Build | 1.1.0 |
| App Category | 未記入 |
| Intent Description | 未記入 |
| Agent ID | 未記入 |
| 状態 | 実機未検証 |
