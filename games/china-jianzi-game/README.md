# 踢毽子游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-jianzi-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-jianzi-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-jianzi-game.aix)

![机制绘制图：毽子大特写居中，铜钱底座方孔可见、四根羽毛束扇开，脚面在下方，八种踢法是羽毛周围的弧线轨迹位，选中轨迹亮起](../../screenshots/china-jianzi-game/proposal-china-jianzi-game-drawn.png)

> *毽子就是界面，踢法是它飞过的弧。* GA83 · 中国在地 × 游戏 × 指向性。v1.1.0 界面画成毽子大特写本身：铜钱底座（方孔、叠钱边）托着四根羽毛束，脚面在下方待命，八种踢法是羽毛周围八道弧线轨迹位，选中的轨迹亮起；对局页目标弧虚线闪烁、毽子停在选中弧端，十根羽痕记轮次；记录页一局一只毽子排开。

## 为什么做它 — 家庭聚会里，手都占着，头还闲着

踢毽子是围成一圈、你一脚我一脚的游戏。真毽子不在手边、屋里施展不开的时候，聚会缺的不是规则，是一只随时能踢的毽子。手机游戏要低头、要双手，围坐的人群里最先被放下的就是它。

这个智能体把毽子挂到眼前：看目标踢法，转头选踢法，点头就是一脚。10 轮固定序列出题，踢中踢空当场播报，结算写记录、最佳成绩跨会话保存。双手继续端杯子、剥瓜子，头动游戏就动。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：触屏选踢法要点按、低头，聚会里等于退出围坐。
- **手表**：抬腕点小图标，另一只手还得配合，踢毽子的节奏全没了。
- **耳机**：能念目标踢法，但八种踢法摆在哪、你选到哪一种，没有画面参照。
- **眼镜**：毽子和八道轨迹弧就在视线里，转头即选、点头即踢，方向信息出现在方向本身所在的地方。

指向性在这里是玩法本体：**头往哪转，毽子往哪飞。** 回正门保证转头一次只切一种踢法，绝不连续转圈失控。

## 功能

家庭聚会时家人只用头部方向选踢法、点头踢毽子，10 轮结算最佳成绩，成绩跨会话保存。选踢法、点头踢、结算、看记录，四步闭环可反复开局。

## 场景

家庭聚会围坐时，只用头部方向与点头玩 10 轮踢毽子，不用手持机、不用低头。

## 方向构成

中国在地 × 游戏 × 指向性。游戏承载 10 轮固定序列与计分闭环；指向性承载转头选踢法、点头踢毽子的头部玩法。

## 眼镜独占能力

视线与头部方向协调：眼睛与头的朝向即选择，点头即踢毽子，玩的过程中不用手持机、不用低头。接线：pages/play/index.ink 的 _startSensor（AbsoluteOrientationSensor 存在性守卫）＋_onYaw（回正 armed 门：|yaw|<0.15 回中待命，左右转头各切一种踢法）＋ onHeadGesture 点头触发 primaryTap 踢毽子；无传感器时用绘制标签换踢法兜底，计分逻辑不变。换成手机 App，转头选、点头踢的姿态就不存在了。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 毽子大特写：铜钱底座＋四羽束居中，脚面在下，八种踢法是周围八道轨迹弧，选中弧亮起 |
| pages/play | 同一毽子与八道弧，目标弧虚线、选中弧实线亮，毽子停在选中弧端；头向三区点、十根羽痕记轮次 |
| pages/record | 一局一只毽子排开（最新局最亮），脚面在下，每局成绩标在毽子下 |

## 内容集

8 种踢法：正踢／侧踢／后踢／盘踢／拐踢／抹踢／绷踢／跳踢。10 轮目标踢法由固定序列 [正踢，盘踢，侧踢，跳踢，拐踢，抹踢，后踢，绷踢，盘踢，侧踢] 出，序列写进代码可数。

## 跨会话持久化

存储键 `chinaJianziGameV1`（最佳成绩、结算记录数组、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始踢/踢毽子/下一个/看记录/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头 | AbsoluteOrientationSensor yaw | 对局页左转切上一种、右转切下一种踢法，回中后才能再切 |
| 点头 | onHeadGesture('nod') | 主确认（选法页开始，对局页踢毽子） |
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

与头部运动游戏家族同属转头选、点头确认的骨架，但内容集是毽子八种踢法与 10 轮固定序列，玩法判定为选对目标踢法再点头，与其他游戏无同名内容。

## 诚实边界

- 分段动作：转头一次只切一种踢法，必须回中才能再切，绝不连续转圈。
- 无传感器时用绘制标签换踢法可玩，计分逻辑不变；传感器失败报 E7001，不假装在读头向。
- 目标序列固定写进代码，不声称随机出题。
- 羽痕只记轮次进度（踢过的轮数），踢中/踢空以计数文字为准，不按顺序冒充每一轮的结果。
- 预览宿主无头部传感器：转头选法在预览中不可达，靠标签走完整局；真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-jianzi-game-index.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-index.png)
![preview-china-jianzi-game-play.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-play.png)
![preview-china-jianzi-game-play-s2.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-play-s2.png)
![preview-china-jianzi-game-record.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-record.png)

## 提审资料

### Feature Description

家庭聚会踢毽子游戏，毽子大特写就是界面：铜钱底座托四根羽毛，八种踢法（正踢/侧踢/后踢/盘踢/拐踢/抹踢/绷踢/跳踢）是周围八道轨迹弧。看目标踢法，转头选踢法，点头踢毽子，10 轮固定序列出题，踢中踢空当场播报，结算与最佳成绩跨会话保存。双手不用动，头动游戏就动。无头部传感器时可用绘制标签换踢法，传感器失败给裸错误码。

### Opening Message

毽子拿好了，看目标踢法、转头选踢法、点头踢，10 轮见分晓。

### Preview Media

[preview-china-jianzi-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-jianzi-game/preview-china-jianzi-game-video.mp4)
![preview-china-jianzi-game-index.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-index.png)
![preview-china-jianzi-game-play.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-play.png)
![preview-china-jianzi-game-record.png](../../screenshots/china-jianzi-game/preview-china-jianzi-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版毽子特写界面（三页 canvas：铜钱底座与四羽束、八道踢法轨迹弧、目标弧虚线与十羽痕计轮、毽子列记录）；机制绘制图 proposal-china-jianzi-game-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；8 种踢法、10 轮固定序列、转头选法与点头踢毽子、结算与最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
