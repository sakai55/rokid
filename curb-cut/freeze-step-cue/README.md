# 步态冻结节律提示（Freeze Step Cue）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-freeze-step-cue
```

**AIX 直链下载**（最新 v2.1.0）：[freeze-step-cue.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/freeze-step-cue.aix)

![机制绘制图：门框透视居中，左右交替的脚印沿节拍线向门外光带前进，四组节律是门槛上刻出的刻度组](../../screenshots/freeze-step-cue/proposal-freeze-step-cue-drawn.png)

> *门槛就是界面，脚印沿节拍一格一格亮过去。* CC10 · 路缘坡。v2.1.0 界面画成门口本身：门框透视居中，门外透进光带，左右交替的脚印沿节拍线向门外前进；四组节律是门槛上刻出的四组刻度，选中的一组亮起。提示页里目标步数就是通向门外的整串脚印，走过的逐个填亮，当前一拍的脚印套着光圈；记录页是走过的脚印列成的蜿蜒小径。v2.0.0 原地重做时 GO 裁定本 Agent 不合并——帕金森人群会被稀释——单独加厚；v1 是单页薄形态，v2 是三页结构加真实节拍器与记步接线。

## 为什么做它 — 迈不开步的那一刻，手和眼睛都顾不上手机

步态冻结发生在门口、电梯口、转弯处：想走，脚却像粘在地上。那一刻掏手机、解锁、找节拍器应用，要的正是已经失灵的启动能力。外部节律提示（视觉线加听觉拍子）是帮助重新起步的常用办法，但它必须在冻结发生的那一秒就在眼前、耳边，不需要任何寻找和操作步骤。

这个智能体把节律提前备好。平时选好一组节律，冻结时一次点按就开始：节拍线在视线里推进，TTS 一步一拍数着，脚印逐个亮起。走起来了就如实结算「走起来了」；超过时限走不起来，就先扶稳、休息，不硬撑。每次会话都记账，跨会话保留。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：节拍器应用再好，也要先掏出来、解锁、点开——冻结时这三步正是做不到的。
- **手表**：能震动给拍子，但抬腕看步数会破坏平衡，视觉节律线无处安放。
- **耳机**：能念拍子，但念出来的数字没有落点；眼睛需要一条能跟着走的线。
- **眼镜**：节律线和脚印就在视线轴上、脚的前方，拍子同时进耳朵；记步靠头部传感器或镜腿单击，双手始终扶着该扶的东西。

提示出现在脚要落下去的方向上——这正是这台机器的全部论点。

## 功能

四组节律（慢稳 50 BPM·目标 16 步／日常 60·20／门口短程 72·12／长廊 56·24）选一组开始；提示页节拍器按 BPM 推进节律线，TTS 每 4 拍报数、每 8 步报步数；记步用头部 pitch 下探（开始时以当前姿态校准），无传感器时明示以镜腿单击记步。达到目标结算「走起来了」，超过时限（目标步数 × 120 / BPM 秒）结算「超时休息」并语音先扶稳再休息，手动停下也如实入账。会话记录跨会话保存，可由本人清空。

## 场景

帕金森步态冻结者在门口、电梯口迈不开步时，选一组节律，跟着视线内的脚印与 TTS 拍子一步一拍走起来；走不起来就超时扶稳休息，全程有记录。

## 方向构成

路缘坡（CC）单方向。帕金森人群是本体，不与任何通用节律/健身功能合并稀释；节律与目标是生活节拍设置，不是处方。

## 眼镜独占能力

视线内的节律线加头部记步：提示页调用 AbsoluteOrientationSensor（30 Hz）读 pitch，开始时以当前姿态为中心校准，下探再回正记一步；传感器不可用时明示「无传感器：单击记步」，不伪装成传感器读数。节拍器用 setInterval 按所选 BPM 推进，TTS 报数与步数。权限声明为无（传感器与 wx storage 不需要声明；TTS 用宿主固定音色，永不设置 utterance 的 `lang`）。换成手机 App，冻结那一刻先要掏手机——独占性在姿态与时机，不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 门框透视与门槛刻度：四组节律刻在门槛上，选中组亮起，脚印向门内延伸 |
| pages/cue | 通向门外光带的脚印串：目标步数是整串脚印，走过的填亮，当前拍套光圈，右侧大字步数与节拍刻度线 |
| pages/record | 蜿蜒的脚印小径：每次会话一对脚印，走起来的填亮，扶稳休息的只留轮廓 |

## 内容集

节律 4 组：慢稳 50 BPM·目标 16 步（刚起步、家里门口）、日常 60·20（平时过门厅、进电梯）、门口短程 72·12（只差几步到门口）、长廊 56·24（走廊一段、步数多）。每组带适用场景说明。

## 跨会话持久化

wx storage 键 `freezeStepCueV2`（会话记录、累计步数、所选节律）。记录可由本人清空。

## 权限

无。传感器与 wx storage 不需要权限声明；TTS 用宿主固定音色，永不设置 utterance 的 `lang`。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单击 | Enter | 执行当前焦点标签；提示页运行中焦点在「开始」时单击记步（无传感器记步路线），滑到「停下/返回」再单击则执行它们 |
| 上滑 / 下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 选节律页开始提示 |
| 头部下探→回正 | AbsoluteOrientationSensor pitch | 记一步 |
| 双击 | Backspace | 返回上一页（提示页同时停节拍器） |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认单击与点头。

## 错误码

现行代码没有接任何裸错误码。存储、播报、跳转的失败都静默吞掉，屏上与 `lastError` 都不留痕。这是 v2.0.0 以来的存量缺口，v2.1.0 界面重绘不触机制，原样写明待登记处裁决。

## 判定说明

精品线首批复查后 GO 裁定本 Agent 不合并：帕金森步态冻结是单一明确人群，与通用节律、健身计步合并会稀释本体。v2 原地加厚为三页加真实节拍器与记步接线，结算由 v1 的本人单点确认改为目标步数与时限双规则。生活辅助，不是医疗判断：不评估病情、不给治疗建议，「走起来了」只表示本次会话达到自设目标步数。

## 诚实边界

- 生活辅助，不是医疗判断。头晕、站不稳立刻停下扶稳（提示页常驻扶手与提示语）。
- 预览宿主无头部传感器：提示页如实显示「无传感器：单击记步」，步数靠单击推进；头部下探记步在预览中不可达，不硬造。超时结算需要等满时限（最短约 20 秒），预览短流程里通常只走到达标或手动停下。
- 记步的 pitch 阈值是生活节拍设置，未经真机校准验证；真机验证待完成。

## 预览截图

v2.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-freeze-step-cue-index.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-index.png)
![preview-freeze-step-cue-cue.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-cue.png)
![preview-freeze-step-cue-cue-s2.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-cue-s2.png)
![preview-freeze-step-cue-record.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-record.png)

## 提审资料

### Feature Description

A rhythm aid for gait freezing at doorways and lift entrances: four rhythm sets (50-72 BPM, 12-24 step targets) carved as tick groups into a drawn threshold, a cue page where the target steps are a trail of footprints toward the light beyond the door, lit one by one as you walk, with TTS counting and steps counted from head pitch dips on the orientation sensor (temple tap, honestly labelled, when no sensor exists). Honest settlement - target reached means walking, time limit means hold on and rest. Sessions persist. A life aid, not a medical judgement.

### Opening Message

**迈不开步的时候，先选一组节律。** 跟着脚印和拍子，一步，一步。走不起来，就先扶稳休息，不着急。

### Preview Media

[preview-freeze-step-cue-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/freeze-step-cue/preview-freeze-step-cue-video.mp4)
![preview-freeze-step-cue-index.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-index.png)
![preview-freeze-step-cue-cue-s2.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-cue-s2.png)
![preview-freeze-step-cue-record.png](../../screenshots/freeze-step-cue/preview-freeze-step-cue-record.png)

### Change Log

#### Build 2.1.0

- Features added: 绘制版门槛与脚印界面（三页 canvas：门槛刻度选节律、脚印串提示、脚印小径记录）；机制绘制图 proposal-freeze-step-cue-drawn.png；15 秒预览视频重录；keyup 配对账本（模拟器滑动只移焦点、长按不二次执行；提示页运行中单击记步的无传感器路线保留）
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、传感器接线、存储键、权限与 v2.0.0 一致；错误码未接的存量缺口原样写明）

#### Build 2.0.0

- Features added: 精品线合并重做裁定下的原地加厚——三页结构（节律选择/提示进行/会话记录）；节律内容集 4 组；节拍器与节律线实装；头部 pitch 记步接线（无传感器时单击记步并明示）；达标/超时/手动停下三种如实结算；会话跨会话持久化。
- Improvements: 结算规则由 v1 的本人单点确认，改为目标步数与时限双规则。
- Fixes: 废弃 v1 单页演示状态机形态。

#### Build 1.0.0

- Features added: 首版（单页节律提示，已由 v2 取代，记录保留备查）。

## 设备测试信息

| 项 | 值 |
|---|---|
| Studio name | Freeze Step Cue（待导入后回填） |
| Version / Build | 2.1.0 |
| App Category | Life（待导入时确认） |
| Intent Description | 步态冻结时用节律线和拍子一步一拍走起来 |
| Agent ID | 待导入后回填 |
| 状态 | 未真机验证、未提审 |
