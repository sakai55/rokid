# 任务锚（Task Anchor）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-task-anchor
```

**AIX 直链下载**（最新 v1.1.0）：[task-anchor.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/task-anchor.aix)

![机制绘制图：船锚沉入专注水面，锚链逐节放下，水面五只浮标逐个亮起](../../screenshots/task-anchor/proposal-task-anchor-drawn.png)

> *锚沉下去，任务就定住了。* CC13 · 路缘坡。v1.1.0 界面画成一只沉入专注水面的船锚：锚链逐节放下就是 25 分钟专注段的进度，水面五只浮标每满 5 分钟亮起一只；走神自报时不斥责，只报已用时与下一步最小动作；记录页是海床上的一道道锚痕。

## 为什么做它 — 开工难在定住一件事

ADHD 与时间盲的人开工时，难的往往不是做，而是定住：任务在脑子里飘，时间没有形状，走神之后只剩自责，然后整段放弃。

这个智能体把顺序倒过来。开工前先声明唯一任务，它的名字常驻视线角落；25 分钟一段，锚链逐节放下，时间有了看得见的形状；每满 5 分钟轻轻问一句「还在 XX 上吗」；走神了就自报一声，只报已用时与下一步最小动作，计时不停、不扣分、不留斥责记录。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：任务名锁在别的 App 里，解锁那一下就是新的切换成本，还顺手刷走注意力。
- **手表**：能计时，却放不下任务名与下一步动作，抬腕也是一次打断。
- **耳机**：能念提醒，但念完就消失，任务名不在视线里定住。
- **眼镜**：任务名与锚就在视线角落常驻，开始、走神自报靠点按或点头，双手继续做事。定住这件事发生在注意力所在的地方。

边界同样直白：它不测量真实注意力，走神完全由本人自报；它不判定、不斥责、不作医疗宣称。

## 功能

ADHD/注意力缺陷者开工时声明唯一任务，任务名常驻视线角落，25 分钟分段轻提醒，走神自报后只报已用时与下一步最小动作；完成日志与累计分钟跨会话保存，可反复用。

## 场景

ADHD/注意力缺陷者开工声明唯一任务，任务名常驻，计时分段轻提醒，走神自报只报已用时与下一步最小动作。

## 方向构成

路缘坡承担全部一环——特殊人群（ADHD/注意力缺陷者）的时间盲与任务切换成本先行，任务名常驻、25 分钟分段、走神只报时间与最小动作都是为该人群的障碍而设，不为大众收益稀释；大众外溢是任何人开工前先定唯一任务都能少切换，但这不是本 Agent 的设计目标。

## 眼镜独占能力

任务名常驻视线角落 + 点头自报：开工声明的唯一任务一直在眼前，锚与锚链把专注段进度画在视线里，走神时点头或点按即自报，双手不离开正在做的事。接线：focus 页 setInterval 1 秒 tick 计 25 分钟专注段，每满 5 分钟 speechSynthesis 轻提醒，onHeadGesture('nod') 与 Enter 同为开始/走神自报；状态存 wx storage。换成手机 App，任务名要解锁才看得见，独占性在常驻与姿态，不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 专注水面与沉锚：浮标飞着今日任务名，锚沉在水下，右侧八个任务模板是系泊牌 |
| pages/focus | 锚与逐节放下的锚链，水面五只 5 分钟浮标逐个亮起，进度弧绕锚走满一圈即一段完成；任务名、已用时、剩余与下一步最小动作分列两侧 |
| pages/log | 海床上的锚痕列：每完成一个任务留一道锚痕，选中一道亮起，累计专注分钟在水面之上 |

## 内容集

任务模板 8 个（写作业/写报告/做家务/做饭/复习/整理房间/回邮件/运动），下一步最小动作 8 条（每任务一条：先写第一题/先写第一段/先收拾桌面一件/先洗一样菜/先看第一页/先收一个抽屉/先回最短的一封/先热身一分钟），25 分钟专注段、5 分钟轻提醒，记录页最新 5 条。

## 跨会话持久化

存储键 `taskAnchorV1`（当前任务与进度、完成日志、累计专注分钟、走神自报次数）。专注页离开时保存当前进度，跨会话续看。

## 权限

无权限。TTS 用宿主固定音色，永不设置 utterance 的 `lang`。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始专注/查看记录/自报/开始/完成/下一任务/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 专注页开始或走神自报，记录页播报选中日志 |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

本台 v1.0.0 代码未接错误码：存储读写、播报与页面跳转的异常均为静默 catch，不显示裸码、不写 lastError。这是存量缺口，如实登记于此，待登记处裁决分配后再接；v1.1.0 界面重构不擅自新增码，机制与 v1.0.0 一致。

## 判定说明

- 计时只计本 Agent 打开后的专注段，不测量真实注意力；走神自报完全由本人触发，Agent 不判定走神、不斥责、不扣分，提醒语气只显示、不斥责。
- 底座七项均不构成其本体（不是翻译/字幕/转写/提词器/慧眼/导航/语音笔记）。

## 诚实边界

- 计时只计本 Agent 打开后的专注段，不测量真实注意力；走神自报完全由本人触发，Agent 不判定、不斥责、不扣分。
- 任务模板与下一步动作是固定文案，不是医生或治疗师的建议；注意力困难持续存在请咨询专业人士，本 Agent 不作医疗宣称。
- 预览宿主无点头：开始/走神自报在预览中靠标签点按到达，点头手感待真机验证。
- 记录只记任务名、分钟数与时间，不记评价；走神自报不扣分、不留斥责记录。

## 预览截图

![preview-task-anchor-index.png](../../screenshots/task-anchor/preview-task-anchor-index.png)
![preview-task-anchor-focus.png](../../screenshots/task-anchor/preview-task-anchor-focus.png)
![preview-task-anchor-focus-s2.png](../../screenshots/task-anchor/preview-task-anchor-focus-s2.png)
![preview-task-anchor-log.png](../../screenshots/task-anchor/preview-task-anchor-log.png)
![preview-task-anchor-log-s2.png](../../screenshots/task-anchor/preview-task-anchor-log-s2.png)

## 提审资料

### Feature Description

Task Anchor is for people with ADHD and time blindness: declare one single task before starting, keep its name resident in view, time it in gentle 25-minute focus segments with a soft check-in every 5 minutes, and when attention drifts, self-report to hear only the elapsed time and the next smallest action - never a scolding. Eight task templates, focus progress and completed-task logs persist across sessions.

### Opening Message

**一次只做一件事。** 先选一个任务，它的名字会一直在视线角落陪着你；25 分钟一段，慢慢来。走神了就自报一声，我只告诉你过去了多久、下一步最小能做什么——不催、不骂。

### Preview Media

[preview-task-anchor-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/task-anchor/preview-task-anchor-video.mp4)
![preview-task-anchor-index.png](../../screenshots/task-anchor/preview-task-anchor-index.png)
![preview-task-anchor-focus.png](../../screenshots/task-anchor/preview-task-anchor-focus.png)
![preview-task-anchor-log.png](../../screenshots/task-anchor/preview-task-anchor-log.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版任务锚界面（三页 canvas：水面沉锚与任务系泊牌、锚链逐节放下与五只浮标、海床锚痕列）；机制绘制图 proposal-task-anchor-drawn.png；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、权限与 v1.0.0 一致；错误码存量缺口如实登记，未擅自新增）

#### Build 1.0.0

- Features added: 首版；三页（总览/专注/记录），任务模板 8 个、下一步最小动作 8 条、25 分钟专注段计时与 5 分钟轻提醒、走神自报、完成日志与累计分钟跨会话持久化

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
