# 放风筝游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-kite-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-kite-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-kite-game.aix)

![机制绘制图：菱形风筝在天上、线轴在下放线，三朵云是左中右方向位，目标云被光环圈住，风筝尾巴上系着命中飘带](../../screenshots/china-kite-game/proposal-china-kite-game-drawn.png)

> *云是方向位，飘带是分数。* GA77 · 中国在地 × 游戏 × 指向性。v1.1.0 界面画成放风筝本身：选中的风筝大只飞在天上、其余五只小只散在周围，线从风筝垂到下方的线轴；游戏页左中右三朵云是方向位，目标云被光环与光芒圈住，风筝偏向你头指的那朵云，每命中一次尾巴上多系一个飘带结；记录页尾巴上的飘带数就是最佳成绩。

## 为什么做它 — 放风筝时双手都在拉线

放风筝的人双手拉着线，眼睛追着天上那只风筝，脖子跟着它转。这时候任何要掏手机、点屏幕的游戏都玩不了——但转头这个动作本身，恰好就是现成的输入。

这个游戏只用头部方向：转头选风向，点头放线。目标风向在左中右三朵云之间跳，你把头转过去、点一下头，风筝偏向那朵云，命中就系一个飘带。十轮结算，成绩跨会话保存。双手继续拉线，眼睛继续看天。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：方向键游戏要低头看屏幕、手指点按，和看天拉线完全冲突。
- **手表**：抬腕看方向箭头，等于把视线从风筝上摘下来。
- **耳机**：能念「目标在左」，但你的头转没转到左，它不知道，也没法判定。
- **眼镜**：头部朝向就是输入，云画在视线里，转头对准、点头确认，判定发生在姿态本身。

独占性同样直白：分数只来自真实的转头与点头，不虚构分数；无传感器时靠绘制标签换方向，照样可玩。

## 功能

中国家庭放风筝时只用头部方向选风向、点头放线，10 轮结算计分、成绩跨会话保存。选风筝、转头对云、点头放线、结算记分，一局闭环可反复玩。

## 场景

中国家庭放风筝时只用头部方向选风向、点头放线，10 轮结算。

## 方向构成

中国在地 × 游戏 × 指向性（转头选风向）。游戏承载十轮结算与最佳成绩，指向性承载转头选风向、点头放线的输入方式。

## 眼镜独占能力

视线与头部方向协调：放风筝时双手拉线，转头选风向、点头放线，不用掏手机。接线：pages/play/index.ink 的 _startSensor（AbsoluteOrientationSensor 存在性守卫，30Hz）＋ _onYaw（左转/回正/右转三区，须回正再转，分段动作，绝不转圈）＋ onHeadGesture 点头触发 primaryTap 放线；无传感器时靠绘制标签换方向可玩，传感器报错显示 E7001。换成手机 App 同样玩法要低头加手指，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 选中的风筝大只飞在天上（蝴蝶/老鹰/龙/金鱼/燕子/蜈蚣各有画法），其余五只小只散在云间，线垂到下方线轴 |
| pages/play | 左中右三朵云是方向位，目标云被光环圈住，风筝偏向当前朝向的云，命中飘带逐个系上尾巴，线轴上的弧是轮次进度 |
| pages/record | 风筝拖着长尾横过天空，尾巴上飘带数等于最佳成绩；最近几局是下方串起的小菱形风筝 |

## 内容集

风筝 6 只：蝴蝶风筝、老鹰风筝、龙风筝、金鱼风筝、燕子风筝、蜈蚣风筝；每局 10 轮，目标风向左／右／中／左／中／右／右／左／中／右。

## 跨会话持久化

存储键 `chinaKiteGameV1`（已选风筝、最佳命中、放线记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始放风筝/放线/换方向/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页开始放风筝，游戏页放线，记录页刷新） |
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

命中判定只有一个标准：点头或点按放线的那一刻，当前朝向区（左/中/右）与本轮目标风向一致即命中。目标风向是每局固定的十轮序列，不声称测真实风速；打完 10 轮才结算并写一条记录、更新最佳。

## 诚实边界

- 风向目标每局固定 10 轮，不声称测真实风速。
- 分数只来自真实点头与点按，不虚构分数；未打完 10 轮不写记录。
- 预览宿主无头向传感器：转头选风向在预览中不可达，靠绘制标签换方向走完流程；传感器缺失时不报错，传感器报错才显示 E7001。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选风筝 → 放线 → 记录：

![preview-china-kite-game-index.png](../../screenshots/china-kite-game/preview-china-kite-game-index.png)
![preview-china-kite-game-play.png](../../screenshots/china-kite-game/preview-china-kite-game-play.png)
![preview-china-kite-game-play-s2.png](../../screenshots/china-kite-game/preview-china-kite-game-play-s2.png)
![preview-china-kite-game-record.png](../../screenshots/china-kite-game/preview-china-kite-game-record.png)

## 提审资料

### Feature Description

中国家庭放风筝时只用头部方向选风向、点头放线，10 轮结算计分、成绩跨会话保存。六只风筝（蝴蝶、老鹰、龙、金鱼、燕子、蜈蚣）各有画法，选中的大只飞在天上、线垂到线轴；游戏页左中右三朵云是方向位，目标云被光环圈住，转头对准、点头放线，每命中一次风筝尾巴多系一个飘带。无传感器时靠绘制标签换方向可玩。

### Opening Message

风筝拿好了，转头选风向、点头放线，我帮你记分。

### Preview Media

[preview-china-kite-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-kite-game/preview-china-kite-game-video.mp4)
![preview-china-kite-game-index.png](../../screenshots/china-kite-game/preview-china-kite-game-index.png)
![preview-china-kite-game-play.png](../../screenshots/china-kite-game/preview-china-kite-game-play.png)
![preview-china-kite-game-record.png](../../screenshots/china-kite-game/preview-china-kite-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版风筝与线轴界面（三页 canvas：六只风筝各有画法、三朵云方向位与命中飘带、最佳成绩飘带尾）；机制绘制图 proposal-china-kite-game-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六只风筝、转头选风向、点头放线、10 轮结算、最佳与记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
