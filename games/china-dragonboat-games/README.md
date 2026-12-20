# 龙舟游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-dragonboat-games
```

**AIX 直链下载**（最新 v1.1.0）：[china-dragonboat-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-dragonboat-games.aix)

![机制绘制图：龙舟长船身，龙头在前、鼓手居中，二十个游戏是两侧二十支桨位，选中桨入水溅起水花](../../screenshots/china-dragonboat-games/proposal-china-dragonboat-games-drawn.png)

> *整条龙舟就是游戏集，选中哪支桨，哪支桨就入水。* GA63 · 中国在地 × 游戏 × 指向性 × 注意力。v1.1.0 界面画成龙舟本身：龙头在船头、鼓手居中击鼓、二十个游戏是船身两侧的二十支桨位，选中的一支入水溅起水花，玩出最佳成绩的桨位上方亮一个光点。子页按游戏名画小图腾——粽子、算盘、鼓面、铜锣、香包、渔灯、诗卷——进度画进图里。

## 为什么做它 — 端午的等待时间是一家人一起等的

端午家庭聚会里总有大段等待：粽子在锅里煮、龙舟赛还没开始、长辈在厨房忙。手机一人一台，各刷各的；桌游要摆摊子，还得有人主持计分。

这个游戏集把二十个小游戏装进一副眼镜：一家人轮流戴，点头数数、转头选方向、答问答、走步骤、算算数，每局结算计分，最佳成绩跨会话保存。等待时间变成全家一起划的一条船。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：游戏再多也要低头盯屏，轮流玩还要传来传去解锁。
- **手表**：屏幕太小，方向游戏和问答都施展不开。
- **耳机**：能念题目，却没有画面，方向和进度无处安放。
- **眼镜**：画面在视线里，方向游戏靠转头选方向、点头确认，数数靠点头一下一下数。头部动作本身就是玩法，不用掏手机，这正是这台机器的全部论点。

## 功能

端午家庭等待时间，一家人用一副眼镜玩 20 个龙舟游戏，每个游戏结算计分、成绩跨会话保存。数数、方向、问答、步骤、算数五类玩法轮换，记录工具汇总已结算的局。

## 场景

端午家庭等待时间，全家用眼镜一本玩 20 个龙舟游戏。

## 方向构成

中国在地 × 游戏 × 指向性 × 注意力。中国在地承载端午民俗内容（粽子、艾草、菖蒲、香包、屈原、诗词）；游戏承载单机制加完整玩法闭环（开始、输赢、计分）；指向性承载转头选方向与点头确认；注意力承载最佳成绩与已结算记录的跨会话保存。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：方向游戏靠转头选方向、点头确认，不用掏手机。接线：每游戏页 onHeadGesture 点头触发 primaryTap，方向页（g02、g07、g12、g17）_startSensor 用 AbsoluteOrientationSensor 的 yaw 分左中右三区，传感器不可用报 E7001 且可用「下一个」标签手动换方向。app.json 无清单权限，相机与定位不用。换成手机 App 同样玩法要一只手加一次低头，独占性在姿态不在算法。

## 页面

21 页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 龙舟长船身横贯画面：龙头在前、鼓手居中、二十支桨位分列两侧，选中桨入水溅水花，游戏名与最佳成绩写在上方 |
| pages/g01 | 划桨数数：桨叶图腾居中，数到几支桨就亮起几支，最后一支溅起水花 |
| pages/g02 | 龙头方向：龙头图腾居中，左中右三面小旗标出转头方向，目标方向带光圈 |
| pages/g03 | 端午问答：粽子图腾在左，三个选项是浮在水面的浮标，选中浮标亮起 |
| pages/g04 | 包粽步骤：蒸锅上的粽子图腾在左，五步沿弧线排开，做完的步骤实填 |
| pages/g05 | 龙舟算数：算盘图腾在左，三个答案是浮在水面的浮标，选中浮标亮起 |
| pages/g06 | 鼓点数数：鼓面图腾居中，数到几下就亮起几支桨 |
| pages/g07 | 赛道方向：赛道浮标图腾居中，左中右三面小旗标出转头方向 |
| pages/g08 | 屈原问答：卷轴图腾在左，三个选项是浮在水面的浮标 |
| pages/g09 | 扎龙步骤：竹扎龙骨图腾在左，五步沿弧线排开 |
| pages/g10 | 艾草算数：带艾叶的算盘图腾在左，三个答案是浮在水面的浮标 |
| pages/g11 | 粽叶数数：粽叶束图腾居中，数到几片就亮起几支桨 |
| pages/g12 | 锣鼓方向：铜锣图腾居中，左中右三面小旗标出转头方向 |
| pages/g13 | 民俗问答：五彩绳图腾在左，三个选项是浮在水面的浮标 |
| pages/g14 | 挂香包步骤：香包图腾在左，五步沿弧线排开 |
| pages/g15 | 菖蒲算数：带菖蒲叶的算盘图腾在左，三个答案是浮在水面的浮标 |
| pages/g16 | 渔灯数数：渔灯图腾居中，数到几盏就亮起几支桨 |
| pages/g17 | 终点方向：终点拱门图腾居中，左中右三面小旗标出转头方向 |
| pages/g18 | 诗词问答：诗卷图腾在左，三个选项是浮在水面的浮标 |
| pages/g19 | 划桨步骤：划桨弧线图腾在左，五步沿弧线排开 |
| pages/g20 | 龙舟记录：小龙舟与记录旗图腾居中，数满六支桨结算，已结算记录条数写在图上 |

## 内容集

20 个工具：19 个游戏（数数 4、问答 4、方向 4、步骤 4、算数 3）＋1 个记录工具。数数目标 12/10/15/8，方向每局 6 轮，步骤每局 5 步，问答与算数每局一题三选一、答对 10 分。

## 跨会话持久化

存储键 `chinaDragonboatGamesV1`（已选游戏、每游戏最佳、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开／计数／下一个／返回／播报） |
| 上滑／下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（总览打开游戏，游戏页计数或确认） |
| 转头左／右 | AbsoluteOrientationSensor yaw | 方向页选左／右方向 |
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

分数只来自真实点头与点按，不虚构分数。方向游戏无传感器时可用「下一个」标签手动换方向，传感器失败如实显示 E7001，不假装读到了头部方向。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 无传感器时方向游戏可用按钮选方向，传感器失败显示 E7001。
- 预览宿主无头部朝向传感器：方向页如实报 E7001，转头选方向的状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完总览与二十个子页：

![preview-china-dragonboat-games-index.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-index.png)
![preview-china-dragonboat-games-g01.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g01.png)
![preview-china-dragonboat-games-g02.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g02.png)
![preview-china-dragonboat-games-g03.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g03.png)
![preview-china-dragonboat-games-g04.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g04.png)
![preview-china-dragonboat-games-g05.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g05.png)
![preview-china-dragonboat-games-g06.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g06.png)
![preview-china-dragonboat-games-g07.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g07.png)
![preview-china-dragonboat-games-g08.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g08.png)
![preview-china-dragonboat-games-g09.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g09.png)
![preview-china-dragonboat-games-g10.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g10.png)
![preview-china-dragonboat-games-g11.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g11.png)
![preview-china-dragonboat-games-g12.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g12.png)
![preview-china-dragonboat-games-g13.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g13.png)
![preview-china-dragonboat-games-g14.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g14.png)
![preview-china-dragonboat-games-g15.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g15.png)
![preview-china-dragonboat-games-g16.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g16.png)
![preview-china-dragonboat-games-g17.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g17.png)
![preview-china-dragonboat-games-g18.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g18.png)
![preview-china-dragonboat-games-g19.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g19.png)
![preview-china-dragonboat-games-g20.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g20.png)
![preview-china-dragonboat-games-g01-s2.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g01-s2.png)

## 提审资料

### Feature Description

端午家庭等待时间，一家人用一副眼镜玩 20 个龙舟游戏，整条龙舟就是游戏集：龙头在前、鼓手居中、二十个游戏是两侧二十支桨位，选中桨入水溅起水花。数数、方向、问答、步骤、算数五类玩法，点头计数、转头选方向，每个游戏结算计分、最佳成绩跨会话保存。滑动移焦点、点按或点头确认，传感器不可用时给裸错误码并可手动换方向。

### Opening Message

端午到啦，选个游戏、点头开玩，我帮你记分。

### Preview Media

[preview-china-dragonboat-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-dragonboat-games/preview-china-dragonboat-games-video.mp4)
![preview-china-dragonboat-games-index.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-index.png)
![preview-china-dragonboat-games-g01.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g01.png)
![preview-china-dragonboat-games-g20.png](../../screenshots/china-dragonboat-games/preview-china-dragonboat-games-g20.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版龙舟界面（21 页 canvas：长船身二十桨位总览、每游戏小图腾子页、记录旗结算）；机制绘制图 proposal-china-dragonboat-games-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；20 个龙舟游戏、结算计分、最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
