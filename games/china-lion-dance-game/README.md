# 舞狮游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-lion-dance-game
```

**AIX 直接下载**（最新版 v1.1.0）：[china-lion-dance-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-lion-dance-game.aix)

![机制绘制图：狮头正面作舞台，八式是鬃毛上的簇，目标招式写在右侧鼓面上，落在眼](../../screenshots/china-lion-dance-game/proposal-lion-stage.png)

> *狮头是舞台，招式落在耳、眼、口、须。* GA98 · 中国在地 × 游戏 × 指向性。v1.1.0 界面改为狮头正面绘制：八式是鬃毛上的八簇毛，选中的一簇亮起；对练时目标招式写在右侧鼓面上，你的招式落在狮头的耳、眼、口、须四部位之一，部位亮起就是这一招的落点。十轮进度是梅花桩，记录页是桩阵上的旗。

## 为什么做它 — 舞狮的招式本来就长在狮头上

南狮的招式名不是抽象的动作编号。起势、采青、酣睡、出洞、抓痒、施礼、惊跃、上楼台——每一式都是狮头在做表情：耳朵抖、眼睛眨、嘴巴张、胡须颤。把八式排成一列文字让玩家选，是把狮子拆成了菜单。

这件作品把招式放回狮头上。八式沿鬃毛排开，转头选招式，选中的一簇鬃毛亮起，对应的部位——耳、眼、口、须——跟着亮。鼓面报出目标招式和它的落点，你对上同一式，点头开练。十轮打完结算计分，最佳成绩跨会话保存。孩子与家人在客厅里不用掏手机，头就是狮头。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：触屏选招式是手指的游戏，狮头只是背景图；头不动，招式的「落点」无从谈起。
- **手表**：小屏幕装不下狮头，抬腕点按更不是舞狮的姿势。
- **耳机**：能报招式名，但耳、眼、口、须的落点是看的，不是听的。
- **眼镜**：佩戴者的头就是狮头。转头选招式、点头开练，部位在眼前亮起——指向性在这里不是导航，是表演本身。

这也是本作的指向性哲学：**头部方向即招式落点。** 排他性同样直白：判定是演示判定，只比对选定招式与目标招式，不检测真实舞狮动作，也不虚构分数。

## 功能

中国家庭舞狮时间，孩子与家人用眼镜玩 10 轮舞狮招式比拼，转头选招式、点头开练，结算计分、最佳成绩跨会话保存。选招式、对鼓面、点头、结算——单机制完整玩法闭环，可反复开局。

## 场景

中国家庭舞狮练习时间，孩子与家人用眼镜玩 10 轮舞狮招式比拼，转头选招式、点头开练，结算计分。

## 方向构成

中国在地 × 游戏 × 指向性（转头选招式）。游戏承载 10 轮比拼循环；指向性承载转头选招式（左退一个／右进一个、回中再换）与招式落点部位的呈现。

## 眼镜独占能力

头部方向协调：转头选舞狮招式、点头开练，不用掏手机。接线：pages/play/index.ink 的 _startSensor＋_onYaw（回正再武装、左退一个／右进一个、分段动作、绝不转圈）＋ onHeadGesture 点头触发 primaryTap 开练；无传感器时画布标签切招式可玩。传感器失败报 E7001。换成手机 App，转头与落点都不复存在——独占性在姿势，不在算法。

## 页面

三页均为 canvas 绘制（480×352、单色绿绿色阶），每页视觉构成不同，不是框＋字列表：

| 页面 | 画面 |
|---|---|
| pages/index | 狮头正面：八式沿鬃毛与右侧鼓边排开，选中的簇与部位（耳／眼／口／须）亮起 |
| pages/play | 狮头对鼓面：目标招式与落点写在鼓上，你的招式部位亮起，十轮梅花桩进度 |
| pages/record | 梅花桩阵与侧鼓：每次结算在一根桩上留一面旗 |

## 内容集

舞狮招式 8 式（南狮规范动作名，见维基百科「舞狮」南狮舞动造型：起势、采青、酣睡、出洞、抓痒、施礼、惊跃、上楼台；采青为南狮最常见表演方式）。计划草拟的拜年／探路／吐福／卧睡／扑蝶／登高未见于规范动作名录，已按核实规则删去，未使用。10 轮固定目标序列 [5, 1, 7, 0, 4, 6, 2, 3, 5, 1] 写在代码里，与 GA93 空竹 [1, 4, 0, 6, 2, 7, 3, 5, 1, 4]、GA94 新西兰哈卡 [3, 6, 1, 7, 0, 4, 2, 5, 3, 6]、GA96 太极 [3, 0, 6, 2, 7, 4, 1, 5, 3, 0]、GA83 踢毽子 [0, 4, 1, 7, 3, 5, 2, 6, 4, 1]、GA87 跳绳 [2, 0, 5, 1, 7, 3, 6, 4, 2, 0] 均不同。

## 跨会话持久化

存储键 `chinaLionDanceGameV1`（最佳成绩、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 键事件 | 在本 Agent 中的作用 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始舞狮／下一个／开练 …） |
| 上滑／下滑 | ArrowUp / ArrowDown | 在画布标签间移动焦点——滑动不执行 |
| 转头左／右 | AbsoluteOrientationSensor yaw | 对练页退一个／进一个招式（回中再换） |
| 点头 | onHeadGesture('nod') | 主确认（开始舞狮、开练） |
| 双击 | Backspace | 返回上一页 |

标签画在画布上，不是按钮：模拟器滑动（只送 keyup）只移焦点不触发任何动作，执行只认点按与点头。

## 错误码

失败时眼镜屏显裸码、最近一次错误写入持久数据的 `lastError`（含码、本台 slug、版本与原文）。本台可能出现的码：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

「舞狮」在全仓仅出现于 3 个 .ink 文件：games/china-festival-game-shuu 内一首迷你游戏标题「舞狮节奏」（春节 hub，g04 节奏游戏）与 games/china-lantern-games 的一道问答题。本台为独立舞狮游戏（8 个真实招式＋10 轮头部游戏），内容集与机制与 hub 内一首节奏迷你游戏不同，按空竹／太极独立游戏与 hub 迷你游戏共存先例建；标题不用「舞狮节奏」。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 招式判定为演示判定、非物理识别：点头开练只比对选定招式与目标招式，不检测真实舞狮动作。
- 分段动作：一次转头只换一个招式，须回中再换，绝不转圈。
- 目标序列固定写在代码里，不声称随机抽取。
- 无传感器时画布标签切招式可玩，计分规则不变。
- 预览主机无头部传感器：对练页如实报 E7001（见截图 play），招式切换靠标签完成；真机验证待 GO 一轮。

## 预览截图

以下为 v1.1.0 本地预览渲染（480×352 眼镜画布，2× 出图 960×704），脚本实走选招式→对练→命中一轮→记录全流程：

![preview-china-lion-dance-game-index.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-index.png)
![preview-china-lion-dance-game-index-s2.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-index-s2.png)
![preview-china-lion-dance-game-play.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-play.png)
![preview-china-lion-dance-game-play-s2.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-play-s2.png)
![preview-china-lion-dance-game-record.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-record.png)

## 提审资料 (Review Submission)

### Feature Description

中国家庭舞狮时间，孩子与家人用眼镜玩 10 轮舞狮招式比拼。八式南狮招式（起势、采青、酣睡、出洞、抓痒、施礼、惊跃、上楼台）长在狮头鬃毛上，招式落在耳、眼、口、须四部位；转头选招式、点头开练，目标招式写在鼓面上，十轮结算计分、最佳成绩跨会话保存。判定为演示判定，不检测真实舞狮动作，不虚构分数。

### Opening Message

舞狮时间到！对上鼓面的目标招式、点头开练，10 轮比出胜负。

### Preview Media

[preview-china-lion-dance-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-lion-dance-game/preview-china-lion-dance-game-video.mp4)
![preview-china-lion-dance-game-index.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-index.png)
![preview-china-lion-dance-game-play.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-play.png)
![preview-china-lion-dance-game-play-s2.png](../../screenshots/china-lion-dance-game/preview-china-lion-dance-game-play-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 狮头舞台绘制界面（三页 canvas 绘制：鬃毛八式与部位落点、鼓面目标与梅花桩进度、桩阵旗记录）；机制绘制图 proposal-lion-stage.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按松开不二次执行
- Improvements: 每页 def 补 navigationBarTitleText（aix check 无诊断）；共用绘制原语收进 lib.js；标签改画布绘制、不用按钮；README 按叙事风格重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码裸码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首个版本；8 式舞狮招式、10 轮转头选招式点头开练、结算计分与最佳成绩跨会话保存

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
