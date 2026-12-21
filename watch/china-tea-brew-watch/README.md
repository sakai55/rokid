# 功夫茶守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-tea-brew-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-tea-brew-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-tea-brew-watch.aix)

![机制绘制图：茶席俯视，茶盘上盖碗、紫砂壶、公道杯与品茗杯，六种茶是茶叶罐，选中罐的茶叶倾入盖碗](../../screenshots/china-tea-brew-watch/proposal-china-tea-brew-watch-drawn.png)

> *茶席就是界面，水汽和茶汤色阶就是剩余时间。* WA12 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成一席功夫茶本身：条纹茶盘上盖碗、紫砂壶、公道杯、品茗杯俯视排开，六种茶是茶盘上方六只茶叶罐，选中的罐把茶叶倾进盖碗；守候页盖碗的水汽越足、茶汤越浅，剩的时间越多，到时水汽收尽、茶汤最深；记录页每出汤一次，茶盘上多一只斟满的品茗杯。

## 为什么做它 — 泡过头发生在双手拿壶杯的时候

功夫茶泡过头，从来不是不知道秒数。铁观音 60 秒、普洱 90 秒、龙井 45 秒——秒数都写在心里，问题是那一分钟里双手拿着壶和杯，眼睛盯着水线，手机在茶盘边上也腾不出手去按计时器。几泡茶轮着来，哪一泡登记了、哪一泡到时了，靠记性迟早串。

这个智能体把计时搬到视线里。看向一种茶、点头登记，茶汤色阶和水汽在眼前推进；到时语音提醒出汤，确认后记一条。计时未到时点登记只报剩余时间，不写记录——不让手忙脚乱把没泡好的茶记成出汤。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再准也要一只手解锁、点按，泡茶时那只手正拿着壶。
- **手表**：抬腕看秒数要把壶放下，六种茶哪种在计时也排不开。
- **耳机**：能念「还剩 20 秒」，但念完就没了，茶汤推进到哪一步没有参照。
- **眼镜**：转头到哪种茶就守哪种茶，点头即登记，水汽与色阶一直在视线里推进。双手继续拿壶杯。

## 功能

功夫茶冲泡时，泡茶者双手拿壶杯、看向一种茶、点头登记计时，到时提醒出汤并留记录。选茶、登记、守候、确认出汤，四步闭环可一席反复用，多种茶可同时计时。

## 场景

功夫茶冲泡时，泡茶者双手拿壶杯、看向一种茶、点头登记计时，多茶不泡过。

## 方向构成

中国在地 × 注意力（多茶计时守候）× 指向性（转头切茶位）。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手拿壶杯时无法掏手机，转头到哪种茶就守哪种茶，点头即登记。接线：pages/watch/index.ink 的 _startSensor（AbsoluteOrientationSensor）＋_onYaw（左转切上一种、右转切下一种，须回中再切）＋点头触发 primaryTap 登记计时；传感器不可用报 E7001，无传感器时标签切茶位仍可玩，计时本身不依赖传感器。语音播报不需要清单权限，相机与定位不用。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 茶席俯视：六只茶叶罐在茶盘上方，选中罐的茶叶倾入盖碗，盘上紫砂壶、公道杯与品茗杯；正在计时的罐带环、已到时的罐带实点 |
| pages/watch | 盖碗放大居中，剩余时间环绕碗，茶汤色阶随浸泡加深、水汽随剩余时间收放；上方六罐标出各茶计时状态 |
| pages/record | 茶盘上品茗杯列：每出汤一次多一只斟满的杯并写茶名，紫砂壶在旁注水 |

## 内容集

6 种茶与建议冲泡秒数：铁观音 60 秒、普洱 90 秒、龙井 45 秒、大红袍 75 秒、菊花茶 120 秒、白茶 180 秒。

## 跨会话持久化

存储键 `chinaTeaBrewWatchV1`（各茶计时、出汤记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 上滑／下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 单指点按 | Enter | 执行当前焦点标签（开始守候／登记计时／下一个／看记录／播报等） |
| 点头 | onHeadGesture('nod') | 主确认（选茶页开始守候，守候页登记计时或确认出汤） |
| 转头（守候页） | AbsoluteOrientationSensor yaw | 左转切上一种茶，右转切下一种茶，须回中再切 |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

计时未到时点登记只报剩余时间，不写记录；到时提醒每茶只说一次，出汤记录只由到时后的登记确认写下。剩余时间环、水汽与茶汤色阶都是同一计时的画法，不另设判定。

## 诚实边界

- 无传感器时标签切茶位可玩，计时本身不依赖传感器；预览宿主无头部传感器，守候页会如实报 E7001，转头切茶位在预览中不可达。
- 到时提醒在页面重算时触发（登记、切茶、传感器读数等刷新点），没有独立的后台闹钟；长时间不操作时提醒可能迟到下一次刷新。
- 建议秒数是本台内容集的固定值，不随水温、投茶量调整，茶汤色阶是计时进度的画法，不是实测浓度。
- 真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-tea-brew-watch-index.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-index.png)
![preview-china-tea-brew-watch-watch.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-watch.png)
![preview-china-tea-brew-watch-watch-s2.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-watch-s2.png)
![preview-china-tea-brew-watch-record.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-record.png)

## 提审资料

### Feature Description

功夫茶冲泡时双手拿壶杯、看向一种茶、点头登记计时，到时提醒出汤并留记录。六种茶（铁观音 60 秒、普洱 90 秒、龙井 45 秒、大红袍 75 秒、菊花茶 120 秒、白茶 180 秒）画成茶席上的茶叶罐，选中罐的茶叶倾入盖碗；守候页水汽与茶汤色阶就是剩余时间，转头切茶位，多种茶可同时计时。计时未到只报剩余、不写记录，到时确认才记出汤。

### Opening Message

功夫茶守候已备好！看向一种茶，点头登记计时，水汽收尽、茶汤最深时出汤。

### Preview Media

[preview-china-tea-brew-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-video.mp4)
![preview-china-tea-brew-watch-index.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-index.png)
![preview-china-tea-brew-watch-watch.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-watch.png)
![preview-china-tea-brew-watch-watch-s2.png](../../screenshots/china-tea-brew-watch/preview-china-tea-brew-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版茶席界面（三页 canvas：茶叶罐选茶、盖碗水汽与色阶守候、品茗杯出汤记录）；机制绘制图 proposal-china-tea-brew-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；6 种茶与建议秒数、转头切茶位、点头登记计时、到时提醒与出汤记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
