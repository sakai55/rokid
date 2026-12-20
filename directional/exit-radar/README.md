# exit-radar — 出口雷达（Rokid 眼镜 AIUI Agent）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-exit-radar
```

**AIX 直接下载**（最新版）：[exit-radar.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/exit-radar.aix)

**Icon**（Studio Basic Information 上传，1:1，Spatial Joy 真彩版（五件各自设计））：[icons/exit-radar.png](https://raw.githubusercontent.com/sakai55/rokid/main/icons/exit-radar.png)


50 个「指向性生活问题」Agent 的第 DI10 个。入住陌生酒店、走进
陌生办公楼时，几乎没人会留意紧急出口在哪——真出事时在烟雾和
慌乱里现找就晚了。本 Agent 让你在到达时就把这件事做掉：慢慢
环视一周，每看到一个出口标志，看着它点一下 MARK，眼镜把
「这个出口的方向 = 你当时的头部朝向」存下来。之后点一下
GUIDE，它按角度差找出离你当前朝向最近的已登记出口，用极坐标环视图（出口按登记方位落在环上、
视线扇区随头转动）告诉你往哪边转；转到正对出口（±15°）时自动中文朗读播报，
不用低头读屏。

> ⚠️ **安全定位（先读）**：本 Agent 是**备灾记忆辅助**，不是
> 逃生导航。登记的朝向是你登记时所站位置相对的方向——你换了
> 房间、下了楼层，几何关系就变了。**真实紧急情况下，必须服从
> 建筑自身的出口标志、疏散广播与报警，立刻撤离，不要低头
> 依赖本 Agent。** 平时演练、入住时核对出口位置，才是它的用途。

## 预览截图
![极坐标环视图（策划案绘制图）：出口按登记方位落在环上，视线扇区随头转动，最近出口高亮](../../screenshots/exit-radar/proposal-polar-cover.png)

## 为什么做它 — 十秒环视，换一次不用现找

出口信息是「平时无感、出事救命」的那类信息。入住陌生酒店、走进陌生办公楼，几乎没人会留意紧急出口在哪；真出事时在烟雾和慌乱里现找，就晚了。这件作品把事情提前到到达的那一刻：慢慢环视一周，每看到一个出口标志就看着它登记，出口方位被绑在你的朝向记忆里。之后一瞥就知道往哪边转——相对于你，永远不相对于地图。

- **手机**：室内没定位，地图也不知道出口在哪；更关键的是，它不知道你面朝哪儿，登记不了「我看向的那个方向」。
- **手表**：能震动提醒，记不下方向，也指不了路。
- **耳机**：能播报「左后方」，但那句话的方向基准——你的朝向——它测不到。
- **眼镜**：看向哪里，头朝向就是一个可记录的方向。登记与指引共用同一条视线轴，这是只有戴在视线轴上的设备才做得到的事。

（Spatial Joy 2026 五件之一，动词是 REGISTER：朝向做记忆。）



截图统一存放于仓库根目录 `screenshots/exit-radar/`。以下为 v1.2.0
极坐标环视图的本地预览渲染（480×352 眼镜画布，2× 出图），不是
效果图。预览主机无方向传感器，初始态如实显示 `SRC NONE` 与
E7001；登记/引导流程走 Agent 自带的 DEMO 模拟朝向（屏上标注
DEMO），不伪造真机数据。15 秒全流程视频（脚本驱动走查，非静态
拼图）：[preview-exit-radar-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/exit-radar/preview-exit-radar-video.mp4)

![01 初始空状态：无朝向 E7001 SRC NONE，环视图无出口](../../screenshots/exit-radar/preview-exit-radar-01-initial-empty.png)

![02 无朝向点 MARK：拒绝登记 E7001，绝不编造角度](../../screenshots/exit-radar/preview-exit-radar-02-mark-refused-e7001.png)

![03 GUIDE：DEMO 登记 3 出口，朝向 0°，最近出口 40° TURN 40°](../../screenshots/exit-radar/preview-exit-radar-03-guide-nearest.png)

![04 GUIDE：朝向 45°，EXIT AHEAD 高亮并自动朗读播报（页脚 TTS auto）](../../screenshots/exit-radar/preview-exit-radar-04-guide-exit-ahead.png)

![05 MARK：已登记 3 出口，视线扇区与 90° 处待登记幽灵出口](../../screenshots/exit-radar/preview-exit-radar-05-mark-ghost.png)

![06 MARK：90° 登记完成（4/6），标签轮换到楼梯间](../../screenshots/exit-radar/preview-exit-radar-06-mark-after-register.png)

![07 PHOTO：预览主机无相机，失败如实报 E1009 裸码](../../screenshots/exit-radar/preview-exit-radar-07-photo-fail.png)

![08 GUIDE：朝向 135°，转 35° 指向楼梯间 170°](../../screenshots/exit-radar/preview-exit-radar-08-guide-turn.png)

![09 SPEAK：中文朗读最近出口句（页脚 TTS 全文）](../../screenshots/exit-radar/preview-exit-radar-09-speak.png)

![10 CLEAR 后空状态：登记清空、退出 DEMO、回到传感器朝向](../../screenshots/exit-radar/preview-exit-radar-10-cleared-empty.png)

## 解决的问题

出口信息是「平时无感、出事救命」的那类信息：酒店走廊拐两弯、
办公楼第一次去开会，没人会专门记出口在哪。手机地图帮不上忙
（室内没定位、也不知道出口）。本 Agent 利用眼镜独有的能力：
你看向哪里，你的头朝向就是一个可记录的方向——入住时花十秒
环视登记，出口方位就被「绑」在你的朝向记忆里。

## 指向性设计（为什么必须用眼镜）

- **到达环视 = 把出口标志绑在头部朝向（核心）**：登记那一刻，
  `AbsoluteOrientationSensor` 四元数 yaw 读到的头部朝向，
  就是「从我站的地方看向这个出口」的方向。和标签
  （安全出口 / 楼梯间 / 消防通道 / 大堂方向）、时间一起存进
  一条记录（wx 同步存储 `exitRadar`，最多 6 条）。手机放口袋
  里记不了「我看向哪」。
- **指引 = 相对当前朝向的最近出口**：GUIDE 对每条记录算
  相对角 = 出口朝向 − 当前头部朝向（归一化 −180°…180°），
  取 |相对角| 最小者。显示 8 向箭头与
  「NEAREST EXIT: LEFT-BACK 130° — 楼梯间」，外加登记详情行
  「NEAREST: 楼梯间 · reg 170° · 时间」；|相对角| ≤ 15° 高亮
  **EXIT AHEAD — look for the green sign**。永远不报东南西北，
  只报相对你的左/右/前/后。
- **耳朵收结果**：GUIDE 中转头进入 EXIT AHEAD 区（|相对角|
  ≤ 15°）时自动朗读一次（8 秒冷却、不重复轰炸），SPEAK 随时
  手动朗读；句子由实时计算值生成：
  「最近的出口在你左后方 130 度，是楼梯间。转身找绿色标志。」
  或正前方时「最近的出口就在你正前方，是安全出口。往前走，
  找绿色标志。」紧急感之下不用盯屏幕读字。
- **不认标志、不编朝向（诚实边界）**：运行时没有 OCR、没有
  图像分类——出口是你亲眼看着标志登记的，PHOTO 只是用
  `ImageCapture.takePhoto({mode:'telephoto'})` 长焦拍一张标志
  照片当视觉记录（标注 record only）。朝向来源如实标注
  `SENSOR / DEMO / NONE`；无传感器时 MARK 直接拒绝，
  绝不编造一个角度（同 DI07 的规则）。

## 功能流程

1. 到达新地方：LABEL 选标签，慢慢转头环视，每看到一个出口
   标志，看着它点 MARK（或头部稳定时点头、按 Enter）→ 登记
   「标签 · 朝向 · 时间」；顺手点 PHOTO 给标志拍一张长焦
   照片留记录
2. 想核对时：点 GUIDE（或 MODE 切过去），转头——箭头实时
   指向角度上最近的出口，正对时亮 EXIT AHEAD；点 SPEAK
   听中文播报
3. 换地方了：CLEAR 清空旧登记并回到 MARK（若在 DEMO 中，
   同时退出 DEMO、回到传感器朝向），到新地方重新环视登记
   （朝向只对登记时站的位置成立，见文首安全定位）
4. DEMO 仿真：点 DEMO 在 40° / 170° / 300° 登记 3 个标注
   DEMO 的出口（安全出口 / 楼梯间 / 消防通道）并切到 GUIDE；
   之后每点一次 DEMO 当前朝向 +45°，最近出口随之改变；
   朝向 45° 时 40° 的出口相对角 −5°，进入 EXIT AHEAD
   高亮态

## 界面（v1.2.0 极坐标环视图）

单页 canvas 绘制（480×352、单色绿、最亮 #7dff9e）：同心环 +
方位刻度（0° 上、顺时针）为底，视线扇区（±26°）与扫掠线随
头部朝向转动，中心是你；已登记出口以出口人形标记落在环上其
登记方位处。MARK 态扇区内有虚线幽灵出口，标出「下一次 MARK
落点」，右侧读数区画当前标签的大出口人形；GUIDE 态最近出口
高亮加圈，虚线射线 + 转向弧从当前朝向画到该出口，右侧大箭头
按相对角旋转并报 TURN 度数 / EXIT AHEAD。下方六个出口槽位
随登记逐个点亮（不是列表）。无朝向时扇区消失、环变虚线并
显示 E7001 SRC NONE，不画假方向。当前模式按钮（MARK/GUIDE）
高亮，实心绿按钮是当前手势焦点，画布右下角钉版本号 v1.2.1。

## 手势映射

八个按钮带可见焦点环（实心绿 = 当前焦点，初始在 MARK），
全部功能不用触摸按钮就能走到：

- 上/下滑（ArrowUp/Down）：移动焦点环（MODE → LABEL → MARK →
  GUIDE → PHOTO → DEMO → SPEAK → CLEAR 循环）
- 单指单击（Enter）：执行当前焦点按钮（焦点在 DEMO 时即进
  DEMO 仿真；焦点在 MARK/GUIDE 时即登记/引导）
- 点头（头部稳定时）：MARK 态 = MARK 登记；GUIDE 态 = SPEAK
  朗读（核心动作的快捷方式，不看焦点）
- 双击（Backspace）：返回（宿主处理关闭）
- 转头：视线扇区与 GUIDE 最近出口实时跟随朝向，转到正对出口
  自动朗读播报
- 按钮点按（bindtap）：与焦点执行等价，点哪个焦点跟到哪个

**模拟器说明（key-probe 实测，2026-12-20）**：宿主每个镜腿
手势前先送一对 `GlobalHook` keydown/keyup——滑动 =
GlobalHook 对 + Arrow 对，单击 = GlobalHook 对 + Enter 对，
双击 = GlobalHook 对 + Backspace 对；无朝向时 E7001 属预期。
v1.2.1 起 `GlobalHook` 显式忽略（不执行、不记账），未知
code 一律忽略，执行只认 Enter 单击/点头——此前 GlobalHook
与 Enter 等同，滑动会先执行当前焦点（如 MARK 被 E7001 拒绝）
再移焦点，只是被拒绝态掩盖。本页 keydown 与 keyup 同时监听
并做配对去重，一次手势只动作一次，滑动移焦点能走到 DEMO、
Enter 执行，真机不双触发。

## 错误码

本台用到：E7001（朝向传感器不可用/无朝向，MARK 拒绝登记）、
E1001（相机打开失败）、E1009（拍照失败）、E3005（播报失败）、
E5001（记录保存失败）、E5002（记录读取失败）、E2002（画布
创建/绘制失败）。屏显与日志只用裸码，原文只进 EVT 行附带诊断。

## 权限

| 权限 | 用途 |
|---|---|
| CAMERA | PHOTO 长焦拍摄出口标志照片作视觉记录（仅用户点击时启动，不做任何识别） |

朝向传感器不需要额外权限声明；本 Agent 不用定位、不开麦克风。

## 打包与预览

```bash
cd ~/workspace/rokid/git-rokid/directional/exit-radar
~/tools/bin/aix check .
~/tools/bin/aix pack . -o ../../aix/exit-radar.aix
~/tools/bin/aix preview . --html-out /tmp/er-preview.html
```

本地预览截图走 `~/workspace/preview-tools/www-exit-radar/`（Ink
0.22 本地运行时，preview.html 的运行时地址改指本地 `/ink/index.js`）
+ puppeteer，端口 8912；流程 = 初始空状态 → MARK 被拒 E7001 →
DEMO（GUIDE TURN 40°）→ DEMO（EXIT AHEAD 自动播报）→ DEMO 90°
+ MODE（MARK 幽灵落点）→ MARK + LABEL → PHOTO 失败 E1009 →
GUIDE + DEMO 135°（TURN 35°）→ SPEAK → CLEAR 空状态，共 10 张；
15 秒视频同流程脚本驱动录制。按钮 canvas 坐标：行一 y≈287
（MODE 66 / LABEL 177 / MARK 288 / GUIDE 400），行二 y≈315
（PHOTO 66 / DEMO 177 / SPEAK 288 / CLEAR 400）。

## 真机测试（海外版 · 云端下发 · Path 1）

1. 推到 GitHub 后，Global AIUI Studio（aiui-global.rokid.com，en-US）用
   分支导入：`https://github.com/sakai55/rokid/tree/agent-exit-radar`
   （该分支根目录即本 Agent 文件）
2. Studio 的 **Device Debug** 页签填 Basic Information，在 AIX Packaging
   点 **Repackage and Save**，确认顶部出现绿色
   **● Debug version ready — Ready for device debugging**
3. **Hi Rokid**（海外版 `com.rokid.sprite.global.aiapp`，不是国内版
   Rokid Ai App）→ 设置 → 开发者选项 → AIUI → 更新眼镜资源包，
   等「智能体资源包下载成功」
4. 对眼镜说「乐奇，打开 exit-radar」，入住酒店时环视一周逐个
   登记出口，再走回房间点 GUIDE 核对最近出口方向

## 真机测试信息（Global AIUI Studio · Device Debug）

| 项目 | 值 |
|---|---|
| Agent Name（Studio） | Exit Radar（导入后是同名 Draft「sakai55/rokid」，须改名为 Exit Radar，≤20 字符；待回填确认） |
| Version（Build） | 1.2.1（待导入后回填 Build 号） |
| App Category | 待导入后回填（建议选工具/实用类，以 Studio 实际类目为准） |
| Intent Description | Register exit signs by head heading on arrival; GUIDE points to the nearest registered exit.（待回填确认） |
| Agent ID | 待导入后回填 |
| AIX Package Size | 25.70 KB（本地打包 `aix/exit-radar.aix` v1.2.1） |
| 状态 | 本地完成到可提审（提审资料齐，见下），待 GO 真机测试后导入 Studio 提审 |
| Studio | aiui-global.rokid.com（en-US） |
| 下发方式 | 云端下发 → Hi Rokid（海外版）更新眼镜资源包 |

## 验证情况

**已验证**

- 静态检查：app.json / package.json JSON 解析通过；`<script def>` JSON
  解析通过；`<script setup>` 与 app.js 提取后 `node --check` 语法通过；
  全目录 grep 无 `Page(` / `App(` / `Widget(` / `workers:` 残留。
- 最近出口数学：用 Node 对同一套相对角公式独立核算——演示出口
  40° / 170° / 300° 在朝向 0° 时最近为 40° 出口（相对角 +40°，
  RIGHT-FRONT，箭头 ↗）；朝向 45° 时相对角 −5°，正确进入
  EXIT AHEAD；任务书示例（出口 170°、当前 300°）相对角 −130°，
  LEFT-BACK，与界面文案一致；跨 0° 缠绕（出口 350°、朝向 10°）
  相对角 −20°，正确。
- 打包：`aix pack` 成功（大小见上表）；`aix list` 核对包内含
  AGENTS.md、app.js、app.json、package.json、README.md、
  pages/index/index.ink（artifacts/ 已被 .aixignore 排除）。
- 预览渲染（v1.2.0）：aix preview + 本地 Ink 0.22 + puppeteer
  （端口 8912）全流程截图 10 张（见预览截图节）：初始空状态
  E7001 SRC NONE、MARK 被拒、GUIDE TURN 40°、EXIT AHEAD 自动
  播报、MARK 幽灵落点、登记后 4/6、PHOTO 失败 E1009、GUIDE
  TURN 35°、SPEAK、CLEAR 退出 DEMO，逐张读图核对两遍（修掉
  长状态文案挤换行移位、版本号重叠、失败行顶移按钮等问题）。
  预览无传感器，流程走 DEMO 模拟朝向并在屏上标注 DEMO。
- 15 秒视频：同流程脚本驱动录制 `screenshots/exit-radar/preview-exit-radar-video.mp4`，ffprobe 验证时长/尺寸（见提审资料）。
- `aix check` 0 诊断（无 AIX050，页 def title 与
  navigationBarTitleText 并存）；禁用 API 静态 grep 干净
  （无 Page(/App(/Widget(/window.open/localStorage/FileReader）。
- 按键焦点导航（本地预览实测）：keydown+keyup 配对按
  ArrowDown 三次焦点 MARK → GUIDE → PHOTO → DEMO（每对只走
  一步，去重成立），Enter 执行 DEMO 进 GUIDE TURN 40°；孤立
  keyup（模拟器滑动形态）同样移焦点。Studio Simulator 本体
  的 keyup-only 行为为 GO 实测输入，本机以等价事件形态验证。

**未验证**

- 真机 AbsoluteOrientationSensor 朝向精度/零点、头部稳定与
  点头触发——预览主机都没有，未测。
- 真机上「入住登记 → 走回房间 GUIDE 核对」的全流程，以及
  跨房间后朝向几何失效的实际程度——未实测；本 Agent 的定位
  是同一站位附近的核对与演练，不能替代建筑疏散图。
- PHOTO 长焦拍照在真机上的成像与字节数；**本 Agent 不做
  标志识别/OCR**，照片只是给用户眼睛看的视觉记录。
- TTS 中文播报在真机上的效果。

---

## 提审资料（Review Submission）

> Global AIUI Studio → Submit 页签的 Review Information 逐项对应下面四段，
> 提交时整段复制。每次提交前重新确认 Preview Media。
> **注意**：GitHub 分支导入后 Studio 里是同名 Draft
> （「sakai55/rokid」），**打包/提审前必须先在 Studio 改名为
> Exit Radar**，否则下发到眼镜与商店里都是仓库名。

### Feature Description

Exit Radar helps you learn a new place's exits before you need them. On arrival, look at each exit sign, pick a label (emergency exit, stairwell, fire passage, lobby) and tap MARK — the exit is stored bound to your head heading. Later, GUIDE finds the angularly nearest registered exit relative to where your head faces now, with a drawn polar ring, a turn arrow, and a spoken announcement when you face it. A preparedness aid: in a real emergency, follow the building's signs and alarms.

### Opening Message

Hi, I'm **Exit Radar** — let's learn this place's exits while all is calm.

On arrival, turn around slowly. Look at an **exit sign**, pick a **LABEL** and tap **MARK**: I store that exit *in the direction you face*. Later, tap **GUIDE** and turn your head — my **arrow** points to the *nearest registered exit*; face it and I **announce it aloud**. Changed rooms? **CLEAR** and register again. In a real emergency, follow the building's signs and alarms first.

### Preview Media

提交要求：3–5 个 JPG/PNG 图片或 MP4 视频，至少含 1 张图和 1 个视频，每次提交前重新确认。

- Image 1：`screenshots/exit-radar/preview-exit-radar-03-guide-nearest.png`（GUIDE TURN 40°，极坐标环视图）
- Image 2：`screenshots/exit-radar/preview-exit-radar-04-guide-exit-ahead.png`（EXIT AHEAD + 自动播报）
- Image 3：`screenshots/exit-radar/preview-exit-radar-05-mark-ghost.png`（MARK 幽灵落点环视登记）
- Image 4：`screenshots/exit-radar/preview-exit-radar-08-guide-turn.png`（GUIDE TURN 35° 转向）
- Video：[preview-exit-radar-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/exit-radar/preview-exit-radar-video.mp4)（15 秒，脚本驱动全流程走查：MARK 被拒 → DEMO 登记 → GUIDE 转向 → EXIT AHEAD 自动播报 → 环视登记 → SPEAK → CLEAR；本地预览渲染，DEMO 朝向屏上标注）
- Icon：[icons/exit-radar.png](https://raw.githubusercontent.com/sakai55/rokid/main/icons/exit-radar.png)（1024×1024，Basic Information 上传）
- 状态：齐（4 图 + 1 视频 = 5 个，本地预览素材；真机录屏待真机轮后可替换）

### Change Log

#### Build 1.2.1

**Features added**

- None.

**Improvements**

- None.

**Fixes**

- Swipe no longer executes the focused button first: key-probe measured in the Studio Simulator (2026-12-20) that every Temple gesture is prefixed with a GlobalHook keydown/keyup pair (swipe = GlobalHook pair + Arrow pair, tap = GlobalHook pair + Enter pair). This agent treated GlobalHook as Enter, so a swipe fired the focused action (e.g. MARK, refused with E7001) before moving focus - masked by the refusal state. GlobalHook is now explicitly ignored (never executed, never ledgered), unknown codes are ignored, and execution is Enter / nod only. Swipe only moves focus, tap executes exactly once, DEMO is reachable and CLEAR exits it.

#### Build 1.2.0

**Features added**

- Hands-free turn announcement: in GUIDE, turning into the EXIT AHEAD zone (within 15 degrees of the nearest registered exit) speaks the nearest-exit sentence aloud once (8-second cooldown); SPEAK still repeats it on demand.
- Gesture-complete focus navigation: swipe up/down moves a visible focus ring across all eight buttons and Enter activates the focused one (nod remains the MARK/SPEAK shortcut), so every function — including DEMO — is reachable without touch. Key handling listens to both keydown and keyup with pair dedup: the Studio Simulator sends swipe as keyup only and bindtap does not fire there, while a real device sends keydown+keyup pairs that must execute exactly once.
- CLEAR now also exits DEMO simulation and returns to the real heading sensor and MARK mode, so a new place starts clean.

**Improvements**

- Current-mode button (MARK/GUIDE) highlights; version stamp v1.2.0 on the ring view; long status lines shortened so the header never wraps and shifts the layout.
- Storage/canvas/photo failures surface as bare codes on screen (E5001/E5002/E2002/E1009) instead of raw error text or silence.

**Fixes**

- Photo failure showed raw error text instead of E1009; heading 359.6 degrees could register as 360; DEMO could silently drop a real registered exit when storage was full (now refused with an explanation); stopping the camera stream corrupted the sweep timer state.


#### Build 1.1.0

**Features added**

- Polar ring view replaces the box-and-list interface: concentric rings with bearing ticks, a sight sector with sweep line that follows your head heading, registered exits drawn as running-man glyphs on the ring at their registered bearings, a dashed ghost glyph in MARK showing where the next MARK lands, and in GUIDE a dashed ray plus turn arc to the highlighted nearest exit with a large rotated turn arrow (TURN degrees / EXIT AHEAD). Six exit slots light up as exits are registered. Same registration/guidance logic, storage, photo record and speech as 1.0.0.
- Bare error codes on screen: E7001 heading unavailable (MARK refuses), E1001/E1009 camera/photo, E3005 speech, E5001/E5002 storage, E2002 canvas.

**Improvements**

- Page def carries both title and navigationBarTitleText (aix check clean, no AIX050); buttons regrouped into two rows of four under the drawn view.

**Fixes**

- None.

#### Build 1.0.0

**Features added**

- Arrival scan registration: look at an exit sign, cycle a label (emergency exit / stairwell / fire passage / lobby direction) and MARK it — the exit is stored bound to your current head heading (orientation-sensor yaw, source honestly labeled SENSOR / DEMO / NONE; MARK refuses when no heading exists instead of inventing one), persisted on-device in wx storage (key exitRadar, up to 6 exits).
- GUIDE nearest-exit guidance: for every registered exit the relative angle to your current head heading is computed and the angularly nearest one is shown with an 8-way arrow and a "NEAREST EXIT: LEFT-BACK 130° — stairwell" line plus registration details; within 15 degrees an EXIT AHEAD highlight tells you to look for the green sign; SPEAK reads the nearest-exit sentence in Chinese from live values.
- Telephoto sign photo record (PHOTO) via ImageCapture telephoto mode with wx camera fallback, clearly labeled record-only with no sign-recognition claim; DEMO registers three labeled exits at 40 / 170 / 300 degrees, enters GUIDE, and steps the simulated heading +45 degrees per tap so the nearest-exit choice — including the EXIT AHEAD state — can be previewed end to end.

**Improvements**

- None (initial release).

**Fixes**

- None (initial release).
