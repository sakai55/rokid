# 中国京剧游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-peking-opera-games-shuu
```

**AIX 直链下载**（最新 v1.1.0）：[china-peking-opera-games-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-peking-opera-games-shuu.aix)

![机制绘制图：两条水袖大弧环绕成圆，20 个游戏是袖弧上的结点，袖尖指向选中的游戏，中央写游戏名与最佳成绩](../../screenshots/china-peking-opera-games-shuu/proposal-china-peking-opera-games-shuu-drawn.png)

> *水袖就是菜单，袖尖指到哪一出就玩哪一出。* GA90 · 中国在地 × 游戏 × 指向性 × 注意力。v1.1.0 界面画成京剧舞台本身：两条水袖大弧环绕成圆，20 个游戏是袖弧上的 20 个结点，选中的结点亮起、袖尖指过去；每个游戏页画自己的行当符号——脸谱、锣鼓、盔头、水袖——进度沿弧推进；京剧记录页双袖收束系成一个结。

## 为什么做它 — 等待时间里，全家只有一副眼镜

排队、候车、等上菜，中国家庭的等待时间里孩子先坐不住。手机递过去就收不回来，京剧的脸谱、锣鼓、行当本来就是现成的游戏素材：数脸谱、认行当、答锣鼓、学耍水袖的步骤。这一集把 20 个小游戏装进一副眼镜，轮流戴、点头玩，每局结算计分，最佳成绩跨会话留着，下次等待接着比。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：递给孩子就变成刷视频，游戏集和短视频抢同一块屏。
- **手表**：屏太小，脸谱画不开，方向游戏也没有转头判定。
- **耳机**：能出题念选项，但脸谱长什么样、袖子甩到哪一步，全靠想象。
- **眼镜**：脸谱和水袖画在眼前，方向游戏靠真实转头选左中右，点头就是确认，双手不用碰任何东西。行当的方向感出现在方向本身所在的地方。

指向性在这里不是装饰：生旦净丑四个方向游戏，判定读的是头部朝向传感器，转头到哪边，屏上的行当就站到哪边。

## 功能

20 个京剧游戏（数数 5、方向 4、问答 4、步骤 4、算数 3，其中京剧记录为计数局），每局结算计分、写记录、更新最佳，跨会话保存。总览在水袖环上选游戏，滑动移焦点，点按或点头打开。

## 场景

中国家庭等待时间，全家轮流用一副眼镜玩京剧游戏，每局结算计分。

## 方向构成

中国在地 × 游戏 × 指向性 × 注意力。指向性承载方向游戏的转头判定与点头确认；注意力承载等待时间的全家轮流游玩。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：方向游戏靠转头选方向、点头确认，不用掏手机。接线写实：每游戏页 onHeadGesture('nod') 触发 primaryTap；方向页 g02/g07/g12/g17 用 AbsoluteOrientationSensor（_startSensor＋_onYaw，yaw 阈值 ±0.35、回中 0.15 重新武装）判定左/中/右，命中比较用 ["左", "中", "右"].indexOf；无传感器时可用「下一个」按钮轮换方向，传感器失败报 E7001。无清单权限，语音播报走宿主 speechSynthesis。

## 页面

21 页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 水袖舞台：双袖大弧成环，20 个游戏是袖弧结点，袖尖指向选中结点，中央游戏名与最佳/已结算数 |
| pages/g01 | 脸谱数数：脸谱特写，数满 10 张，进度弧与圆点逐个亮 |
| pages/g02 | 生角方向：生角冠帽脸谱，左中右三位行当，转头对目标方向 |
| pages/g03 | 京剧问答：戏单卷轴出题，三张脸谱牌选答案 |
| pages/g04 | 画脸谱步骤：脸谱加画笔，五步沿水袖弧逐个点亮 |
| pages/g05 | 脸谱算数：算盘出题，三张脸谱牌选答案 |
| pages/g06 | 锣鼓数数：锣架特写，敲满 12 下，声波弧逐圈扩 |
| pages/g07 | 旦角方向：旦角花头脸谱，左中右三位行当对方向 |
| pages/g08 | 脸谱问答：双纹脸谱出题，三张脸谱牌选答案 |
| pages/g09 | 穿行头步骤：盔头翎子脸谱，五步沿水袖弧逐个点亮 |
| pages/g10 | 锣鼓算数：锣架加算盘意象，三张脸谱牌选答案 |
| pages/g11 | 行当数数：生旦净丑四张小脸谱排开，数满 8 |
| pages/g12 | 净角方向：净角长髯脸谱，左中右三位行当对方向 |
| pages/g13 | 行当问答：四行当小脸谱出题，三张脸谱牌选答案 |
| pages/g14 | 开嗓步骤：张口脸谱加声波弧，五步沿水袖弧点亮 |
| pages/g15 | 行当算数：算盘出题，三张脸谱牌选答案 |
| pages/g16 | 水袖数数：水袖双弧翻飞，数满 15 |
| pages/g17 | 丑角方向：丑角鼻花脸谱，左中右三位行当对方向 |
| pages/g18 | 锣鼓问答：锣架出题，三张脸谱牌选答案 |
| pages/g19 | 耍水袖步骤：水袖双弧，五步沿弧逐个点亮 |
| pages/g20 | 京剧记录：双袖收束系成结，计数 6 与已结算条数 |

## 内容集

20 个游戏：数数目标 10/12/8/15/6（脸谱/锣鼓/行当/水袖/京剧记录），方向每局 6 轮（生/旦/净/丑角，目标序列各异），问答 4 题（行当数、红脸关公、旦角性别、伴奏文武场），步骤每局 5 步（画脸谱/穿行头/开嗓/耍水袖），算数 7+5、9+4、8+6。20 个游戏名已与全部既有 hub 标题逐个复核，零重名。

## 跨会话持久化

存储键 `chinaPekingOperaGamesShuuV1`（已选游戏、每游戏最佳、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开/计数/下一个/返回/播报） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（总览打开游戏，游戏页计数/定答/推进） |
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

与既有 hub 的判定：20 个游戏名逐个复核零重名；机制为单体多玩法集合总控（Agent 间不能互调，20 局同住一台），每局有开始/结算/计分闭环。京剧记录（g20）名为记录、实为目标 6 的计数局，结算记录与最佳照常写入，界面按双袖收束画并显示已结算条数，不冒充记录列表页。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 无传感器时方向游戏可用按钮选方向，传感器失败显示 E7001；预览宿主无头部传感器，方向页的转头判定在预览中不可达，靠「下一个」轮换方向演示。
- 问答与算数每局一题、答对 10 分，是等待时间的轻量玩法，不冒充京剧知识测评。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完总览与 20 个游戏页：

![preview-china-peking-opera-games-shuu-index.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-index.png)
![preview-china-peking-opera-games-shuu-g01.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g01.png)
![preview-china-peking-opera-games-shuu-g02.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g02.png)
![preview-china-peking-opera-games-shuu-g03.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g03.png)
![preview-china-peking-opera-games-shuu-g04.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g04.png)
![preview-china-peking-opera-games-shuu-g05.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g05.png)
![preview-china-peking-opera-games-shuu-g06.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g06.png)
![preview-china-peking-opera-games-shuu-g07.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g07.png)
![preview-china-peking-opera-games-shuu-g08.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g08.png)
![preview-china-peking-opera-games-shuu-g09.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g09.png)
![preview-china-peking-opera-games-shuu-g10.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g10.png)
![preview-china-peking-opera-games-shuu-g11.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g11.png)
![preview-china-peking-opera-games-shuu-g12.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g12.png)
![preview-china-peking-opera-games-shuu-g13.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g13.png)
![preview-china-peking-opera-games-shuu-g14.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g14.png)
![preview-china-peking-opera-games-shuu-g15.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g15.png)
![preview-china-peking-opera-games-shuu-g16.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g16.png)
![preview-china-peking-opera-games-shuu-g17.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g17.png)
![preview-china-peking-opera-games-shuu-g18.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g18.png)
![preview-china-peking-opera-games-shuu-g19.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g19.png)
![preview-china-peking-opera-games-shuu-g20.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g20.png)
![preview-china-peking-opera-games-shuu-g01-s2.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g01-s2.png)

## 提审资料

### Feature Description

中国京剧游戏集：家庭等待时间全家用一副眼镜玩 20 个京剧游戏——数脸谱、敲锣鼓、认生旦净丑、答行当问答、学画脸谱与耍水袖步骤。水袖双弧环绕成总览，20 个游戏是袖弧结点，滑动选、点头玩，方向游戏靠真实转头判定，每局结算计分、最佳成绩跨会话保存。

### Opening Message

京剧时间到！选个游戏、点头开玩，我帮你记分。

### Preview Media

[preview-china-peking-opera-games-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-video.mp4)
![preview-china-peking-opera-games-shuu-index.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-index.png)
![preview-china-peking-opera-games-shuu-g01.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g01.png)
![preview-china-peking-opera-games-shuu-g02.png](../../screenshots/china-peking-opera-games-shuu/preview-china-peking-opera-games-shuu-g02.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版水袖舞台界面（21 页 canvas：水袖双弧总览、每局行当符号线描与进度弧、双袖收束记录页）；机制绘制图 proposal-china-peking-opera-games-shuu-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；20 个京剧游戏、每局结算计分、最佳与记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
