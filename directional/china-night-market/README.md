# 夜市选摊指南

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-night-market
```

**AIX 直链下载**（最新 v1.1.0）：[china-night-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-night-market.aix)

![机制绘制图：斜拉灯串下六个摊棚剖面排开，烤串架、蒸笼碗、炸锅、水果筐、臭豆腐锅、凉粉碗各是摊位小景，选中的烧烤摊灯亮](../../screenshots/china-night-market/proposal-china-night-market-drawn.png)

> *灯串就是界面，亮起的摊就是选中的摊。* DI65 · 中国在地 × 指向性（转头选摊）× 注意力（逐项确认）。v1.1.0 界面画成夜市本身：斜拉的灯串下六个摊棚剖面排开，每个摊位是自己的小景——烧烤摊的烤串架冒烟、糖水摊的碗、炸串摊的油锅冒泡、水果摊的筐、臭豆腐摊的方块豆腐、凉粉摊的粉条；转头到哪个摊，哪个摊的棚灯亮起。确认页摊位放大，四项确认是右侧挂着的四枚印，确认一项盖一枚；记录页买完一次，灯串多亮一颗。

## 为什么做它 — 双手提袋的时候选摊

夜市买小吃最忙的时刻，是两只手都提着袋子、站在摊前排队的时候。掏手机、解锁、点开清单，要的正是你没有的那只手；摊主问「要辣吗」，你还得先把袋子换到一只手上。

这个智能体把顺序倒过来：摊位不用点，转头就选——头转向哪个摊，画面里哪个摊亮。点头逐项确认：看今日烤串、点十串羊肉串、确认是否烤熟、付钱记一笔，四项确认完才记一次买完。双手继续提袋。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：清单再全也要一只手、一次解锁，在摊前的人流里还要低头。
- **手表**：抬腕能看下一项，选摊和确认都要另一只手点小屏幕。
- **耳机**：能念确认项，但念到第几项、选的是哪个摊，没有画面锚点。
- **眼镜**：摊位画在视线里，转头即选、点头即确认，确认印一枚枚盖上，进度不用记在脑子里。

指向性在这里不是导航，是选择本身：**头指向哪个摊，哪个摊就亮。**

## 功能

夜市买小吃的人双手提袋、不用掏手机，靠转头选摊位、点头逐项确认 4 项，买完记一次。选摊、确认、记录三步闭环，一晚上逛几个摊就用几次。

## 场景

中国夜市买小吃者双手提袋，头部选摊、点头逐项确认 4 项，买完记一次。

## 方向构成

中国在地 × 指向性（转头选摊）× 注意力（逐项确认）。

## 眼镜独占能力

视线与头部方向协调：双手提袋时无法掏手机，转头到哪个摊位就选哪个摊位，点头即确认。接线：pages/index/index.ink 的 _startSensor（AbsoluteOrientationSensor，存在性守卫）＋ _onYaw（yaw 越过 ±0.35 弧度切摊、回到中位重新待命），点头 onHeadGesture('nod') 触发 primaryTap；传感器不可用或读数失败报 E7001，画面如实标注「无传感器·用标签选」，仍可用绘制标签选摊。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 斜拉灯串下六个摊棚剖面：烤串架、糖水碗、炸锅、水果筐、臭豆腐锅、凉粉碗，转头选中的摊棚灯亮 |
| pages/detail | 当前摊位放大，右侧四枚确认印逐项盖上，棚灯进度弧随确认推进 |
| pages/record | 两串灯串，买完一次多亮一颗；最近买完的摊位小景排在下方 |

## 内容集

摊位 6 个（烧烤摊、糖水摊、炸串摊、水果摊、臭豆腐摊、凉粉摊）× 每摊确认项 4 项＝24 个确认项，均为内置示例清单。

## 跨会话持久化

存储键 `chinaNightMarketV1`（已选摊位、买完记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用；头部朝向传感器为运行时 API，无清单权限项。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开摊位/下一个/确认一项/完成等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头 | AbsoluteOrientationSensor yaw | 选摊页左右转头切换摊位 |
| 点头 | onHeadGesture('nod') | 主确认（选摊页打开摊位，确认页确认一项） |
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

与默认能力的区隔在姿态：默认语音助手能念清单，但双手提袋时转头选摊、点头逐项确认的闭环是本台的机制；内容为内置示例，不冒充实时摊位信息。

## 诚实边界

- 价格与份量以现场摊位为准，内置清单为示例。
- 无传感器时可用绘制标签选摊，画面如实标注，不假装转头可用。
- 预览宿主无头部传感器：选摊页如实显示无传感器状态并报 E7001，转头选摊的真实手感在预览中不可达，不硬造。真机验证待完成。
- 只有 4 项全确认并点「完成」的摊位才记入记录，未确认完不记。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-night-market-detail-s2.png](../../screenshots/china-night-market/preview-china-night-market-detail-s2.png)
![preview-china-night-market-detail.png](../../screenshots/china-night-market/preview-china-night-market-detail.png)
![preview-china-night-market-index.png](../../screenshots/china-night-market/preview-china-night-market-index.png)
![preview-china-night-market-record.png](../../screenshots/china-night-market/preview-china-night-market-record.png)

## 提审资料

### Feature Description

夜市买小吃双手提袋不用掏手机：斜拉灯串下六个摊棚剖面排开，烤串架、糖水碗、炸锅、水果筐、臭豆腐锅、凉粉碗各是摊位小景，转头到哪个摊哪个摊亮，点头逐项确认四项（看今日、点单、确认、付钱记一笔），确认印一枚枚盖上，买完记一次、灯串多亮一颗，记录跨会话保存。无传感器时可用标签选摊并如实标注，失败只显示裸错误码。

### Opening Message

夜市开摊了！转头选一个摊，点头逐项确认，买完灯串就多亮一颗。

### Preview Media

[preview-china-night-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-night-market/preview-china-night-market-video.mp4)
![preview-china-night-market-index.png](../../screenshots/china-night-market/preview-china-night-market-index.png)
![preview-china-night-market-detail.png](../../screenshots/china-night-market/preview-china-night-market-detail.png)
![preview-china-night-market-detail-s2.png](../../screenshots/china-night-market/preview-china-night-market-detail-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版夜市界面（三页 canvas：灯串下六摊剖面选摊、放大摊位加四枚确认印、灯串完成度记录）；机制绘制图 proposal-china-night-market-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行，GlobalHook 宿主前缀显式忽略
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六个摊位转头选摊、每摊四项点头确认、买完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
