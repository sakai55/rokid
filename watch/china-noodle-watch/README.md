# 拉面守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-noodle-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-noodle-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-noodle-watch.aix)

![机制绘制图：双手在上方拉开面团弧线，面条束如瀑布垂入大汤锅，六口小锅排在灶台上，选中锅蒸汽最高](../../screenshots/china-noodle-watch/proposal-china-noodle-watch-drawn.png)

> *面条瀑布就是界面，蒸汽高度就是剩余时间。* WA14 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成拉面垂线瀑布：双手在上方拉开面团弧线，面条束如瀑布垂入大汤锅，六种面是灶台上六口小锅，选中锅蒸汽最高、蒸汽随剩余时间变矮；守候页面条入锅、沸泡随计时变大；记录页出锅面碗排成一列。做面者双手沾面，看向一口锅、点头登记计时，多锅不煮过。

## 为什么做它 — 煮过只差半分钟

拉面店忙起来是六口锅同时滚：刀削面 180 秒、阳春面只要 90 秒，做面者双手沾面还在拉下一团，靠脑子记哪口锅先下、哪口该捞，差半分钟面就坨了。这个智能体把守候交给眼镜：看向哪口锅就守哪口锅，点头登记计时，到时语音提醒出锅并留记录，未到时点登记只报剩余时间、不写记录。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要沾面的手去点，屏幕还会被面粉糊住。
- **手表**：抬腕看倒计时要停下手里的面团，多锅还要逐个切。
- **耳机**：能念「还剩 30 秒」，但念的是哪口锅，仍要自己对号。
- **眼镜**：转头切锅位、点头登记，蒸汽高度画在眼前——哪口锅蒸汽矮了就是哪口快到时，视线与锅位在同一方向上。双手始终在面团上。

独占性同样直白：到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下；传感器不可用时如实报裸错误码，计时本身不依赖传感器。

## 功能

拉面店做面者双手沾面、看向一口锅、点头登记计时，到时提醒出锅并留记录，多锅不煮过。选面、转头切锅位、点头登记、到时提醒、确认出锅，五步闭环每口锅可反复用。

## 场景

中国拉面店灶台前双手沾面、不用掏手机，六口锅同时守候不煮过。

## 方向构成

中国在地 × 注意力（多锅计时守候）× 指向性（转头切锅位）。注意力承载六锅并行计时与到时提醒；指向性承载看向哪口锅就守哪口锅的头部方向协调。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手沾面时无法掏手机，看向哪口锅就守哪口锅，点头即登记。接线：`pages/watch/index.ink` 的 `_startSensor`＋`_onYaw`（`AbsoluteOrientationSensor`，左转切上一口锅、右转切下一口锅，须回中再切）＋点头经 `primaryTap` 登记计时；传感器不可用报 E7001。换成手机 App 同样流程要一只沾面的手，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 双手拉面弧线在上方，面条瀑布垂入大汤锅；六口灶台小锅排在下方，选中锅蒸汽最高 |
| pages/watch | 面条束入大锅，沸泡随计时变大，蒸汽高度即剩余时间；下方六口小锅各以蒸汽报状态 |
| pages/record | 出锅面碗排成一列，筷子挑起面条，空碗虚位以待 |

## 内容集

6 种面与建议煮面秒数：刀削面 180 秒、拉面 150 秒、担担面 120 秒、阳春面 90 秒、炸酱面 210 秒、牛肉面 240 秒。

## 跨会话持久化

存储键 `chinaNoodleWatchV1`（各面计时、出锅记录、lastError）。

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
- 预览宿主无头部传感器：转头切锅位在预览中不可达，靠标签切换演示，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-noodle-watch-index.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-index.png)
![preview-china-noodle-watch-watch.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-watch.png)
![preview-china-noodle-watch-watch-s2.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-watch-s2.png)
![preview-china-noodle-watch-record.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-record.png)

## 提审资料

### Feature Description

拉面店做面者双手沾面、看向一口锅、点头登记计时，到时提醒出锅并留记录，多锅不煮过。界面画成拉面瀑布：双手拉开面团、面条垂入大汤锅，六种面是六口灶台小锅，蒸汽高度即剩余时间。转头切锅位、点头登记，刀削面 180 秒到牛肉面 240 秒各有建议秒数，到时只提醒一次，未到时只报剩余不写记录。滑动移焦点、点按或点头确认，传感器失败给裸错误码。

### Opening Message

双手沾面也不怕煮过：看向一口锅、点头登记，蒸汽矮了就是快出锅了。

### Preview Media

[preview-china-noodle-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-noodle-watch/preview-china-noodle-watch-video.mp4)
![preview-china-noodle-watch-index.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-index.png)
![preview-china-noodle-watch-watch.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-watch.png)
![preview-china-noodle-watch-record.png](../../screenshots/china-noodle-watch/preview-china-noodle-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版拉面瀑布界面（三页 canvas：双手拉面选锅、面条入锅守候、出锅面碗记录）；机制绘制图 proposal-china-noodle-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六种面与建议秒数、转头切锅位、点头登记计时、到时提醒、出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
