# 七巧板拼图

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-tangram-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-tangram-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-tangram-game.aix)

![机制绘制图：天鹅剪影由棱角分明的板面拼成，下方托盘里七块板一字排开，手中那块亮起并微微抬起](../../screenshots/china-tangram-game/proposal-china-tangram-game-drawn.png)

> *板就是界面，头动选位、点头落板。* GA54 · 中国在地 × 游戏 × 指向性。v1.1.0 界面画成七巧板本身：当前题形是棱角拼成的剪影（天鹅、帆船、房子、猫、狗、兔子、山、桥、人跑步、蝴蝶、鱼、宝塔），七块板躺在下方托盘里，选中那块亮起抬起；拼图页目标剪影是虚线，手中板悬在候选位置上方；记录页是拼成的图形列。

## 为什么做它 — 家庭聚会时手都在忙

家庭聚会玩七巧板，手里不是端着碗就是抱着孩子，桌上摊开实体板还要低头找。这一台把拼图搬到眼前：只用头部方向选拼板位置、点头落板，12 幅拼完结算，最佳纪录跨会话保存。家人围坐时一个人戴着眼镜转头点头，其他人看他拼，本身就是聚会节目。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：触屏拖板要一只手加低头，聚会桌上最缺的就是这两样。
- **手表**：屏幕太小，剪影和候选位置挤在一起看不清。
- **耳机**：能念题名，念不出剪影形状和落板位置。
- **眼镜**：剪影就在视线正前方，转头就是选位、点头就是落板，头部方向本身是控制器。换成手机 App 同样流程要手指点选，独占性在姿态不在题库。

## 功能

浏览 12 幅拼图，拼图页头动选位、点头落板，每幅在 4 个候选位置里选对落板处，12 幅后结算并保存最佳纪录，记录页看最近 6 局。进入、拼图、结算、记录闭环可反复玩。

## 场景

家庭聚会时家人只用头部方向选拼板位置、点头落板，玩七巧板拼图，12 图结算。

## 方向构成

中国在地 × 游戏 × 指向性。游戏承载 12 幅拼图与计分结算；指向性承载头动选位与点头落板。

## 眼镜独占能力

视线与头部方向协调：`pages/play/index.ink` 的 `_startSensor` 用 `AbsoluteOrientationSensor`（typeof 守卫，yaw 阈值 ±0.35，回正强制：回正后才能再换一步，绝不转圈）选位，`onHeadGesture('nod')` 等价主确认落板；头动选位与点头落板是完成每幅拼图的必经步，按键只是兜底。传感器不可用报 E7001，不假装能测头向。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 当前题形剪影大图，七块板在下方托盘、选中板亮起抬起，右侧最佳与记录局数、12 幅进度三角 |
| pages/play | 目标剪影虚线，四个候选位置是环绕剪影的光圈，手中板悬在所选位置上方，左侧 12 格进度三角；结算时剪影实填并报分数 |
| pages/record | 拼成的图形列，每局一幅小剪影加分数 |

## 内容集

拼图 12 幅：天鹅、帆船、房子、猫、狗、兔子、山、桥、人跑步、蝴蝶、鱼、宝塔；每幅 4 个候选落板位置，共 48 个候选位置；结算按 12 幅计分，最佳纪录跨会话保存。

## 跨会话持久化

存储键 `chinaTangramGameV1`（已选拼图、最佳纪录、结算记录、lastError）。

## 权限

无清单权限。头部传感器与 TTS 不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始拼图/落板确认/换位置等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头左/右 | AbsoluteOrientationSensor yaw | 拼图页选落板位置，回正后才能再换一步 |
| 点头 | onHeadGesture('nod') | 主确认（首页开始拼图，拼图页落板） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取／解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo／navigateBack 异常）
- `E7001` 朝向传感器不可用或报错

## 判定说明

12 幅题形与 48 个候选位置为本台内容集；头动选位加点头落板是机制本体，不是把清单换个名字。拼图页从第 1 幅起顺序拼完全部 12 幅，首页浏览的已选拼图只作预览与播报，不改变拼图顺序（原逻辑，v1.1.0 不改机制）。

## 诚实边界

- 本机只做屏上与语音呈现的流程，不承诺真机之外的能力。
- 失败时只显示裸错误码，不把英文报错原文直接上屏。
- 未登记、未测位、未到时的状态如实显示，不编造结果。
- 预览宿主无头部朝向传感器：拼图页如实报 E7001，选位靠换位置标签兜底；转头选位的真机手感待真机验证，不硬造。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-tangram-game-index.png](../../screenshots/china-tangram-game/preview-china-tangram-game-index.png)
![preview-china-tangram-game-play.png](../../screenshots/china-tangram-game/preview-china-tangram-game-play.png)
![preview-china-tangram-game-play-s2.png](../../screenshots/china-tangram-game/preview-china-tangram-game-play-s2.png)
![preview-china-tangram-game-record-s2.png](../../screenshots/china-tangram-game/preview-china-tangram-game-record-s2.png)

## 提审资料

### Feature Description

家庭聚会时的七巧板游戏：12 幅题形（天鹅、帆船、房子、猫、狗、兔子、山、桥、人跑步、蝴蝶、鱼、宝塔）画成棱角拼成的剪影，七块板躺在下方托盘。只用头部方向选落板位置、点头落板，每幅在 4 个候选位置里选对一处，拼完 12 幅结算并保存最佳纪录，记录页看拼成的图形列。传感器不可用如实报裸错误码，换位置标签兜底。

### Opening Message

不用动手点。转头选位置，点一下头就落板，12 幅拼完看你拼对几幅。

### Preview Media

[preview-china-tangram-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-tangram-game/preview-china-tangram-game-video.mp4)
![preview-china-tangram-game-index.png](../../screenshots/china-tangram-game/preview-china-tangram-game-index.png)
![preview-china-tangram-game-play.png](../../screenshots/china-tangram-game/preview-china-tangram-game-play.png)
![preview-china-tangram-game-record-s2.png](../../screenshots/china-tangram-game/preview-china-tangram-game-record-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版七巧板界面（三页 canvas：题形剪影与七块板托盘、虚线目标与候选光圈、拼成图形列）；机制绘制图 proposal-china-tangram-game-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；12 幅七巧板拼图、头动选位点头落板、12 幅结算与最佳纪录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
