# 跳绳游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-ropejump-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-ropejump-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-ropejump-game.aix)

![机制绘制图：长绳在画面中甩成大椭圆弧，绳柄在两端，八种花样的脚位小景骑在弧上，选中的交叉跳亮起，地面一排节拍脚印](../../screenshots/china-ropejump-game/proposal-china-ropejump-game-drawn.png)

> *绳弧就是界面，花样骑在弧上。* GA87 · 中国在地 × 游戏 × 指向性（转头选花样）。v1.1.0 界面画成跳绳本身：长绳甩成大椭圆弧、绳柄在两端、地面一排节拍脚印，八种花样是弧上不同脚位的小景，选中的一位绳弧亮起；开跳页绳弧随轮次转过头顶、身前、脚下、身后四个相位；记录页绳子盘成圈，每打完一局多系一个绳结。

## 为什么做它 — 跳绳时间，手里正握着绳

家庭跳绳时间，孩子与家人轮流跳、轮流数。比拼花样时要有人报目标、有人记命中，掏手机记分，绳子就得先放下，节奏也断了。

这个智能体把报目标与记分搬到眼前：10 轮固定目标花样逐轮亮在弧上，转头把自己的花样对上，点头开跳，命中与失手当场结算，最佳成绩跨会话保存。手继续握绳，眼睛继续看绳。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：记分要一只手、一次解锁，跳绳时这两样都不存在。
- **手表**：抬腕看花样名可以，但转头选花样、点头开跳的身体节奏它接不住。
- **耳机**：能念「交叉跳」，但脚位长什么样、绳弧转到哪个相位，念不出来。
- **眼镜**：花样的脚位小景就画在绳弧上，转头选花样、点头开跳，输入的动作与跳绳的动作同属一个身体。方向信息出现在方向本身所在的地方。

## 功能

中国家庭跳绳时间，孩子与家人用眼镜玩 10 轮跳绳花样比拼，转头选花样、点头开跳，结算计分、最佳成绩跨会话保存。选花样、对目标、开跳、结算、看记录，一局闭环可反复玩。

## 场景

中国家庭跳绳时间，孩子与家人用眼镜玩 10 轮跳绳花样比拼，转头选花样、点头开跳。

## 方向构成

中国在地 × 游戏 × 指向性（转头选花样）。指向性承载转头分段选花样与点头主确认。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：转头选跳绳花样、点头开跳，不用掏手机。接线：pages/play/index.ink 的 _startSensor＋_onYaw（回正再武装、左退一个／右进一个、分段动作、绝不转圈）＋ onHeadGesture 点头触发 primaryTap 参赛；无传感器时用绘制标签切花样可玩，传感器读数失败报 E7001。标签画在 canvas 上、不是按钮：滑动只移焦点，执行只认点按与点头。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 长绳大椭圆弧与两端绳柄，八种花样的脚位小景骑在弧上，选中位亮起，地面节拍脚印 |
| pages/play | 绳弧随轮次转过四个相位，跳绳者脚位随所选花样变化，目标与你的花样分列两角，十轮进度点排在地面 |
| pages/record | 绳子盘成同心圈，每打完一局多一个绳结并标命中数，最高成绩写在结列上方 |

## 内容集

跳绳花样 8 种：单摇跳、双摇跳、交叉跳、单脚跳、跑步跳、开合跳、后摇跳、并脚跳。10 轮固定目标序列 [2,0,5,1,7,3,6,4,2,0] 写在代码里。

## 跨会话持久化

存储键 `chinaRopeJumpGameV1`（最佳成绩、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始跳绳/开跳/下一个等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 等同主确认（开跳） |
| 双击 | Backspace | 返回上一页 |

转头选花样是头部方向输入，与触控板滑动分工：滑动只移标签焦点，转头才换花样。模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

8 种花样与 10 轮固定序列是本台的内容集：分数只来自真实点头与点按，不虚构分数；目标序列固定写在代码里，不声称随机抽取。分段动作保证一次转头只换一个花样、须回中再换、绝不转圈，与花样比拼的节奏判定一致。

## 诚实边界

- 无传感器时用绘制标签切花样可玩，计分规则不变。
- 预览宿主无头部传感器：转头选花样在预览中不可达，标签切花样与点头替代的点按可达，不硬造传感器状态。真机验证待完成。
- 绳弧相位是轮次的绘制示意，不是真实绳速测量；命中判定只看所选花样是否对上目标。

## 预览截图

![preview-china-ropejump-game-index.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-index.png)
![preview-china-ropejump-game-play.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-play.png)
![preview-china-ropejump-game-play-s2.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-play-s2.png)
![preview-china-ropejump-game-record.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-record.png)

## 提审资料

### Feature Description

中国家庭跳绳时间，孩子与家人用眼镜玩 10 轮跳绳花样比拼。长绳甩成大椭圆弧，八种花样（单摇跳、双摇跳、交叉跳、单脚跳、跑步跳、开合跳、后摇跳、并脚跳）的脚位小景骑在弧上。转头选花样、点头开跳，对上目标花样算命中，10 轮结算计分，最佳成绩与对局记录跨会话保存。手握绳子不用掏手机。

### Opening Message

跳绳时间到！对上目标花样、点头开跳，10 轮比出胜负。

### Preview Media

[preview-china-ropejump-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-ropejump-game/preview-china-ropejump-game-video.mp4)
![preview-china-ropejump-game-index.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-index.png)
![preview-china-ropejump-game-play.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-play.png)
![preview-china-ropejump-game-record.png](../../screenshots/china-ropejump-game/preview-china-ropejump-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版绳弧界面（三页 canvas：花样脚位骑弧选样、绳弧四相位开跳、绳结记录）；机制绘制图单张；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；8 种跳绳花样、10 轮固定目标序列、转头选花样点头开跳、最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
