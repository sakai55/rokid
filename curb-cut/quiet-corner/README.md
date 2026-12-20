# 安静角

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-quiet-corner
```

**AIX 直链下载**（最新 v1.1.0）：[quiet-corner.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/quiet-corner.aix)

![机制绘制图：房间一角两面墙透视，落地灯、坐垫、窗帘、书架、植物、地毯各就其位，已标记的最安静方向对应的那件物件柔和亮起，其余保持昏暗](../../screenshots/quiet-corner/proposal-quiet-corner-drawn.png)

> *过载时只问一件事：往哪边走最安静。* CC14 · 路缘坡。自闭症谱系/感官过载人群专设：超市、车站人声灯光一起涌来时，立刻知道往哪边走最安静，而不是更多信息。v1.1.0 界面画成房间一角本身：两面墙透视相交，六个安静点是角落里的物件（落地灯、坐垫、窗帘、书架、植物、地毯），当前方向对应的那件亮起，其余昏暗；扫描页视线光斑扫过角落；地点页已找到的角落小图与存下的地点卡。

## 为什么做它 — 过载时信息越少越好

感官过载的时刻，人声和灯光一起涌来，再多一条通知、再多一个菜单都是负担。这一台只做一件事：佩戴者慢慢转一圈，感觉到最安静的方向时点头标记，眼镜只显示那个方向加一句话行动指令，其余信息全部关掉。安静地点可存为记录，下次过载直接翻旧记录。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：掏出来、解锁、在一堆应用里找，过载时每一步都是刺激。
- **手表**：抬腕看小字，还要另一只手点。
- **耳机**：过载时再往耳朵里塞声音，方向感也无从建立。
- **眼镜**：方向词就在视线里，转头扫描、点头标记全程不用手，显示只有一个方向。独占性在姿态：身体转到哪，答案就指向哪。

## 功能

总览页只显示已标记的最安静方向（未标记为问号）与已存安静地点数；扫描页以当前朝向为中心慢慢转一圈，点头标记感觉最安静的方向，语音只报方向与一句话；地点页从 6 个常用地点名里选一个，连同最近标记方向存为记录。进入、扫描标记、存地点闭环可反复用。

## 场景

超市、车站人声灯光一起涌来、过载时立刻知道往哪边走最安静，而不是更多信息。

## 方向构成

路缘坡承担全部一环：特殊人群（自闭症谱系/感官过载者）先行，过载时信息越少越好，所以本 Agent 只给一个方向词加一句话行动指令，其余信息全部关掉；安静地点可存为记录，下次过载直接翻旧记录。安静地点记录集与多步流程（总览→扫描标记→存地点）构成厚度。

## 眼镜独占能力

第一视角解放双手加头部方向协调：扫描页用 `AbsoluteOrientationSensor`（try/catch 守卫，quaternion 换算 yaw）把转头角度换成 8 个相对方向（北/东北/东/东南/南/西南/西/西北，以扫描开始时的朝向为中心），`onHeadGesture('nod')` 标记最安静方向，TTS 只报「往 X 走，那边最安静。」。传感器缺失时如实显示方向参考不可用，仍可用换方向标签手动标记，不假装有传感器读数。换成手机 App 同样流程要掏手机加低头，过载时恰恰做不到。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 房间一角全景，已标记方向对应的物件亮起，右下方向环只亮一个方向；未标记时角落全暗、只剩问句 |
| pages/scan | 视线光斑从上方扫向当前方向对应的物件，方向环随转头推进，扫描中环外多一段进度弧 |
| pages/spots | 同一角落，待存地点对应的物件亮起，已存地点是地板上的小卡，书架上的书随记录数增多 |

## 内容集

相对方向 8 个：北、东北、东、东南、南、西南、西、西北。常用地点名 6 个：超市出口、车站西口、公园长椅、图书馆角落、商场楼梯间、医院走廊尽头。角落物件 6 件：落地灯、坐垫、窗帘、书架、植物、地毯。

## 跨会话持久化

存储键 `quietCornerV1`（已标记最安静方向与时间、已存安静地点数组）。

## 权限

无清单权限。头部传感器与 TTS 不需要清单权限，TTS 用宿主固定音色。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（扫描安静方向/开始扫描/标记最安静/保存这个地点等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 慢慢转头 | AbsoluteOrientationSensor yaw | 扫描页换相对方向 |
| 点头 | onHeadGesture('nod') | 扫描页标记最安静方向，地点页保存选中地点 |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。扫描页与地点页的换方向/换地点标签承接原上下键手动切换，手动标记路径保留。

## 错误码

本台原设计未接全局错误码：存储、导航、播报失败均静默处理，不在屏上显示裸码，也不写 lastError。这是存量缺口，v1.1.0 按原机制如实登记、不擅自补码，待登记处裁决。传感器缺失不是错误码状态，屏上如实显示「方向参考不可用，仍可用手动方向标记」。

## 判定说明

底座默认能力均不构成本台本体：它不是翻译、字幕、转写、提词、导航或语音笔记，而是过载人群专设的单方向标记工具。信息极少是设计本身，不是功能缺失。

## 诚实边界

- **不用麦克风测声压**：本 Agent 没有声压测量，「最安静方向」是佩戴者本人感觉后点头标记的方向，不是仪器读数；方向词是相对方向（以扫描开始时的朝向为中心），不是指南针绝对方向。
- 传感器缺失时如实显示「方向参考不可用，仍可用手动方向标记」，手动换方向仍可标记，不假装有传感器读数。预览宿主无朝向传感器，扫描页即此状态，转头扫描的真机手感待真机验证。
- 标记后 Agent 不追踪、不再追加信息；地点记录只存本人保存的地点与方向。
- 本 Agent 不诊断、不治疗感官过载；过载严重时请离开现场或寻求身边人帮助。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-quiet-corner-index.png](../../screenshots/quiet-corner/preview-quiet-corner-index.png)
![preview-quiet-corner-scan.png](../../screenshots/quiet-corner/preview-quiet-corner-scan.png)
![preview-quiet-corner-scan-s2.png](../../screenshots/quiet-corner/preview-quiet-corner-scan-s2.png)
![preview-quiet-corner-spots.png](../../screenshots/quiet-corner/preview-quiet-corner-spots.png)
![preview-quiet-corner-spots-s2.png](../../screenshots/quiet-corner/preview-quiet-corner-spots-s2.png)

## 提审资料

### Feature Description

安静角为自闭症谱系与感官过载人群专设：超市、车站人声灯光一起涌来时，慢慢转一圈，感觉到最安静的方向就点头标记，眼镜只显示那个方向加一句话，其余信息全部关掉。画面是房间一角，当前方向对应的物件柔和亮起。不用麦克风测声压，方向是佩戴者本人感觉标记的相对方向；传感器缺失如实提示、仍可手动标记。安静地点可存为记录，下次过载直接翻旧记录。

### Opening Message

**人声灯光一起涌来的时候，只问一件事：往哪边走最安静。** 慢慢转一圈，感觉到最安静的方向就点头——我只告诉你那个方向和一句话，别的什么都不给你看。

### Preview Media

[preview-quiet-corner-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/quiet-corner/preview-quiet-corner-video.mp4)
![preview-quiet-corner-index.png](../../screenshots/quiet-corner/preview-quiet-corner-index.png)
![preview-quiet-corner-scan.png](../../screenshots/quiet-corner/preview-quiet-corner-scan.png)
![preview-quiet-corner-spots.png](../../screenshots/quiet-corner/preview-quiet-corner-spots.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版安静角界面（三页 canvas：房间一角与六物件、视线光斑扫描、地点卡与书架）；机制绘制图 proposal-quiet-corner-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行；换方向/换地点标签承接原手动切换
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、权限与 v1.0.0 一致；未接错误码的存量缺口如实登记，未擅自补码）

#### Build 1.0.0

- Features added: 首版；总览/扫描/地点三页，8 方向相对方向扫描与点头标记、只报方向与一句话的 TTS、常用地点 6 个、安静地点记录跨会话持久化

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 安静角（待导入后回填） |
| Version / Build | 1.1.0 |
| App Category | Life（待导入时确认） |
| Intent Description | 过载时慢慢转头一圈，感觉到最安静方向时点头标记，只显示方向与一句话，安静地点可存为记录 |
| Agent ID | 待导入后回填 |
| 状态 | 未真机验证 |
