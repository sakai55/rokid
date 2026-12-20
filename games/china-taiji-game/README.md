# 太极游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-taiji-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-taiji-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-taiji-game.aix)

![机制绘制图：太极图阴阳鱼作舞台，八式落在鱼眼与四象位，云手弧迹从选定招式划向目标招式](../../screenshots/china-taiji-game/proposal-taiji-stage.png)

> *阴阳鱼就是舞台。* GA96 · 中国在地 × 游戏 × 指向性。v1.1.0 界面画成太极图本身：起势与云手落在两只鱼眼，其余六式站在图外四象位，选定招式亮起，云手弧迹从选定处划向目标处；十轮进度是图下一排石子，命中填实。

## 为什么做它 — 太极时间，家人轮流戴一副眼镜

家庭太极时间最怕冷场：长辈带练，孩子在旁边坐不住，招式名字记不住、顺序跟不上。把十轮招式比拼戴到头上，转头选招式、点头开练，对上目标招式得分——孩子用头玩，长辈在旁边报招式名，一副眼镜轮流戴，太极时间变成全家人的游戏。

招式不是编的：二十四式太极拳的实名八式，起势、野马分鬃、白鹤亮翅、搂膝拗步、手挥琵琶、倒卷肱、云手、金鸡独立。玩十轮，名字就记住了。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：低头点屏幕选招式，太极的抬头挺胸全没了，还要一只手举着。
- **手表**：屏幕画不下太极图，选招式要点小字，孩子点不准。
- **耳机**：能念招式名，却看不见阴阳鱼和目标位置，游戏没有舞台。
- **眼镜**：转头就是选招式，点头就是开练，太极图悬在眼前正中，云手弧迹指着目标——头部方向与招式方位在同一个坐标系里。指向性在这里是身体本身：头转到哪一式，就选哪一式。

## 功能

10 轮太极招式比拼：转头选招式、点头开练，对上目标招式命中计分，结算最佳成绩跨会话保存。

## 场景

中国家庭太极练习时间，孩子与家人轮流戴眼镜玩招式比拼。

## 方向构成

中国在地 × 游戏 × 指向性（转头选招式）。游戏承载 10 轮比拼闭环（开始/命中失手/结算计分）；指向性承载转头选招式（左退一个/右进一个、回中再换）。

## 眼镜独占能力

头部方向协调：转头选招式、点头开练。接线：pages/play/index.ink 的 _startSensor 加 _onYaw（回正再武装、左退一个/右进一个、分段动作、绝不转圈）加 onHeadGesture 点头触发 primaryTap 开练；无传感器时标签切招式可玩。传感器失败报 E7001。换成手机 App 选招式要低头点按，独占性在头即摇杆。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 太极图舞台：八式在鱼眼与四象位，选定式亮起，图下报招式名 |
| pages/play | 同一舞台加云手弧迹指向目标式，十轮石子记进度，命中失手在图旁 |
| pages/record | 太极图与八式，打完局数在图上，鱼身光点记局 |

## 内容集

太极招式 8 式（二十四式太极拳实名：起势、野马分鬃、白鹤亮翅、搂膝拗步、手挥琵琶、倒卷肱、云手、金鸡独立）。10 轮固定目标序列 [3, 0, 6, 2, 7, 4, 1, 5, 3, 0] 写在代码里，与其他头部游戏序列均不同。

## 跨会话持久化

存储键 `chinaTaijiGameV1`（最佳成绩、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始练太极/开练/下一个等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（对局页开练） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。转头选招式是另一条通道，与滑动移焦点互不干扰。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 招式判定为演示判定、非物理识别：点头开练只比对选定招式与目标招式，不检测真实太极动作。
- 分段动作：一次转头只换一个招式，须回中再换，绝不转圈。
- 目标序列固定写在代码里，不声称随机抽取。
- 无传感器时标签切招式可玩，计分规则不变；预览无传感器时如实报 E7001。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选式 → 对局 → 换式开练一轮 → 记录：

![preview-china-taiji-game-index.png](../../screenshots/china-taiji-game/preview-china-taiji-game-index.png)
![preview-china-taiji-game-index-s2.png](../../screenshots/china-taiji-game/preview-china-taiji-game-index-s2.png)
![preview-china-taiji-game-play.png](../../screenshots/china-taiji-game/preview-china-taiji-game-play.png)
![preview-china-taiji-game-play-s2.png](../../screenshots/china-taiji-game/preview-china-taiji-game-play-s2.png)
![preview-china-taiji-game-record.png](../../screenshots/china-taiji-game/preview-china-taiji-game-record.png)

## 提审资料

### Feature Description

家庭太极时间戴上眼镜玩 10 轮招式比拼：太极图阴阳鱼作舞台，八式实名招式（起势、野马分鬃、白鹤亮翅、搂膝拗步、手挥琵琶、倒卷肱、云手、金鸡独立）落在鱼眼与四象位。转头选招式、点头开练，云手弧迹指向目标式，对上命中计分，十轮结算最佳成绩跨会话保存。滑动移焦点，点按或点头确认；无传感器时标签切招式可玩。

### Opening Message

太极时间到！转头对上目标招式、点头开练，10 轮比出胜负。

### Preview Media

[preview-china-taiji-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-taiji-game/preview-china-taiji-game-video.mp4)
![preview-china-taiji-game-index.png](../../screenshots/china-taiji-game/preview-china-taiji-game-index.png)
![preview-china-taiji-game-play.png](../../screenshots/china-taiji-game/preview-china-taiji-game-play.png)
![preview-china-taiji-game-record.png](../../screenshots/china-taiji-game/preview-china-taiji-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版太极图舞台界面（三页 canvas：鱼眼四象位选式、云手弧迹对局、鱼身光点记录）；机制绘制图 proposal-taiji-stage.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；八式招式、10 轮固定序列、转头选式点头开练、最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
