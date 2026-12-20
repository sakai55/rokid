# 煮鸡蛋守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-egg-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-egg-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-egg-watch.aix)

![机制绘制图：蛋托里六只蛋、选中蛋剖开放大，蛋黄凝固环按建议时长填充](../../screenshots/china-egg-watch/proposal-china-egg-watch-drawn.png)

> *蛋托就是界面，蛋黄的凝固环就是计时。* WA44 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成鸡蛋剖面与蛋托：六种煮法是蛋托里六只蛋，选中一只被托起、剖开放大在右侧；守候页选中蛋悬在冒泡的锅上方，蛋黄外圈的凝固环随计时推进，六只小蛋在顶部各报一锅状态；记录页出锅的半蛋在盘子里一字排开、还冒着热气。

## 为什么做它 — 锅在灶上，手在别处

煮鸡蛋最难的不是煮，是守。溏心蛋六分钟、温泉蛋四十五分钟，中间做饭者的手在切菜、炒菜、盛饭，手机在口袋里，厨房计时器一次只能守一锅。几锅蛋同时下水，靠脑子记谁先谁后，煮老一锅是常事。

这个智能体把守候挂在视线上。看向哪种蛋就守哪种蛋，点头登记计时，到时语音提醒出锅，出锅跨会话留记录。双手继续做饭。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要掏出来、解锁、点按，湿手油手都点不准，灶台边也不该低头。
- **手表**：抬腕能看倒计时，却要另一只手点选，几锅并行时小屏幕分不清谁是谁。
- **耳机**：能念「溏心蛋还剩三分钟」，但六锅状态念成一串数字，听完就忘，也没有一眼扫完的画面。
- **眼镜**：六只蛋就在视线里，转头切锅位、点头登记，凝固环一眼看出哪锅快好了。状态出现在你正看着锅的方向上。

## 功能

中国家庭煮鸡蛋时做饭者双手忙、看向一锅蛋、点头登记计时，到时提醒出锅并留记录，多锅不煮老。

## 场景

中国家庭煮鸡蛋时做饭者双手忙，看向一锅蛋、点头登记计时，多锅不煮老。

## 方向构成

中国在地 × 注意力（多锅煮蛋计时守候）× 指向性（转头切锅位）。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手忙无法掏手机，转头到哪种蛋就守哪种蛋，点头即登记。接线：pages/watch/index.ink 的 _startSensor（AbsoluteOrientationSensor，存在性守卫）＋ _onYaw（左转切上一种、右转切下一种、须回中再切）＋点头触发 primaryTap 登记计时；守候页 onLoad 读存储 selected 定初始点位。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 蛋托里六只蛋，选中蛋被托起并剖开放大，蛋黄环按建议时长填充 |
| pages/watch | 顶部六只小蛋各报一锅状态；选中蛋剖面悬在冒泡的锅上方，凝固环随计时推进，气泡随进度增多 |
| pages/record | 出锅的半蛋在盘子里排开冒热气，每条记录一只蛋 |

## 内容集

6 组鸡蛋与建议计时秒数：溏心蛋 360 秒、半熟蛋 420 秒、全熟蛋 600 秒、茶叶蛋 1800 秒、卤蛋 1500 秒、温泉蛋 2700 秒。

## 跨会话持久化

存储键 `chinaEggWatchV1`（各锅煮蛋计时、出锅记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/下一个/登记计时等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选蛋页开始守候，守候页登记计时/确认出锅） |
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

只按时间提醒，不声称测熟度；熟度以现场判断为准。计时未到时点登记只报剩余时间，不写记录；到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下。

## 诚实边界

- 建议秒数是代码里的固定值，不随蛋的大小、水温、海拔调整；凝固环是计时进度的画法，不是熟度测量。
- 无传感器时用标签切锅位，计时本身不依赖传感器；传感器读数失败报 E7001。
- 预览宿主无头部传感器与点头，转头切锅位的状态在预览中不可达；标签操作可走完全部页面。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-egg-watch-index.png](../../screenshots/china-egg-watch/preview-china-egg-watch-index.png)
![preview-china-egg-watch-watch.png](../../screenshots/china-egg-watch/preview-china-egg-watch-watch.png)
![preview-china-egg-watch-watch-s2.png](../../screenshots/china-egg-watch/preview-china-egg-watch-watch-s2.png)
![preview-china-egg-watch-record.png](../../screenshots/china-egg-watch/preview-china-egg-watch-record.png)

## 提审资料

### Feature Description

中国家庭煮鸡蛋时做饭者双手忙，看向一锅蛋、点头登记计时，到时提醒出锅并留记录，多锅不煮老。六种煮法（溏心蛋、半熟蛋、全熟蛋、茶叶蛋、卤蛋、温泉蛋）画成蛋托里的六只蛋，选中蛋剖开放大，蛋黄凝固环随计时推进；守候页六锅状态一眼扫完，转头切锅位须回中再切。只按时间提醒，不声称测熟度；计时未到只报剩余，出锅记录只由到时后的确认写下。

### Opening Message

煮鸡蛋守候已备好！看向一锅蛋，点头登记计时，到时提醒你出锅。

### Preview Media

[preview-china-egg-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-egg-watch/preview-china-egg-watch-video.mp4)
![preview-china-egg-watch-index.png](../../screenshots/china-egg-watch/preview-china-egg-watch-index.png)
![preview-china-egg-watch-watch.png](../../screenshots/china-egg-watch/preview-china-egg-watch-watch.png)
![preview-china-egg-watch-watch-s2.png](../../screenshots/china-egg-watch/preview-china-egg-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版鸡蛋剖面与蛋托界面（三页 canvas：蛋托选蛋与剖面放大、锅中气泡与凝固环守候、出锅半蛋排盘记录）；机制绘制图 proposal-china-egg-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六组鸡蛋与建议秒数、转头切锅位、点头登记计时、到时提醒与出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
