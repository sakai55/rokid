# 煲汤守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-soup-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-soup-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-soup-watch.aix)

![机制绘制图：长颈吊罐剖面悬在文火火苗环上，汤面油花圈与药材包浮沉，六种汤是罐身挂牌，选中罐蒸汽带即剩余](../../screenshots/china-soup-watch/proposal-china-soup-watch-drawn.png)

> *吊罐就是界面，蒸汽高度就是剩余时间。* WA16 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成长颈吊罐剖面：陶吊罐由横梁吊绳悬在文火火苗环上，长颈收口、圆腹垂下，汤面油花圈与药材包浮沉；六种汤是挂在罐身弧线上的木牌，选中牌放大亮起、罐口蒸汽带随剩余时间变矮；守候页汤面沸泡随计时变大、火苗随状态升降，右侧六块小牌各以圆点报状态；记录页出锅汤碗排成一列。家庭煲汤者双手忙，看向一口汤锅、点头登记计时，多锅不煲过。

## 为什么做它 — 一锅汤要守一个小时

煲汤慢：鸡汤 3600 秒、排骨汤 3000 秒，最快的冬瓜汤也要 1200 秒。守汤的人双手忙着备菜、洗碗，靠脑子记哪锅先下、哪锅该出，差一刻钟汤就煲过了头。这个智能体把守候交给眼镜：看向哪口锅就守哪口锅，点头登记计时，到时语音提醒出锅并留记录，未到时点登记只报剩余时间、不写记录。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要忙着的手去点，厨房里屏幕还沾水沾油。
- **手表**：抬腕看倒计时要停下手里的活，多锅还要逐个切。
- **耳机**：能念「还剩 900 秒」，但念的是哪口锅，仍要自己对号。
- **眼镜**：转头切锅位、点头登记，蒸汽高度画在眼前——哪口锅蒸汽矮了就是哪口快到时，视线与锅位在同一方向上。双手始终在灶台上。

独占性同样直白：到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下；传感器不可用时如实报裸错误码，计时本身不依赖传感器。

## 功能

家庭煲汤者双手忙，看向一口汤锅、点头登记计时，到时提醒出锅并留记录，多锅不煲过。选汤、转头切锅位、点头登记、到时提醒、确认出锅，五步闭环每口锅可反复用。

## 场景

中国家庭煲汤者双手忙，看向一口汤锅、点头登记计时，多锅不煲过。

## 方向构成

中国在地 × 注意力（多锅计时守候）× 指向性（转头切锅位）。注意力承载六锅并行计时与到时提醒；指向性承载看向哪口锅就守哪口锅的头部方向协调。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手忙时无法掏手机，看向哪口汤锅就守哪口汤锅，点头即登记。接线：`pages/watch/index.ink` 的 `_startSensor`＋`_onYaw`（`AbsoluteOrientationSensor`，左转切上一口锅、右转切下一口锅，须回中再切）＋点头经 `primaryTap` 登记计时；传感器不可用报 E7001。守候页 onLoad 读存储 selected 定初始点位。换成手机 App 同样流程要一只忙着的手，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 长颈吊罐悬在文火环上，汤面油花与药材包浮沉；六种汤是罐身挂牌，选中牌亮起、蒸汽即剩余 |
| pages/watch | 吊罐沸泡随计时变大、火苗随状态升降、蒸汽高度即剩余；右侧六块小牌以圆点报各锅状态 |
| pages/record | 出锅汤碗排成一列，汤勺搭在碗边，空位虚线以待 |

## 内容集

6 种汤与建议煲汤秒数：鸡汤 3600 秒、排骨汤 3000 秒、鱼汤 1800 秒、冬瓜汤 1200 秒、莲藕汤 2400 秒、玉米汤 1500 秒。

## 跨会话持久化

存储键 `chinaSoupWatchV1`（各汤计时、出锅记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/登记计时/下一个/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页开始守候，守候页登记计时） |
| 转头 | AbsoluteOrientationSensor | 守候页左转/右转切锅位，须回中再切 |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

与默认计时器的区隔在锅位指向：转头切锅、点头登记、蒸汽即剩余、多锅并行守候且到时只提醒一次，不是通用倒计时换皮。计时未到时点登记只报剩余时间不写记录，出锅记录只由到时后的确认产生。

## 诚实边界

- 计时未到时点登记只报剩余时间，不写记录。
- 到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下。
- 无传感器时滑动标签切锅位可玩，计时本身不依赖传感器；传感器失败报 E7001。
- 预览宿主无头部传感器：转头切锅位在预览中不可达，靠标签切换演示，不硬造。建议秒数以真实时间计，预览内不会走完一锅。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-soup-watch-index.png](../../screenshots/china-soup-watch/preview-china-soup-watch-index.png)
![preview-china-soup-watch-watch.png](../../screenshots/china-soup-watch/preview-china-soup-watch-watch.png)
![preview-china-soup-watch-watch-s2.png](../../screenshots/china-soup-watch/preview-china-soup-watch-watch-s2.png)
![preview-china-soup-watch-record.png](../../screenshots/china-soup-watch/preview-china-soup-watch-record.png)

## 提审资料

### Feature Description

家庭煲汤者双手忙，看向一口汤锅、点头登记计时，到时提醒出锅并留记录，多锅不煲过。界面画成长颈吊罐剖面：陶罐悬在文火环上，汤面油花与药材包浮沉，六种汤是罐身挂牌，蒸汽高度即剩余时间。转头切锅位、点头登记，鸡汤 3600 秒到冬瓜汤 1200 秒各有建议秒数，到时只提醒一次，未到时只报剩余不写记录。滑动移焦点、点按或点头确认，传感器失败给裸错误码。

### Opening Message

双手忙也不怕煲过：看向一口汤锅、点头登记，蒸汽矮了就是快出锅了。

### Preview Media

[preview-china-soup-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-soup-watch/preview-china-soup-watch-video.mp4)
![preview-china-soup-watch-index.png](../../screenshots/china-soup-watch/preview-china-soup-watch-index.png)
![preview-china-soup-watch-watch.png](../../screenshots/china-soup-watch/preview-china-soup-watch-watch.png)
![preview-china-soup-watch-record.png](../../screenshots/china-soup-watch/preview-china-soup-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版长颈吊罐界面（三页 canvas：挂牌选汤、沸泡火苗守候、出锅汤碗记录）；机制绘制图 proposal-china-soup-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六种汤与建议秒数、转头切锅位、点头登记计时、到时提醒、出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
