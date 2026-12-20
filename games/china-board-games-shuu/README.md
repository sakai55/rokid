# 中国棋牌游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-board-games-shuu
```

**AIX 直链下载**（最新 v1.1.0）：[china-board-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-board-games-shuu.aix)

![机制绘制图：纵横线棋盘俯视，二十个游戏是棋盘格上的棋子与牌，象棋子、军棋旗、麻将牌、骰子各占一格，选中的一子抬起发光](../../screenshots/china-board-games-shuu/proposal-china-board-games-shuu-drawn.png)

> *棋盘就是界面，选中的子自己抬起来。* GA89 · 中国在地 × 游戏 × 指向性 × 注意力。v1.1.0 界面画成一副俯视的棋盘：二十个游戏是落在交叉点上的棋子与牌——象棋子、军棋旗、扑克牌、麻将牌、九连环、骰子各有各的形，选中的一子抬起发光；子页把那一子放大，旁边是它自己的进度（数出的子、方向门、答案牌、步骤石）；g20 是整盘落子完成度。

## 为什么做它 — 等待时间里，全家只有一副眼镜是空着的

家庭等待时间——等菜、等车、等叫号——手机各刷各的，棋盘没人带。这一集把二十个棋牌小游戏装进一副眼镜：数子、方向、问答、步骤、算数五类轮着来，每局结算计分，成绩跨会话保存，下次等待接着比。

玩法全靠点头与镜腿：点头数一子、转头选方向、滑动移焦点选答案。眼镜在谁头上，谁就是这一局的棋手，旁边的人看他点头数子，本身就是围观。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：小游戏当然能玩，但等待时掏手机就变成各刷各的，围观和轮换都没了。
- **手表**：屏幕装不下二十个游戏的棋盘，点头计数也没有。
- **耳机**：能念题，却画不出棋盘上哪一子被选中、数到第几子。
- **眼镜**：棋盘画在视线里，点头就是落子，转头就是选方向——方向游戏靠头部方向本身作答，这是手机给不了的输入。

指向性在这里是玩法本体：军棋、斗兽棋、飞行棋、抽牌四局的方向题，答案就是你头朝哪边。

## 功能

中国家庭等待时间，全家用一副眼镜玩 20 个棋牌游戏，每个游戏结算计分、成绩跨会话保存。总览选游戏，进子页游玩，结算写记录并更新最佳，g20 看整盘落子完成度。

## 场景

中国家庭等待时间，全家用眼镜玩棋牌游戏，每个游戏结算计分。

## 方向构成

中国在地 × 游戏 × 指向性 × 注意力。游戏承载二十局的玩法与计分；指向性承载方向局的转头选向与点头落子；注意力承载数子与步骤的逐项推进。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：方向游戏靠转头选方向、点头确认，不用掏手机。接线：每游戏页 onHeadGesture 点头触发 primaryTap，方向页 g02/g07/g12/g17 的 _startSensor（AbsoluteOrientationSensor，存在性守卫）＋_onYaw（±0.35 选左/右、回正再武装）；命中判定用 ["左", "中", "右"].indexOf 比较。传感器不可用时方向局可用「下一个」标签选方向，读数失败报 E7001。无清单权限，语音播报为宿主托管。

## 页面

二十一页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 棋盘俯视：二十子落在交叉点，选中子抬起发光，有最佳成绩的子带亮点 |
| pages/g01 | 象棋子放大，右侧数出的子逐个填满目标 |
| pages/g02 | 军棋旗放大，右侧左/中/右三道方向门，目标门亮起、光束指向它 |
| pages/g03 | 扑克牌放大，题面下三张答案牌，选中牌抬起 |
| pages/g04 | 华容道木块放大，右侧五块步骤石逐块点亮 |
| pages/g05 | 接龙牌放大，算式下三张答案牌 |
| pages/g06 | 围棋子放大，数子进度石 |
| pages/g07 | 斗兽棋旗放大，方向门与轮次点 |
| pages/g08 | 麻将牌放大，问答答案牌 |
| pages/g09 | 九连环放大，步骤石 |
| pages/g10 | 数独牌放大，算数答案牌 |
| pages/g11 | 五子棋子放大，数子进度石 |
| pages/g12 | 飞行棋飞机放大，方向门 |
| pages/g13 | 骰子放大，问答答案牌 |
| pages/g14 | 鲁班锁木条放大，步骤石 |
| pages/g15 | 猜拳子放大，算数答案牌 |
| pages/g16 | 跳棋子放大，数子进度石 |
| pages/g17 | 抽牌扇放大，方向门 |
| pages/g18 | 翻牌放大，问答答案牌 |
| pages/g19 | 孔明锁放大，步骤石 |
| pages/g20 | 记录子放大，右侧整盘二十格落子完成度与本局计数石 |

## 内容集

20 个工具：19 个游戏（数数 4、问答 4、方向 4、步骤 4、算数 3）＋1 个记录工具。数数目标 10/12/8/15，方向每局 6 轮，步骤每局 5 步，算数 7+5、9+4、8+6。

## 跨会话持久化

存储键 `chinaBoardGamesShuuV1`（已选游戏、每游戏最佳、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开/计数/下一个/返回/播报） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（总览打开游戏，子页计数/定答/下一步） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。方向局另有转头选向（见眼镜独占能力）。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

20 个游戏名已与全部既有 hub 标题逐个复核，零重名；五类玩法（数数/问答/方向/步骤/算数）轮换组集，与单游戏台不重叠。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 无传感器时方向游戏可用「下一个」标签选方向，传感器失败显示 E7001。
- 预览宿主无头部传感器：方向局的转头选向在预览中不可达，靠标签选方向走通流程；真机验证待完成。
- g20「棋牌游戏记录」沿用 v1.0.0 机制：本局计数到 6 结算，整盘完成度按各游戏最佳成绩点亮。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），总览与 g01..g20 全页：

![preview-china-board-games-shuu-index.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-index.png)
![preview-china-board-games-shuu-g01.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g01.png)
![preview-china-board-games-shuu-g01-s2.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g01-s2.png)
![preview-china-board-games-shuu-g02.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g02.png)
![preview-china-board-games-shuu-g03.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g03.png)
![preview-china-board-games-shuu-g04.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g04.png)
![preview-china-board-games-shuu-g05.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g05.png)
![preview-china-board-games-shuu-g06.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g06.png)
![preview-china-board-games-shuu-g07.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g07.png)
![preview-china-board-games-shuu-g08.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g08.png)
![preview-china-board-games-shuu-g09.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g09.png)
![preview-china-board-games-shuu-g10.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g10.png)
![preview-china-board-games-shuu-g11.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g11.png)
![preview-china-board-games-shuu-g12.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g12.png)
![preview-china-board-games-shuu-g13.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g13.png)
![preview-china-board-games-shuu-g14.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g14.png)
![preview-china-board-games-shuu-g15.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g15.png)
![preview-china-board-games-shuu-g16.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g16.png)
![preview-china-board-games-shuu-g17.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g17.png)
![preview-china-board-games-shuu-g18.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g18.png)
![preview-china-board-games-shuu-g19.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g19.png)
![preview-china-board-games-shuu-g20.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g20.png)

## 提审资料

### Feature Description

中国棋牌游戏集：家庭等待时间，全家用一副眼镜玩 20 个棋牌游戏。二十个游戏画成俯视棋盘上的棋子与牌，选中子抬起发光；数子、方向、问答、步骤、算数五类轮换，点头落子、转头选方向，每局结算计分、最佳成绩跨会话保存，g20 看整盘落子完成度。

### Opening Message

棋牌时间到！选个游戏、点头开玩，我帮你记分。

### Preview Media

[preview-china-board-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-board-games-shuu/preview-china-board-games-shuu-video.mp4)
![preview-china-board-games-shuu-index.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-index.png)
![preview-china-board-games-shuu-g01.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g01.png)
![preview-china-board-games-shuu-g02.png](../../screenshots/china-board-games-shuu/preview-china-board-games-shuu-g02.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版棋盘界面（二十一页 canvas：棋盘选子、子页放大件加进度、g20 落子完成度）；机制绘制图 proposal-china-board-games-shuu-drawn.png；15 秒预览视频重录；keyup 配对账本，滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；20 个棋牌游戏、五类玩法、结算计分与最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
