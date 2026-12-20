# 找回来的路

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-retrace-steps
```

**AIX 直接下载（最新版）：** [retrace-steps.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/retrace-steps.aix)

![自己走过的小径俯视：脚印一左一右排成弯路，落过的锚点是亮起的脚印，起点插着小旗](../../screenshots/retrace-steps/proposal-retrace-steps-drawn.png)

> 来路不是地图，是一串自己的脚印。去时在每个转弯点头落一个点，回来时脚印从现在的位置逐个回亮，一次只指一段。选中的脚印放大，路就是脚印本身。

## 为什么做它

失智或认知障碍者在小区、商场、医院走着走着忘了来路。地图要读、路牌要认，对他们都太难；但自己走过的路不一样——每个转弯、每个地标，身体都经过过。这个作品让佩戴者在每个转弯或地标处点头落一个锚点，回来时按逆序一段一段往回走，走到一个锚点点头确认，再给下一段。全程不用地图、不用定位，只靠自己轨迹的顺序。

## 为什么是眼镜——手机、手表、耳机有什么不同

- **手机**：迷路时掏手机、开地图、读路线，对认知障碍者恰恰是最难的一步，还要腾出一只手。
- **手表**：屏幕太小，一段指引都读不全，操作还要另一只手。
- **耳机**：只有声音，说不清现在该回的锚点是第几个、还剩几段。
- **眼镜**：脚印小径就在视线中央。点头落点，点头确认到达，双手不用离开扶手或购物袋。

说实话。这不是定位轨迹。锚点只是佩戴者自己在转弯或地标处点头落下的顺序点，记录顺序号、落点瞬间的相对朝向 yaw 和时刻。方向传感器 AbsoluteOrientationSensor 缺失时锚点仍可落，朝向记为空，页面如实显示方向参考不可用，引导退回纯顺序，不假装有朝向。是否到达以佩戴者认出地标并点头确认为准，作品不自动判定到达。

## 方向与排他的哲学

这个作品里的方向是逆序。去的路按顺序落点，回的路按逆序回亮——方向本身就是记忆的倒放。排他性在路缘坡的原点：先为最容易迷路的人做，不读地图、不认路牌，只靠自身轨迹；这个障碍不为大众收益稀释。手和眼睛都空着的人用地图就好，读不了地图的人，脚印是唯一还走得通的指引。

## 功能

总览页是自己小径的俯视：弯路从现在的位置通向起点的小旗，已落锚点沿小径亮成脚印，两个去向——锚点落点与逆序引导——是路口的两个大脚印，选中的放大发亮。锚点页沿同一条小径排最近的锚点，选中的脚印放大并带编号，点头在当前位置再落一个，也可以删除上一点；有朝向记录时右上角有朝向箭头。引导页把锚点逆序排在小径上，走过的段脚印回亮，当前要回的锚点脚印放大并套上双环，一次只给一段。

## 页面

| 页面 | 作用 |
|---|---|
| pages/index | 脚印小径总览，两个大脚印选去向 |
| pages/anchors | 沿小径落锚点、查看、删除上一点 |
| pages/guide | 脚印逐个回亮，逆序一段一段往回走 |

三页都是 480×352 画布上直接绘制的画面。

## 内容集

锚点为用户落点生成、无固定条目（小径上最多画 8 个，锚点页查看最近的）；引导段数等于锚点数，逐段可数。完成引导的次数单独记录。

## 跨会话保存

存储键 `retraceStepsV1`。锚点数组 `anchors`（顺序号、相对朝向、时刻）和引导记录数组 `guides` 都存在本机，不上传、不共享位置。

## 权限

无。无定位权限是刻意选择：只用自身轨迹，不依赖地图。相机不用，语音播报不需要清单权限。

## 手势映射

| 手势 | 按键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（打开去向、落锚点、确认到达） |
| 上滑／下滑 | ArrowUp / ArrowDown | 焦点移动：去向、锚点、引导段之间移动 |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页，只退一层 |

滑动只移焦点，执行只认单指点按和点头。按键走 keydown 与 keyup 的配对账本：keydown 执行并记账，配对的 keyup 无论长按多久一律吞掉；孤儿 keyup（模拟器滑动只发 keyup）照常移焦点。画面上的标签是 view 不是 button，滑动不会误触发执行。

## 错误码

本台存量代码未接全舰队错误码表：存储、跳转、播报与传感器失败在存量实现里都是静默兜底，屏上不出裸码，也不写 lastError。本次界面重构按存量规则不改机制、不擅自补接，此缺口如实记录，待登记处裁决后另行接线。

## 诚实的边界

- 不用地图、不用定位接口：轨迹只是佩戴者自己点头落下的顺序点，不是定位轨迹。
- 方向传感器缺失时锚点仍可落（朝向记为空），引导退回纯顺序，不假装有朝向。
- 锚点朝向只是落点瞬间的相对朝向参考，不是导航指令；是否到达以佩戴者认出地标并点头确认为准。
- 轨迹与引导记录只存在本机，不上传、不共享位置。

## 预览截图

![脚印小径总览：还没有锚点，先去落第一个点](../../screenshots/retrace-steps/preview-retrace-steps-index.png)
![锚点页：小径通向起点的小旗](../../screenshots/retrace-steps/preview-retrace-steps-anchors.png)
![落了三个锚点：脚印沿小径亮起，选中的放大](../../screenshots/retrace-steps/preview-retrace-steps-anchors-s2.png)
![逆序引导第一段：最近的锚点脚印套上双环](../../screenshots/retrace-steps/preview-retrace-steps-guide.png)
![逆序引导第二段：走过的脚印回亮](../../screenshots/retrace-steps/preview-retrace-steps-guide-s2.png)

## 提审资料

### Feature Description

给容易迷路的人的找回来的路：转弯处点头落锚点，返回时按来路逆序一次只给一段指引，逐段点头确认。画面是自己脚印排成的小径，脚印逐个回亮指回来路。全程不用地图、不用定位，轨迹与完成记录都留在本机。

### Opening Message

别急，我们按你走过的路一步一步往回走。先在每个转弯处点头落个点，回来时我一次只告诉你一段。

### Preview Media

[preview-retrace-steps-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/retrace-steps/preview-retrace-steps-video.mp4)
![preview-retrace-steps-index.png](../../screenshots/retrace-steps/preview-retrace-steps-index.png)
![preview-retrace-steps-anchors-s2.png](../../screenshots/retrace-steps/preview-retrace-steps-anchors-s2.png)
![preview-retrace-steps-guide.png](../../screenshots/retrace-steps/preview-retrace-steps-guide.png)

共 4 个文件（视频 1 个、图片 3 张）。视频是预览里落锚点、逆序引导的实际流程录像。

### Change Log

- Features：点头落锚点（顺序＋朝向＋时刻）；逆序逐段引导与完成记录；轨迹与引导记录跨会话保存。
- Improvements：1.1.0 三页全部改画布绘制。脚印逆序小径、回亮的脚印、放大的选中脚印。按键加 keyup 配对账本，模拟器滑动能移焦点，长按松开不二次执行。补上 15 秒预览视频。
- Fixes：无。

## 设备测试信息

| 项目 | 值 |
|---|---|
| Studio 名称 | 待回填 |
| Version / Build | 1.1.0 |
| App Category | 待回填 |
| Intent Description | 待回填 |
| Agent ID | 待回填 |
| 状态 | 未真机验证 |
