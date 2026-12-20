# 元宵灯会游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-lantern-games
```

**AIX 直链下载**（最新 v1.1.0）：[china-lantern-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-lantern-games.aix)

![机制绘制图：灯廊廊架横贯画面，二十个游戏是廊下两串形状各异的花灯，选中的莲花灯亮起，有最佳成绩的灯留一簇火苗](../../screenshots/china-lantern-games/proposal-china-lantern-games-drawn.png)

> *游戏清单不是表格，是一条灯廊。* GA59 · 中国在地 × 游戏 × 指向性 × 注意力。v1.1.0 界面画成元宵灯廊本身：廊架横贯，二十个游戏是廊下两串形状各异的花灯——莲花灯、龙灯、兔子灯、六角宫灯、月亮灯、糖画灯各长各的脸，选中的一盏亮起，有最佳成绩的灯留一簇火苗。每个游戏页也是自己的灯面加自己的进度：数数逐盏点灯，方向游戏左中右三盏灯，问答与算数三盏选项灯，步骤沿廊走五盏灯，记录页整条灯廊全亮。

## 为什么做它 — 等待时间里，手里正提着灯

元宵灯会的等待，从来不是空着手站在平地上的等待。孩子手里提着兔子灯，大人手里端着汤圆，人群在灯廊下慢慢挪——这时候掏手机找小游戏，要的正是你没有的那只手，还把一家人拆成各看各的屏幕。

这个游戏集把二十个灯会游戏挂回灯廊上。一副眼镜，一家人轮流玩：数花灯、猜灯谜、转头定龙灯方向、一步步包汤圆。点头就是确认，手里的灯不用放下，眼睛不用离开灯廊。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：提着灯、端着碗的时候掏不出来，掏出来也把灯会切成一块发光的矩形。
- **手表**：抬腕读小字，选答案还要另一只手点。
- **耳机**：能念题目，但念不出哪盏灯亮了、数到第几盏、龙头朝哪边。
- **眼镜**：灯廊就在视线正中。滑动沿廊选灯，点头点亮一盏、走一步、定一个方向；方向游戏靠转头选左中右，头朝哪边，脚下标记就站哪边。

指向性的哲学也在这里：**方向不是按出来的，是头转出来的。** 这不是眼球追踪，是头部朝向，写清楚不含糊。

## 功能

元宵灯会等待时间，一家人用一副眼镜玩 20 个灯会游戏，每个游戏结算计分、成绩跨会话保存。

## 场景

元宵灯会等待时间，一家人用眼镜玩灯会游戏，每个游戏结算计分。

## 方向构成

中国在地 × 游戏 × 指向性 × 注意力。指向性承载方向游戏的转头选向与点头确认；注意力承载数灯、猜谜时盯住灯廊本身。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：方向游戏靠转头选方向、点头确认，不用掏手机。接线写实：每游戏页 `onHeadGesture('nod')` 触发 primaryTap；方向页（g02/g07/g12/g17）`_startSensor` 用 AbsoluteOrientationSensor 的 yaw 分左中右三区，回中再武装，一次转头只换一区；传感器不可用或读数失败报 `E7001`，此时仍可用标签选方向。数数游戏的数是自己看着眼前的灯数出来的数，眼镜不替你数。

## 页面

二十一页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 灯廊廊架横贯，二十个游戏是廊下两串形状各异的花灯（莲花灯、龙灯、兔子灯、宫灯、走马灯面、月亮灯、糖画灯……），选中灯亮起，有最佳成绩的灯留一簇火苗 |
| pages/g01 | 莲花灯面加花瓣图腾，目标 12 盏小灯随计数逐盏亮起 |
| pages/g02 | 龙头灯面，左中右三盏灯，目标方向的灯亮起，脚下标记是你的朝向 |
| pages/g03 | 灯谜卷轴图腾，问题挂在上方，三个选项是三盏灯，选中的亮起 |
| pages/g04 | 汤圆碗图腾，五步是廊下五盏灯，走到哪步哪盏亮 |
| pages/g05 | 算盘图腾，算式在上，三个答案是三盏灯 |
| pages/g06 | 兔子灯长耳圆身，目标 10 盏小兔灯逐盏亮起 |
| pages/g07 | 舞龙波浪龙身加撑杆，左中右三盏灯定方向 |
| pages/g08 | 圆花灯图腾，问题与三盏选项灯 |
| pages/g09 | 剪纸与剪刀图腾，五步五盏灯沿廊推进 |
| pages/g10 | 赏灯眼睛图腾，算式与三盏答案灯 |
| pages/g11 | 六角宫灯面写宫字，目标 15 盏小宫灯逐盏亮起 |
| pages/g12 | 花车图腾，左中右三盏灯定方向 |
| pages/g13 | 满月图腾，问题与三盏选项灯 |
| pages/g14 | 灯骨架与画笔图腾，五步五盏灯沿廊推进 |
| pages/g15 | 年货袋图腾，算式与三盏答案灯 |
| pages/g16 | 糖画勺螺旋图腾，目标 8 盏小灯逐盏亮起 |
| pages/g17 | 灯字圆灯图腾，左中右三盏灯定方向 |
| pages/g18 | 舞狮狮头图腾，问题与三盏选项灯 |
| pages/g19 | 团圆桌图腾，五步五盏灯沿廊推进 |
| pages/g20 | 记录页整条灯廊，结算后二十盏灯全亮，已结算条数写在廊下 |

## 内容集

20 个工具：19 个游戏（数数 4、问答 4、方向 4、步骤 4、算数 3）＋1 个记录工具。数数目标 12/10/15/8，方向每局 6 轮，步骤每局 5 步，问答与算数每题三选项，记录页数到 6 盏结算。

## 跨会话持久化

存储键 `chinaLanternGamesV1`（已选游戏、每游戏最佳、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开/计数/下一个/返回/播报） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（开游戏、计数、结算） |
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

二十个游戏不是二十张换了题目的同脸：五种机制（数数、方向、问答、步骤、算数）各有自己的灯面与进度画法，记录页收束整条灯廊。单机制小游戏与本集是单品与灯廊的关系，不互相替代。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 无传感器时方向游戏可用标签选方向，传感器失败显示 `E7001`；预览宿主无朝向传感器，方向页的转头状态在预览中不可达，不硬造。
- 这是头部朝向，不是眼球追踪；判定是游戏判定，不读取真实舞龙动作。
- 数数游戏靠自己数眼前的灯，眼镜不做图像计数。
- 真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-lantern-games-index.png](../../screenshots/china-lantern-games/preview-china-lantern-games-index.png)
![preview-china-lantern-games-g01.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g01.png)
![preview-china-lantern-games-g02.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g02.png)
![preview-china-lantern-games-g03.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g03.png)
![preview-china-lantern-games-g04.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g04.png)
![preview-china-lantern-games-g05.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g05.png)
![preview-china-lantern-games-g06.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g06.png)
![preview-china-lantern-games-g07.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g07.png)
![preview-china-lantern-games-g08.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g08.png)
![preview-china-lantern-games-g09.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g09.png)
![preview-china-lantern-games-g10.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g10.png)
![preview-china-lantern-games-g11.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g11.png)
![preview-china-lantern-games-g12.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g12.png)
![preview-china-lantern-games-g13.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g13.png)
![preview-china-lantern-games-g14.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g14.png)
![preview-china-lantern-games-g15.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g15.png)
![preview-china-lantern-games-g16.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g16.png)
![preview-china-lantern-games-g17.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g17.png)
![preview-china-lantern-games-g18.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g18.png)
![preview-china-lantern-games-g19.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g19.png)
![preview-china-lantern-games-g20.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g20.png)
![preview-china-lantern-games-g01-s2.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g01-s2.png)

## 提审资料

### Feature Description

元宵灯会等待时间，一家人用一副眼镜玩 20 个灯会游戏。界面是一条灯廊：二十个游戏是廊下形状各异的花灯，滑动选灯、点头开玩。数数逐盏点灯，方向游戏转头选左中右，问答与算数三盏选项灯，步骤沿廊走五盏灯。每个游戏结算计分，最佳成绩与已结算记录跨会话保存。

### Opening Message

元宵灯会开场了，选个游戏、点头开玩，我帮你记分。

### Preview Media

[preview-china-lantern-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-lantern-games/preview-china-lantern-games-video.mp4)
![preview-china-lantern-games-index.png](../../screenshots/china-lantern-games/preview-china-lantern-games-index.png)
![preview-china-lantern-games-g01.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g01.png)
![preview-china-lantern-games-g02.png](../../screenshots/china-lantern-games/preview-china-lantern-games-g02.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版灯廊界面（二十一页 canvas：廊下二十盏异形花灯选游戏、每游戏灯面与进度、记录页灯廊全亮）；机制绘制图 proposal-china-lantern-games-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；20 个灯会游戏（数数/方向/问答/步骤/算数/记录），结算计分、最佳与记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
