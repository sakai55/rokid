# 唐诗游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-tang-poetry-games-shuu
```

**AIX 直接下载（最新版）：** [china-tang-poetry-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-tang-poetry-games-shuu.aix)

![竖排诗卷作棋盘：二十个游戏是卷上的字格与印章，数数是字珠、方向是三向扇面、步骤是诗句石阶](../../screenshots/china-tang-poetry-games-shuu/proposal-china-tang-poetry-games-shuu-drawn.png)

> 唐诗不是列表。二十首诗摊开是一幅竖排的诗卷，游戏是卷上的印章；数一首诗的字，字珠一颗颗亮，背一首诗的句，石阶一级级登。

## 为什么做它

中国家庭的唐诗时间常常卡在等待里：排队、等菜、坐车。诗在孩子嘴边，手机在家长手里，一开屏幕就是别的世界。这副眼镜把二十首唐诗做成一幅卷：全家围着一副眼镜，滑动选印、点头开卷，数数、方向、问答、步骤、算数五种玩法轮着来，每局结算、最佳成绩留到下一次。等待的时间因此有了棋盘，不必再借手机的屏幕。

## 为什么是眼镜——与手机、手表、耳机的区别

- **手机**：一打开就是通知和视频，唐诗只是其中一个应用；孩子的手也闲不住，点按变成乱按。
- **手表**：屏幕太小，诗句竖排不下，二十个游戏更无从摊开。
- **耳机**：只能听，数到第几颗字珠、转到哪个方位，没有画面就无从对证。
- **眼镜**：诗卷就在眼前，点头是确认、转头是方向，方向游戏里身体本身就是棋子；全家看的是同一幅卷，胜负当场结算。

诚实地说：这里没有眼球追踪，方向判定读的是头部朝向（AbsoluteOrientationSensor 的 yaw），点头是 onHeadGesture('nod')。传感器不可用时报 E7001，滑动换区照样能玩，计分规则不变。

## 指向与排他的哲学

这幅卷的指向是身体：方向游戏里左、中、右不是按钮，是你转头的方向；数数时点头一颗字珠，节奏在脖子上。排他性在于它只为「全家共用一副眼镜、在等待里背诗」这个时刻存在——一个人刷题的软件很多，一家人围着一幅卷轮流点头的，只有这一件。

## 功能

二十个唐诗游戏在一幅竖排诗卷上：卷心是选中的诗与意象，右侧四列字格印是二十个游戏，结算过的印角有记号。数数四局（目标字数 20/18/28/20）字珠逐颗点亮；方向四局（g02/g07/g12/g17，各 6 轮）三向扇面标靶；问答四局与算数三局是三枚选项印；步骤四局诗句石阶逐级登；出塞记录一页是卷尾的印章账。每局结算写记录、最佳成绩跨会话保存。

## 页面

| 页面 | 角色 |
|---|---|
| pages/index | 诗卷棋盘：二十枚字格印选游戏，卷心放大选中诗 |
| pages/g01–g20 | 二十个游戏页，画法随机制变：字珠／三向扇面／选项印／诗句石阶／印章账 |

二十一页均为 480×352 画布手绘，单色绿绿色阶；每首诗另有自己的意象小图（月、鸟、楼、锄、鹅、雪舟、瀑布……），二十页不重脸。

## 内容集

唐诗 20 首（静夜思、春晓、登鹳雀楼、悯农、咏鹅、江雪、望庐山瀑布、早发白帝城、枫桥夜泊、绝句、春夜喜雨、山居秋暝、相思、鹿柴、送元二使安西、黄鹤楼送孟浩然之广陵、赠汪伦、望天门山、凉州词、出塞）。机制：数数 4、方向 4、问答 4、步骤 4（每首 4 句＋整首背一遍）、算数 3、记录 1。

## 存储

跨会话存储键 `chinaTangPoetryGamesShuuV1`（已选游戏、各游戏最佳成绩、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势 | 键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（开卷／数一下／定答／下一步） |
| 上滑／下滑 | ArrowUp / ArrowDown | 移焦点：选印、换选项、换方位，或在动作标签间移焦点 |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页，只退一层 |

滑动只移焦点，执行只认单击 Enter 与点头。按键走 keydown/keyup 配对账本：keydown 执行并记账，配对的 keyup 无论长按多久一律吞掉；无配对的 keyup（模拟器滑动只送 keyup）照常执行移焦点。屏上标签是非按钮的 view，宿主滑动不会误激活。

## 错误码

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败（方向页）

失败时画面只显示裸码，lastError 留下码、slug、版本与原文。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 方向判定为头部朝向的演示判定，非物理识别；一次转头只换一个方位，须回中再换。
- 诗文为公共领域唐诗，问答答案均为真实唐诗事实。

## 预览截图

![诗卷棋盘：二十枚字格印，选中一枚放大到卷心](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-index.png)
![preview-china-tang-poetry-games-shuu-g01.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g01.png)
![preview-china-tang-poetry-games-shuu-g02.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g02.png)
![preview-china-tang-poetry-games-shuu-g03.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g03.png)
![preview-china-tang-poetry-games-shuu-g04.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g04.png)
![preview-china-tang-poetry-games-shuu-g05.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g05.png)
![preview-china-tang-poetry-games-shuu-g06.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g06.png)
![preview-china-tang-poetry-games-shuu-g07.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g07.png)
![preview-china-tang-poetry-games-shuu-g08.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g08.png)
![preview-china-tang-poetry-games-shuu-g09.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g09.png)
![preview-china-tang-poetry-games-shuu-g10.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g10.png)
![preview-china-tang-poetry-games-shuu-g11.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g11.png)
![preview-china-tang-poetry-games-shuu-g12.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g12.png)
![preview-china-tang-poetry-games-shuu-g13.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g13.png)
![preview-china-tang-poetry-games-shuu-g14.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g14.png)
![preview-china-tang-poetry-games-shuu-g15.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g15.png)
![preview-china-tang-poetry-games-shuu-g16.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g16.png)
![preview-china-tang-poetry-games-shuu-g17.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g17.png)
![preview-china-tang-poetry-games-shuu-g18.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g18.png)
![preview-china-tang-poetry-games-shuu-g19.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g19.png)
![preview-china-tang-poetry-games-shuu-g20.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g20.png)
![静夜思数数进行中：字珠逐颗点亮](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g01-s2.png)

## 提审资料

### Feature Description

中国家庭唐诗时间，全家用眼镜玩 20 个唐诗游戏：竖排诗卷作棋盘，数数、方向、问答、步骤、算数各有机制，点头游玩、计分结算、最佳成绩跨会话保存。

### Opening Message

唐诗时间到！20 个唐诗游戏都在一副眼镜上，滑动选印、点头开卷，背诗比出胜负。

### Preview Media

[preview-china-tang-poetry-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-video.mp4)
![preview-china-tang-poetry-games-shuu-index.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-index.png)
![preview-china-tang-poetry-games-shuu-g01-s2.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g01-s2.png)
![preview-china-tang-poetry-games-shuu-g02.png](../../screenshots/china-tang-poetry-games-shuu/preview-china-tang-poetry-games-shuu-g02.png)

共 4 个文件（视频 1 个、图片 3 张）。视频为预览中实走选印、数数与问答的录制。

### Change Log

- Features added：20 个唐诗游戏、计分结算与最佳成绩跨会话保存。
- Improvements：1.1.0 界面重绘为竖排诗卷棋盘，二十页画法随机制变化；按键加 keyup 配对账本，模拟器滑动可移焦点，长按松开不二次执行。
- Fixes：无。

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 待填 |
