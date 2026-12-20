# 看向代说

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-say-by-looking
```

**AIX 直接下载**（最新版）：[say-by-looking.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/say-by-looking.aix)

CC16 · 路缘坡（CC）。失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来。v1.2.2 在 v1.2.1 基础上只给记录页开手势入口：选场景页焦点环末尾加「看记录」扇区，滑动可达、Enter/点头进入（此前只能靠屏上 bindtap「看记录」按钮，模拟器与真机手势都无路可达）；选场景→选句主流程与点头代说语义不变。沿用 v1.1.0 的视线扇区绘制界面：眼部原点在左下，视线锥扇形展开指向右侧场景/候选句，选中扇区高亮，点头确认时扇区收束成一束并发出声波（已代说）。

## 预览截图
## 为什么做它 — 眼睛是他们最自由的器官

中风之后、喉部手术之后，或某一天话就是说不出来的时候，人通常靠手机打字或写字板沟通。两种都管用，代价是同一件东西：对话本身。低头、盯着按键，对方看着你的头顶等，然后读一块举过来的屏幕。句子准备好时，它所属的那个瞬间已经过去了。失去的不是信息，是眼神接触——那个说「我在跟你说话」的普通信号。

- **手机**：两张脸之间隔一块屏幕。打字慢，整个过程视线都离开对方。
- **手表**：同样的低头，屏幕更小，手腕还要抬起来。姿势没有任何改变。
- **耳机**：为语音进、语音出而生——它要的正是缺失的那个东西，也没给眼睛任何可选择之物。
- **眼镜**：显示屏就在眼睛所在之处。候选句出现在视线里，确认的点头正是人们说「好」的那个手势，声音朝着脸所指的方向离开。

![视线扇区图：眼部原点在左下，扇区指向右侧场景与四句候选，选中高亮，点头收束成束并发出声波](../../screenshots/say-by-looking/proposal-gaze-sector.png)

**看向即说话。** 这是本作的指向性：不是罗盘方位，而是对话中一张脸的方向。眼睛和头做社交的工作——保持对方的目光、把声音指向他；手指只在镜腿上滑动，在四句之间移动标记。句子以语音到达，在对话的距离上，而眼神接触始终保持。（Spatial Joy 2026 五件之一，动词是 FACE：朝向做称呼。）



![preview-say-by-looking-index.png](../../screenshots/say-by-looking/preview-say-by-looking-index.png)
![preview-say-by-looking-index-scene.png](../../screenshots/say-by-looking/preview-say-by-looking-index-scene.png)
![preview-say-by-looking-phrases.png](../../screenshots/say-by-looking/preview-say-by-looking-phrases.png)
![preview-say-by-looking-phrases-s2.png](../../screenshots/say-by-looking/preview-say-by-looking-phrases-s2.png)
![preview-say-by-looking-spoken.png](../../screenshots/say-by-looking/preview-say-by-looking-spoken.png)
![preview-say-by-looking-spoken-repeat.png](../../screenshots/say-by-looking/preview-say-by-looking-spoken-repeat.png)
![preview-say-by-looking-record.png](../../screenshots/say-by-looking/preview-say-by-looking-record.png)
![preview-say-by-looking-record-browse.png](../../screenshots/say-by-looking/preview-say-by-looking-record-browse.png)
![preview-say-by-looking-record-empty.png](../../screenshots/say-by-looking/preview-say-by-looking-record-empty.png)

## 方向构成

- 本 Agent 的方向构成：路缘坡（CC）。每个方向在场景里承担不可替代的一环，非功能拼盘。
- 一句话场景：失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来。

## 结构与功能

3 页，界面均为 canvas 绘制的视线扇区（单色绿、480×352），不是框+字列表：

- `pages/index/` 选场景：6个场景各一片扇区（买药/问路/点餐/买票/找厕所/求助，带线描小图），焦点环末尾另有一片「看记录」声波扇区（共7项，滑动循环可达，Enter/点头进记录页）；选中扇区高亮，虚线弧为视线扫掠。焦点停在「看记录」时不覆盖持久化的上次选中场景。
- `pages/phrases/` 选句代说：选中场景的4句固定候选各一片扇区；点头/主确认即 TTS 代说整句、扇区收束成一束+声波显示「已代说」，出声成功才记一条记录（播报失败显 E3005、不冒充已说）；同一句再点头是再说一遍、不重复记。
- `pages/record/` 代说记录：最近6条各一道声束扇区（选中一条高亮+声波，滑动/点头翻看），空记录为空扇区；总数在信息行。记录只在本机翻看，不外放播报。

内容集计数：场景6个；候选句24句（6×4）；代说记录按实际条数计（上限100条，超出丢最旧）。跨会话持久化：存储键 `sayByLookingV1`（选中场景、代说记录数组、`lastError`）；重进时恢复上次选中场景。共用绘制/存储/TTS/错误处理在 `lib.js`。除代说整句外，本 Agent 不发出任何声音：选场景、翻记录都不外放。

## 手势映射

| 手势（镜腿触控板） | 键事件 | 在本 Agent 中的作用 |
|---|---|---|
| 上滑 / 下滑 | ArrowUp / ArrowDown | 切换扇区（选场景页在6个场景+「看记录」共7项间循环；选句页切换候选句；记录页翻记录） |
| 点头（头稳时） | `onHeadGesture('nod')` | 主确认：选场景页焦点在场景时进入选句、焦点在「看记录」时进入记录页；选句页代说选中句；记录页翻到下一条 |
| 单击 | Enter | 主确认（等价点头，含焦点在「看记录」时进记录页） |
| 双击 | Backspace | 返回上一页（子页） |

屏上标签（选句代说/看记录/上一个/下一个/返回/替我说这句/上一条/下一条）为非交互提示（v1.2.4 起为 view、无 button/bindtap），不可点按；滑动只移扇区/句子、不执行主动作，执行只认 Enter 单击/点头，未点头不发声。按键信号读 `event.code`（回退 `event.key`）。

Simulator 兼容（v1.2.1，模拟器实测）：Global Studio Simulator 滑动只送 keyup（`KEY up code=ArrowDown`）不送 keydown、bindtap 不触发，Temple 单击 Enter 通。故三页按键同时监听 keydown 与 keyup，靠 `lib.js` 的 `keyOnce` 去重：keydown 处理并记账，配对的 keyup 一律吞掉、不设时间窗（v1.2.3 修复长按超窗松开误代说；账本跨页共享，Enter 跳页后落在新页的 keyup 不会误触发主确认/误代说；长按重复 keydown 不执行）；无配对 keydown 的 keyup 照常处理，模拟器滑动可移焦点走通选场景→选句全流程，v1.2.2 起滑动到焦点环末项「看记录」再 Enter 亦可进记录页（记录页内同走此按键路径）。真机 keydown+keyup 成对到达只处理一次，行为与 v1.2.0 一致，不回归；快速连滑逐次生效。v1.2.4 修复 Simulator 滑动误执行：此前页面 button 为宿主可聚焦元素，宿主默认导航/激活在滑动 keyup 后激活聚焦按钮，与页面 Arrow 处理叠加，滑动移场景/句子同时进入选句/记录并触发 TTS；现三页标签改非交互 view、onKeyUp 首行 preventDefault（对齐 exit-radar），滑动只移焦点。v1.2.5 定案（key-probe Studio 原文 2026-12-20）：每手势前宿主先送 GlobalHook keydown/keyup 对——滑动=GlobalHook 对+Arrow 对，单击=GlobalHook 对+Enter 对，双击=GlobalHook 对+Backspace 对，无 nod、无 TAP；此前 GlobalHook 与 Enter 同账，滑动的 GlobalHook keydown 先执行主动作（v1.2.4 的 button 激活假设被证伪）。现显式忽略 GlobalHook（不记账），未知 code 一律忽略，执行只认 Enter 单击/点头。

## 权限

无权限申请（`app.json` 的 `permissions` 为空数组）。逐项说明：相机零调用，不需要 CAMERA；不录音、不做语音识别，不需要 RECORD_AUDIO；不定位，不需要 GEOLOCATION；不读写媒体库。代说用宿主 TTS（固定音色，不设 utterance 的 `lang`），点头手势与镜腿按键是宿主输入，均不需要清单权限。记录只存本机 Agent 私有存储，不上传。

## 诚实边界

- 「看向」指面对对方：眼镜无眼动追踪，本 Agent 不假装有。选择靠镜腿滑动（视野内移动扇区），确认靠点头（单击等价）。
- 候选句是内置定型句，不是现场生成的语言；不声称理解场景或识别眼前的物品。
- 代说只在本人点头/主确认后才出声；对方是否听清以实际为准。
- 生活辅助用途，不替代医疗诊断与治疗建议。
- 未真机验证：点头确认、TTS 可听性、滑动手感待真机一轮。
- 策划案写 v1.1.0「无演示视频」是提交当时的状态；现已有 15 秒 preview 走查视频（见提审资料），它是本机 preview 录制、不是真机录屏，真机视频仍待录。

## 错误码

失败时眼镜屏显裸码、最近一次错误写入持久数据的 `lastError`（含码、本台 slug、版本与原文）。本台可能出现的码：

- `E5001` 记录保存失败（存储写入抛错）
- `E3005` 播报失败（TTS 不可用或 speak 抛错；此时不记记录、不显「已代说」）
- `E8001` 页面切换失败（navigateTo/navigateBack 抛错）
- `E2002` 画布创建/绘制失败（v1.1.0 新增扇区绘制）

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名 | 待回填 |
| Version | 1.2.5 |
| App Category | 待回填 |
| Intent Description | 待回填 |
| Agent ID | 待回填 |
| 状态 | 未真机验证 |

## 提审资料 (Review Submission)

App 名称（≤20 字）：看向代说

Studio 改名提醒：从 GitHub 导入后 Draft 名统一为 `sakai55/rokid`，多个同名 Draft 无法区分；导入后须立即在 Studio 内改名为 **Say by Looking** 再打包/提审，避免拿错 Draft。

Icon：`icons/say-by-looking.png`（1024×1024，Spatial Joy 真彩版（五件各自设计），Basic Information 上传用）

Feature Description (452/500 chars): Say by looking: for people who cannot speak in the moment. Face the person in front of you; the gaze sector fans out from your eye to four fixed phrases, a temple swipe moves the highlighted sector, and one nod narrows it to a beam as the glasses speak the sentence aloud. Six everyday scenes (pharmacy, directions, ordering, tickets, restroom, help), 24 fixed phrases, on-device records. Nothing is spoken until you confirm. No camera, no permissions.

Opening Message (62/500 chars): 说不出来的时候，看向对方、选一句、点一下头，眼镜替你说出来。六个日常场景、每场四句定型话，滑动选、点头说，说过的话记在本机。

Preview Media（提审选 5 个：4 图 + 1 视频，均在仓库 `screenshots/say-by-looking/`）:

1. `preview-say-by-looking-index.png` — 选场景：六个场景扇区
2. `preview-say-by-looking-phrases-s2.png` — 选句：选中「我对青霉素过敏。」
3. `preview-say-by-looking-spoken.png` — 点头后扇区收束成束 + 声波，已代说
4. `preview-say-by-looking-record.png` — 代说记录：两道声束
5. 视频（15.0 s，preview 走查录制，非真机录屏）：[preview-say-by-looking-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/say-by-looking/preview-say-by-looking-video.mp4)

其余截图（index-scene / phrases / spoken-repeat / record-empty / record-browse）为全流程留档，不进提审 5 个名额。正式赛事作品阶段另需眼镜自带录屏的真机视频，待真机一轮后录。

权限说明（提审逐项）：无权限申请。相机零调用（无 CAMERA）；不录音、无语音识别（无 RECORD_AUDIO）；不定位（无 GEOLOCATION）；不读写媒体库。TTS 为宿主固定音色，记录只存本机。

Change Log — Build 1.2.5:

- Features added: 无
- Improvements: 无
- Fixes: key-probe Studio 原文定案滑动误执行根因——每手势前宿主送 GlobalHook 对，滑动=GlobalHook 对+Arrow 对；此前 GlobalHook 与 Enter 同账，滑动先执行主动作进选句/误代说。现显式忽略 GlobalHook（不记账、不执行），未知 code 一律忽略；滑动只移扇区/句子，单击执行一次，双击返回一层

Change Log — Build 1.2.4:

- Features added: 无
- Improvements: 三页屏上标签改非交互 view（保留 class 与文字、删除 bindtap），onKeyUp 首行 preventDefault 对齐 exit-radar；package.json 版本与 lib.js/README 对齐 1.2.4
- Fixes: Studio Simulator Temple 滑动（ArrowUp/Down keyup）误执行主动作——页面 button 为宿主可聚焦元素，宿主默认导航/激活在 keyup 后激活聚焦按钮的 bindtap，与页面 Arrow 处理叠加，滑动移场景/句子同时进入选句/记录并触发 TTS；现滑动只移扇区/句子，执行只认 Enter 单击/点头，未点头不发声语义不变

Change Log — Build 1.2.3:

- Features added: 无
- Improvements: 按键去重改配对账本——keydown 记账、配对 keyup 一律吞掉（取消 800ms 时间窗），长按重复 keydown 只刷新账本不执行；账本 5s 无 keyup 视为 keyup 丢失
- Fixes: 选场景页长按 Enter 超过 800ms 松开时，keyup 曾被当新确认在选句页误代说并记记录（2026-12-20 功能点审计实跑复现），与「未点头不发声」冲突；现长按松开不触发代说，模拟器 keyup-only 与快速连滑不受影响

Change Log — Build 1.2.2:

- Features added: 选场景页焦点环加入「看记录」项（7项循环：6场景+看记录声波扇区），滑动可达、Enter/点头进入记录页
- Improvements: 场景扇区行距收紧容纳第7项；焦点停在「看记录」时不覆盖持久化的上次选中场景；声波绘制支持暗色（未选中态）
- Fixes: 记录页此前只能靠屏上 bindtap「看记录」按钮进入，Global Studio Simulator（bindtap 不触发）与真机手势均无路可达；现手势可达，选场景→选句主流程与点头代说语义不变

Change Log — Build 1.2.1:

- Features added: 无
- Improvements: 按键双监听 keydown+keyup 并以 lib.keyOnce 去重（800ms 配对窗口、跨页共享账本、GlobalHook 与 Enter 同账）；README 注明 Simulator 兼容与 Studio 导入后改名 Say by Looking
- Fixes: Global Studio Simulator 滑动只送 keyup 不送 keydown、bindtap 不触发，此前无法移焦点；现模拟器滑动可走通全流程，真机 down+up 成对只处理一次、不回归

Change Log — Build 1.2.0:

- Features added: 记录页滑动/点头翻看（选中声束高亮）；同一句再点头再说一遍且不重复记；重进恢复上次选中场景；15 秒 preview 演示视频与全流程截图更新；icon 换 Spatial Joy 真彩版
- Improvements: 页面格式迁到现行 `<page>` 结构（aix check 0 诊断，旧 `<template>` 格式报 AIX015）；按键信号改读 `event.code`；记录上限 100 条；记录带场景名
- Fixes: 播报失败不再冒充已代说（先出声成功才记记录，失败显 E3005）；去掉选场景/选句/记录页的外放播报按钮——除本人确认代说的整句外不发出任何声音

Change Log — Build 1.1.0:

- Features added: 视线扇区绘制界面（选场景/选句/记录三页 canvas 绘制：眼部原点、扇区高亮、点头收束+声波、场景线描小图）；已代说状态；记录页显示句文
- Improvements: 每页 def 补 navigationBarTitleText（aix check 无 AIX050）；共用逻辑收进 lib.js
- Fixes: 无（功能逻辑、句集、存储键、错误码裸码与 v1.0.0 一致）

Change Log — Build 1.0.0:

- Features added: 首个版本；失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来
- Improvements: 无（首个版本）
- Fixes: 无（首个版本）
