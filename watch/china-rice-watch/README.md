# 蒸米饭守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-rice-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-rice-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-rice-watch.aix)

![机制绘制图：电饭煲内胆俯视大圆，六种米是内胆里六个扇区，米粒短线纹理各异，选中扇区亮起，锅沿有水位刻度](../../screenshots/china-rice-watch/proposal-china-rice-watch-drawn.png)

> *一锅饭就是一个圆，六种米分六个扇区。* WA46 · 中国在地 × 注意力 × 指向性。v1.1.0 的界面画成电饭煲内胆的俯视大圆：六种米是内胆里六个扇区，米粒短线纹理各异（八宝饭有豆粒、腊味饭有腊味丁），选中扇区亮起；守候页选中的米放大成整胆，米面水位弧与蒸汽就是剩余时间；记录页是盛出的饭碗列。

## 为什么做它 — 蒸饭的时候双手正忙

家里同时蒸几锅饭的时刻，做饭者的手从来不是空着的：一手端着菜、一手掀锅盖看水汽，灶台边还站着等开饭的人。哪锅先下锅、哪锅还剩多久，靠脑子记，记错一锅就是一锅蒸老的饭。掏手机设定时器，要的正是那只端着菜的手。

这个智能体把守候挂在视线上。看向哪种米饭就守哪种米饭，点头登记计时，到时语音提醒出锅并留记录。多锅并行，各自计时，不蒸老。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要一只手解锁、点选、确认，灶台边手上还沾着水和油。
- **手表**：抬腕能看倒计时，却分不清六锅哪锅是哪锅，设定还是要另一只手。
- **耳机**：能念「白米饭还剩三百秒」，但选哪一锅登记，耳机没有指向的手段。
- **眼镜**：转头就是选锅，点头就是登记，剩余时间画成内胆里的水位弧和蒸汽，抬眼就知道哪锅快好了。方向信息出现在方向本身所在的地方。

这也是本件的指向性：**看向哪锅，就守哪锅。** 计时只按时间提醒，不声称测熟度；熟度以现场判断为准。

## 功能

中国家庭蒸米饭时做饭者双手忙、看向一锅饭、点头登记计时，到时提醒出锅并留记录，多锅不蒸老。六组米饭各自计时，计时与出锅记录跨会话保存。

## 场景

中国家庭蒸米饭时做饭者双手忙，看向一锅饭、点头登记计时，多锅不蒸老。

## 方向构成

中国在地 × 注意力（多锅蒸米饭计时守候）× 指向性（转头切锅位）。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手忙无法掏手机，转头到哪种米饭就守哪种米饭，点头即登记。接线：pages/watch/index.ink 的 _startSensor（AbsoluteOrientationSensor，存在性守卫）＋ _onYaw（左转切上一种、右转切下一种、须回中再切）＋点头触发 primaryTap 登记计时；守候页 onLoad 读存储 selected 定初始点位。传感器不可用或读数失败报 E7001；无传感器时用绘制标签切锅位，计时本身不依赖传感器。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 电饭煲内胆俯视大圆：六种米是六个扇区，米粒纹理各异，选中扇区亮起，正在计时的扇区有亮点 |
| pages/watch | 选中的米放大成整胆：水位弧与蒸汽高低表示剩余时间，中央读数盘报剩余秒数，右上六点显示各锅计时 |
| pages/record | 盛出的饭碗列：每碗一碗出锅记录，碗上蒸汽，碗下米饭名 |

## 内容集

6 组米饭与建议计时秒数：白米饭 1500 秒、糙米饭 2400 秒、八宝饭 3600 秒、糯米饭 2100 秒、杂粮饭 2700 秒、腊味饭 2400 秒。

## 跨会话持久化

存储键 `chinaRiceWatchV1`（各锅蒸米饭计时、出锅记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/登记计时等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选锅页开始守候，守候页登记计时/确认出锅） |
| 双击 | Backspace | 返回上一页 |
| 左转/右转头 | AbsoluteOrientationSensor | 切锅位（须回中再切） |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

计时秒数是家庭计时预设，不是实测熟度标准；本台只按时间提醒，不声称测熟度。计时未到时点登记只报剩余时间、不写记录；到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下。

## 诚实边界

- 只按时间提醒，不声称测熟度；熟度以现场判断为准。
- 计时秒数为家庭计时预设，不是实测熟度标准。
- 计时未到时点登记只报剩余时间，不写记录。
- 到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下。
- 无传感器时用绘制标签切锅位可玩，计时本身不依赖传感器。
- 预览宿主无头部传感器与点头检测：转头切锅、点头登记在预览中不可达，绘制标签操作可达；计时为真实秒数，预览短时走查走不到「到时了」出锅状态。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-rice-watch-index.png](../../screenshots/china-rice-watch/preview-china-rice-watch-index.png)
![preview-china-rice-watch-watch.png](../../screenshots/china-rice-watch/preview-china-rice-watch-watch.png)
![preview-china-rice-watch-watch-s2.png](../../screenshots/china-rice-watch/preview-china-rice-watch-watch-s2.png)
![preview-china-rice-watch-record.png](../../screenshots/china-rice-watch/preview-china-rice-watch-record.png)

## 提审资料

### Feature Description

中国家庭蒸米饭时做饭者双手忙、看向一锅饭、点头登记计时，到时提醒出锅并留记录，多锅不蒸老。界面是电饭煲内胆的俯视大圆，六种米是六个扇区、米粒纹理各异，滑动移焦点、点按或点头确认；守候页整胆水位弧与蒸汽表示剩余时间。六组米饭建议秒数齐备，各锅计时跨会话保存。只按时间提醒，不声称测熟度。

### Opening Message

蒸米饭守候已备好！看向一锅饭点头登记计时，到时提醒出锅，多锅不蒸老。

### Preview Media

[preview-china-rice-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-rice-watch/preview-china-rice-watch-video.mp4)
![preview-china-rice-watch-index.png](../../screenshots/china-rice-watch/preview-china-rice-watch-index.png)
![preview-china-rice-watch-watch.png](../../screenshots/china-rice-watch/preview-china-rice-watch-watch.png)
![preview-china-rice-watch-watch-s2.png](../../screenshots/china-rice-watch/preview-china-rice-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版电饭煲内胆界面（三页 canvas：六扇区选米、整胆水位弧与蒸汽守候、饭碗列记录）；机制绘制图 proposal-china-rice-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六组米饭与建议秒数、转头切锅位、点头登记计时、到时提醒与出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
