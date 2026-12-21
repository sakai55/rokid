# 广场舞步

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-square-dance
```

**AIX 直链下载**（最新 v1.1.0）：[china-square-dance.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-square-dance.aix)

![机制绘制图：广场舞地砖俯视，左上角音箱扇形声波扫过砖面，八种舞步是带箭头的足迹散布在地砖上](../../screenshots/china-square-dance/proposal-china-square-dance-drawn.png)

> *地砖就是舞池，足迹就是舞步。* GA57 · 中国在地 × 游戏 × 指向性。v1.1.0 界面画成广场舞地砖的俯视本身：音箱在角落把声波扇形扫过砖面，八种舞步是八枚带方向箭头的足迹散布在砖上；游玩页目标足迹落在踩拍环中央、十轮进度绕环一周，记录页是舞队足迹在地砖上留下的轨迹。

## 为什么做它 — 跳舞的时候手里不该有手机

广场舞的乐趣在跟着音乐动起来，不在低头看屏幕。家人站在广场上，手机要么在口袋里震，要么举在手里碍事；想跟一个步子游戏玩十轮，还得先腾出一只手。

这个智能体把选择交给头本身：左转切上一步、右转切下一步、回中待命，点头即踩拍。眼睛看着广场和舞队，步子在眼前换，拍子用点头踩。十轮打完结算最佳成绩，跨会话留着。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：选步要一只手加一次低头，跳着跳着就脱离了舞队。
- **手表**：抬腕能看目标步，切换还是要另一只手点。
- **耳机**：能念「目标是摆手步」，但念出来的步名没有位置感，选到哪一步还得靠记。
- **眼镜**：目标足迹画在视线轴上，头向左中右三区即选择，点头即踩拍，全程不用手持机、不用低头。方向信息出现在方向本身所在的地方。

独占性同样直白：没有传感器时如实走标签换步兜底，绝不假装读到了头向；踩没踩中只认选步与目标是否一致，不掺运气分。

## 功能

小区广场舞时间，家人只用头部方向选舞步、点头踩拍，玩 10 轮广场舞步游戏并结算最佳成绩。开始、选步、踩拍、计分、结算，单机制加完整玩法闭环，可反复玩。

## 场景

中国小区广场舞时间，家人只用头部方向选舞步、点头踩拍，玩广场舞步游戏，10 轮结算。

## 方向构成

中国在地 × 游戏（10 轮舞步玩法闭环）× 指向性（头部方向选步）。游戏承担开始／踩拍／计分／结算闭环，指向性承担头向选步机制。

## 眼镜独占能力

视线与头部方向协调：眼睛与头的朝向即选择，点头即踩拍，玩的过程中不用手持机、不用低头。接线：pages/play/index.ink 的 _startSensor（AbsoluteOrientationSensor 存在性守卫）＋ _onYaw（回正 armed 门：|yaw|<0.15 回中待命，左右转头各切一步）＋ onHeadGesture 点头触发 primaryTap 踩拍；无传感器时标签换步兜底，传感器读数失败报 E7001。换成手机 App 同样玩法要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 地砖俯视与音箱扇形声波，八种舞步是八枚足迹箭头散布砖面，最佳成绩写在砖面上 |
| pages/play | 目标足迹在踩拍环中央、十轮弧绕环，选中的足迹在旁亮起，头向左中右三区弧在上方，命中与踩空是砖面上的点 |
| pages/record | 舞队足迹轨迹蜿蜒穿过地砖，最近 6 局成绩写在轨迹下 |

## 内容集

8 种舞步：十字步、三步踩、转圈步、摆手步、踢腿步、小跑步、扭腰步、拍手步。10 轮目标舞步由固定序列 [十字步，摆手步，三步踩，拍手步，转圈步，扭腰步，踢腿步，小跑步，三步踩，摆手步] 出，序列写进代码可数。

## 跨会话持久化

存储键 `chinaSquareDanceV1`。存最佳成绩、结算记录数组、lastError。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始游戏/踩拍/换舞步等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头 | AbsoluteOrientationSensor | 左转切上一步、右转切下一步，回中后才能再切 |
| 点头 | onHeadGesture('nod') | 踩拍（首页为开始游戏） |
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

每轮给一个目标舞步，玩家选的舞步与目标一致时点头踩拍记命中，不一致记踩空并进入下一轮；转头一次只切一步，须回中待命后才能再切，避免连转乱跳。10 轮打完才写一条结算记录并更新最佳成绩，中途退出不写记录。分段动作，绝不转圈。

## 诚实边界

- 目标序列固定写进代码，玩熟后可背序列；这是步子练习不是抽奖。
- 无传感器时标签换步兜底，头向三区只画当前状态，不假装读到了头向。
- 预览宿主无方向传感器与点头：转头选步与点头踩拍在预览中不可达，标签路径（换舞步、踩拍）照常走通。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-square-dance-index.png](../../screenshots/china-square-dance/preview-china-square-dance-index.png)
![preview-china-square-dance-play.png](../../screenshots/china-square-dance/preview-china-square-dance-play.png)
![preview-china-square-dance-play-s2.png](../../screenshots/china-square-dance/preview-china-square-dance-play-s2.png)
![preview-china-square-dance-record.png](../../screenshots/china-square-dance/preview-china-square-dance-record.png)

## 提审资料

### Feature Description

小区广场舞时间，家人只用头部方向选舞步、点头踩拍，玩 10 轮广场舞步游戏并结算最佳成绩。界面是广场舞地砖俯视：音箱扇形声波扫过砖面，八种舞步是八枚足迹箭头，目标足迹落在踩拍环中央。左转切上一步、右转切下一步、回中待命，选对目标再点头踩拍命中计分，十轮打完跨会话记录最佳。无传感器时标签换步兜底，不假装读到了头向。

### Opening Message

广场舞时间到了，转头选步、点头踩拍，来打一局十轮舞步。

### Preview Media

[preview-china-square-dance-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-square-dance/preview-china-square-dance-video.mp4)
![preview-china-square-dance-index.png](../../screenshots/china-square-dance/preview-china-square-dance-index.png)
![preview-china-square-dance-play.png](../../screenshots/china-square-dance/preview-china-square-dance-play.png)
![preview-china-square-dance-record.png](../../screenshots/china-square-dance/preview-china-square-dance-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版地砖俯视界面（三页 canvas：足迹选步、踩拍环与轮次弧、舞队足迹轨迹）；机制绘制图 proposal-china-square-dance-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；8 种舞步、10 轮固定序列、头向选步点头踩拍、最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
