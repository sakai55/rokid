# sound-compass — 声源罗盘（Rokid 眼镜 AIUI Agent）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-sound-compass
```

**AIX 直接下载**（最新版）：[sound-compass.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/sound-compass.aix)


50 个「指向性生活问题」Agent 的第 DI16 个。声音发生了 — 水管在
响、水壶开了、手机在另一个房间响、有人在喊你 — 却分不清是从
哪个方向来的。本 Agent 用「转头电平扫描」解决：你慢慢转一圈，
眼镜把每个头部朝向上的响度记进方位桶，转完告诉你「刚才最响
的方向在你右后方」，你转回去找。

## 预览截图
![方位波纹图（策划案绘制图）：这台 Agent 的全部想法在一张图里——朝向是地址，响度按地址归档](../../screenshots/sound-compass/proposal-ripple-cover.png)

## 为什么做它 — 听觉先丢掉的，是方向

流水声、水壶鸣笛、另一个房间里响的手机、有人喊你的名字——声音发生了，却分不清从哪个方向来。方向是听觉最先丢失的东西：一只耳朵弱于另一只、听力下降、厨房抽油烟机、车站大厅、湿路上的车流，声音被登记了，它在哪一侧却没有。缺失的信息不是「是什么」，是「该往哪边转」。

四种设备都能听。只有一种知道你的头指向哪里，并能把答案放进你的视线里：

- **手机**：麦克风测得到响度，测不到你面朝哪儿——一串没有地址的响度。
- **手表**：同理，且要抬腕低头看。
- **耳机**：贴着耳朵，却不报告头的朝向，也没有地方画箭头。
- **眼镜**：麦克风管响度，头部朝向管地址。把「转头找声音」的本能变成一次可回看的扫描：声音停了，结果还在，箭头在视线里随头转动，面对峰值时亮起 AHEAD。

本作拒绝回答「那是什么声音」——没有语音识别、没有声音分类——只回答「你转这一圈里，哪个朝向最响」。（Spatial Joy 2026 五件之一，动词是 TURN TOWARD：朝向做扫描。）



截图统一存放于仓库根目录 `screenshots/sound-compass/`。

v1.2.0 界面是一张 canvas 绘制的**方位波纹图**（与策划案解说里
的图形一致）：佩戴者在方位环中心，响度按方向以波纹弧抵达，
扫描扇区随转头移动，结果态最响方向定格为波纹声源 + 转回箭头。
以下四张为本地预览渲染（预览主机无麦克风/朝向传感器，扫描
过程与结果走 DEMO 合成路径、如实标注，不伪造真机数据）：

![首页待机态（方位波纹图主视觉、朝向 SRC NONE 如实标注、常驻 COARSE 说明行）](../../screenshots/sound-compass/preview-sound-compass-index.png)

![错误态（预览主机无朝向传感器点 SCAN，如实拒绝并大字显示裸码 E7001，不编造方向）](../../screenshots/sound-compass/preview-sound-compass-error.png)

![DEMO 扫描中（扫描扇区随合成朝向转到 210°，已扫方位的响度波纹在环上累积，峰值簇在右下，44/72 桶）](../../screenshots/sound-compass/preview-sound-compass-scanning.png)

![DEMO 结果态（72/72 桶，峰值 142° 定格为波纹声源 + 指向箭头 + 转回弧，右侧 RIGHT-BACK 142° — turn around right 与 TOP3 电平条）](../../screenshots/sound-compass/preview-sound-compass-result.png)

## 解决的问题

辨别声源方向靠的是双耳和转头，人本来就会下意识转头找声音，
但响一声就没了的声音（手机响两声、水壶鸣笛一下）转完头也
来不及确认。手机更帮不上忙：它测不到你面朝哪儿。眼镜同时
有麦克风和头部朝向，于是可以把「转头找声音」变成一次可
回看的扫描：响度按朝向存下来，声音停了，结果还在。

## 指向性设计（为什么必须用眼镜）

- **转头扫描（SCAN 宪法）**：AIUI 运行时没有波束成形
  （beamforming）声源角度 API，本 Agent 绝不假装有。它用
  的是 PLAN 的 SCAN 法：头部朝向就是扫描的地址 — 麦克风
  只管响度，`AbsoluteOrientationSensor` 的 yaw 决定这份
  响度记在哪个方向上。两个传感器缺一不可，手机只有前者。
- **全向麦克风模式（MIC4）**：SCAN 用 `getUserMedia` 的
  `captureSource: 'microphone'` + `microphoneMode:
  'omnidirectional'` 开麦 — 4 麦阵列的全向模式均衡收各个
  方向的声音，不偏向佩戴者自己的声音，正适合测环境响度；
  流接 Web Audio `AnalyserNode`（只接分析器不接输出，
  防啸叫），每 100ms 算一次 RMS。模式被设备拒绝
  （OverconstrainedError）时回退默认麦克风并如实提示。
- **5° 方位桶 + 峰值指引**：20 秒扫描（或 STOP 提前结束）
  内，电平按朝向分进 72 个 5° 桶、每桶留最大值；结束时
  取最高桶为最响方向，相对你**当前**朝向算相对角，配转回
  弧、转身提示与 TOP3 电平条。你继续转头，相对角实时
  更新 — 转到 |相对角| ≤ 15° 时高亮「AHEAD」。
- **方位波纹图界面（v1.1.0 引入，v1.2.0 沿用）**：整屏是一张 canvas 绘制图，
  不是框加字。方位环刻度（0° 在上、顺时针）+ 距离环，中心
  是佩戴者头部图腾（鼻向 = 当前朝向、双耳点）；每个已扫桶
  按响度在对应方位画回波弧（越响越靠外、越亮、回波越多），
  扫描扇区（±15°）随转头移动、扇区内实时电平脉冲；结果态
  最响方向定格为波纹声源（四圈弧向佩戴者张开、呼吸脉动）+
  指向箭头 + 从当前朝向到峰值的转回弧。右侧注释栏随状态
  显示 TURN & LISTEN / 扫描电平与 72 桶覆盖环 / LOUDEST
  方向与 TOP3。单色绿（最亮 `#7dff9e`，无纯白），480×352。
- **耳朵确认**：SPEAK 用中文朗读结果，如「刚才最响的
  方向在你右后方，大约 142 度」；有结果时头部稳定点头
  也能触发朗读，不用腾手。

## 功能流程

1. 待机：方位波纹图 + 头部朝向与来源（SENSOR / DEMO / NONE）；
   常驻一行 COARSE 说明
2. SCAN：点 SCAN（或焦点在 SCAN 时按 Enter，默认焦点即 SCAN；
   滑动移焦点，见「手势映射」）→ 先查朝向：无朝向（SRC NONE）
   如实拒绝并说明原因；再查麦克风与 Web Audio，不可用
   FAIL 写明裸码 → 开麦扫描，慢慢转一圈（建议转满 360°），
   扫描扇区随头移动、波纹按方位累积，右侧显示剩余秒数、
   电平条、72 桶覆盖环；20 秒到时自动结束，或点 STOP
   提前结束
3. 结果：峰值定格为波纹声源 + 指向箭头 + 转回弧，右侧
   「RIGHT-BACK 142° — turn around right」式提示 + TOP3
   电平条；转头时相对角实时变化，转回去对上 AHEAD 高亮
4. SPEAK：朗读最近结果（点头亦可）；CLEAR 清空桶与结果并退出 DEMO、把朝向交还真实传感器（真实 SCAN 前也会先退出 DEMO，绝不用合成朝向给真实响度记账）。峰值电平 <3（太安静）时不报方向、明说 too quiet；覆盖 <24 桶（转得太窄）时标注 narrow turn，结果只在扫过的弧内成立
5. DEMO：合成一次完整转头 — 朝向 0°→355°，电平剖面为
   140° 高斯峰 + 噪声底，填满 72 桶后停在朝向 0° 走正常
   结果路径（峰值桶 142°、相对角 +142°），无麦克风无
   传感器也能完整演示。Studio Simulator 里滑动只送 keyup：
   滑动两次把焦点移到 DEMO 再按 Enter 即可走完 DEMO
   （v1.2.3 起动作标签是非交互 view，滑动只移焦点、绝不
   误执行，见「手势映射」）

> 诚实说明：这是粗略的电平扫描，不是精密测向。它回答的是
> 「你转这一圈里哪个朝向最响」，精度只有 5° 桶级。房间
> 反射、风噪会把峰值带偏；持续不断的背景声（空调、电视、
> 一直在烧的水）会让「最响」失去意义；太轻、太短的声音
> 可能测不到。真要紧的安全声音（报警器、婴儿哭声）请直接
> 循声去找，不要等扫描结果。

## 权限

| 权限 | 用途 |
|---|---|
| RECORD_AUDIO | SCAN 时开麦测响度：`getUserMedia` 全向模式 + `AnalyserNode` 实时算 RMS；只算电平数值，不录音、不保存、不上传 |

朝向传感器在 AIUI 里不需要单独的权限声明。扫描的桶数据只
留在内存里，页面关掉即消失；唯一落盘的是失败时的
`lastError`（裸码 + slug + 版本 + 原文截断，wx 存储），
供事后报障，不含音频。

## 手势映射

| 镜腿触控板手势 | 键 | 动作 |
|---|---|---|
| 单指滑动 | ArrowDown / ArrowUp | 焦点在 SCAN / STOP / DEMO / SPEAK / CLEAR 间移动（环绕，高亮显示） |
| 单指单击 | Enter | 执行当前焦点项（默认焦点 SCAN；焦点环稳定，动作处理函数从不自动跳焦点——停止扫描/DEMO 先滑动到 STOP 再单击，结果出来后滑动到 SPEAK 再单击朗读，点头亦可） |
| 双指双击 | Backspace | 返回（宿主处理关闭） |
| 头部稳定点头 | —（head gesture nod） | 有结果时朗读结果（SPEAK） |

SCAN / STOP / DEMO / SPEAK / CLEAR 是非交互的动作标签
（`<view>`，只画焦点环与文字），不是宿主可聚焦的按钮：
执行只认 Enter（朗读另认头部稳定点头），滑动永远只移焦点。

**Simulator 按键事实（key-probe 实测，2026-12-20 定案）**：
宿主每个镜腿手势前先送一对 `GlobalHook` keydown/keyup——
滑动 = GlobalHook 对 + Arrow 对，单击 = GlobalHook 对 +
Enter 对，双击 = GlobalHook 对 + Backspace 对。v1.2.4 起
`GlobalHook` 显式忽略（不执行、不记账），未知 code 一律
忽略，执行只认 Enter 单击/头部稳定点头。此前 GlobalHook
被归一化为 Enter，滑动会先执行当前焦点（如 SCAN 被 E7001
拒绝）再移焦点，只是被拒绝态掩盖；v1.2.3 的 button 宿主
激活解释已被 key-probe 原文证伪（标签改 view 与焦点稳定
保留，无害）。以下为此前各版的实测记录：
Enter 可用；无朝向时执行 SCAN 立即如实报 E7001（预期行为，
不是故障；只有退出 DEMO 后传感器重启的 1.5 秒窗口内 SCAN
才等首个朝向读数）。修复前按键只听 keydown，DEMO 在
Simulator 里走不到。v1.2.1 起 keydown 与 keyup 进同一处理
函数：keydown 动作并记时，3 秒内配对的 keyup 视为同一次
按压吞掉（真机单击/滑动只动作一次，不双触发；长按自动
重复的 keydown 也不重复动作），无配对的 keyup（Simulator
滑动）直接动作。但 v1.2.2 实测滑动仍会误执行：宿主可聚焦
的 `<button>` 在 Arrow keyup 后被宿主默认激活，滑动移焦点
同时执行了 SCAN/STOP/CLEAR，焦点跳变使 DEMO 落不到。
v1.2.3 把五个标签改成非交互 `<view>`（宿主默认激活无的
放矢）、`onKeyUp` 第一行 `preventDefault`，并删掉全部动作
处理函数内的自动跳焦点，焦点环从此只由滑动移动。于是
Simulator 里滑动两次把焦点移到 DEMO、按 Enter 即可走完
DEMO 全流程；真机手势语义为滑动选、单击执行（默认 SCAN，
停止先滑动到 STOP）。

## 错误码

全舰队统一裸码 `E<4位>`（登记处：仓库根 `ERROR-CODES.md`），
屏显与事件行只用裸码，原文截断附在事件行，并以
`{code, slug, version, orig}` 写入 wx 存储 `sound-compass:lastError`
（写入失败静默，错误处理不制造新错误）。本台用到：

| 码 | 含义 | 触发点 |
|---|---|---|
| E7001 | 朝向传感器不可用 | 传感器报错 / 无朝向时点 SCAN 如实拒绝 |
| E3011 | 麦克风流获取失败 | getUserMedia 音频流抛错（非权限类） |
| E3008 | 麦克风权限未给 | NotAllowedError / SecurityError |
| E3010 | 麦克风模式回退 | omnidirectional 被拒（OverconstrainedError），回退默认麦并标注 |
| E8004 | 运行时接口缺失 | mediaDevices / AudioContext / speechSynthesis 不存在 |
| E3005 | 播报失败 | speechSynthesis.speak 抛错 |
| E2002 | 画布创建/绘制失败 | createCanvasContext 或绘制抛错（不中断扫描） |
| E9001 | 未分类错误 | 兜底（原文保留） |

## 打包与预览

```bash
cd ~/workspace/rokid/git-rokid/directional/sound-compass
~/tools/bin/aix check .
~/tools/bin/aix pack . -o ../../aix/sound-compass.aix
~/tools/bin/aix preview . --html-out artifacts/preview.html
```

本地预览截图走 `~/workspace/preview-tools/` 的本地 Ink + puppeteer
路线：preview.html 的 importmap 换成本地 `/ink/index.js`
（Ink 0.22.0，与 preview 生成版本一致），放
`preview-tools/www-sc/`，`server-sc.js` 在 8913 端口服务，
脚本依次截待机 / 点 SCAN 的 E7001 错误态 /
点 DEMO 扫描中（扇区 215°、44/72 桶）/ DEMO 结果态四张，
并验 SPEAK 事件行与 CLEAR 后朝向回 NONE，存仓库根
`screenshots/sound-compass/`。15 秒提审视频同路线脚本驱动
录制（待机 → SCAN 如实拒绝 E7001 → DEMO 合成扫描 →
RIGHT-BACK 142° 结果；预览定时器在录制下被拖慢，录后
等速压缩至 15.0 秒，如实标注，不冒充真机录屏）：
[preview-sound-compass-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/sound-compass/preview-sound-compass-video.mp4)
（960×704、H.264、约 0.57 MB）。提审 icon 为 Spatial Joy
真彩版（五件各自设计）图标 `icons/sound-compass.png`（1024×1024）。

## 真机测试（海外版 · 云端下发 · Path 1）

1. 推到 GitHub 后，Global AIUI Studio（aiui-global.rokid.com，en-US）用
   分支导入：`https://github.com/sakai55/rokid/tree/agent-sound-compass`
   （该分支根目录即本 Agent 文件）。**导入后须把同名 Draft
   改名为 Sound Compass 再继续**（打包/提审前先改名，避免
   与已有同名 Draft 认错）
2. Studio 的 **Device Debug** 页签填 Basic Information，在 AIX Packaging
   点 **Repackage and Save**，确认顶部出现绿色
   **● Debug version ready — Ready for device debugging**
3. **Hi Rokid**（海外版 `com.rokid.sprite.global.aiapp`，不是国内版
   Rokid Ai App）→ 设置 → 开发者选项 → AIUI → 更新眼镜资源包，
   等「智能体资源包下载成功」
4. 对眼镜说「乐奇，打开 sound-compass」，在厨房打开水龙头，
   走到门口点 SCAN 慢慢转一圈，看结果方向是否指向厨房，
   再点 SPEAK 听中文朗读；换一个安静房间重复一次对比

## 真机测试信息（Global AIUI Studio · Device Debug）

| 项目 | 值 |
|---|---|
| Agent Name（Studio） | Sound Compass（13 字符；Studio 同名 Draft 导入后须改名为 Sound Compass，改名后再打包/提审） |
| Version（Build） | 1.2.4（待导入后回填） |
| App Category | 待导入后回填 |
| Intent Description | 拟填：Find which direction a sound came from by turning your head（导入后回填确认） |
| Agent ID | 待导入后回填 |
| AIX Package Size | 29.70 KB（本地打包 `aix/sound-compass.aix`，v1.2.4） |
| 状态 | 本地完成，待导入 Studio |
| Studio | aiui-global.rokid.com（en-US） |
| 下发方式 | 云端下发 → Hi Rokid（海外版）更新眼镜资源包 |

## 验证情况

**已验证**

- v1.2.1 按键修复（本地逻辑模拟）：提取 `<script setup>` 在
  Node 里以桩件驱动同一份页面代码，断言全过 — Simulator
  路径（滑动只有孤儿 keyup）：ArrowDown keyup ×2 焦点
  SCAN→STOP→DEMO，Enter 启动 DEMO、焦点自动落 STOP，扫满
  峰值 142° 后焦点落 SPEAK，滑动到 CLEAR 执行清空、焦点回
  SCAN；DEMO 中途 Enter 停止、焦点回 DEMO。真机路径
  （keydown+keyup 配对）：配对滑动只移一格焦点、配对 Enter
  只执行一次（SPEAK 计数 =1）、长按 repeat keydown 不重复
  动作、ArrowUp 环绕 SCAN→CLEAR、GlobalHook 与 Enter 配对
  去重；无朝向 Enter 执行 SCAN 如实 E7001、焦点留 SCAN。
  `aix check` 0 诊断，重新 pack `aix/sound-compass.aix`。
- 静态检查：`aix check` 0 诊断（def 中 title 与
  navigationBarTitleText 并存，无 AIX050）；app.json /
  package.json / `<script def>` JSON 解析通过；`<script setup>`
  提取后 `node --check` 语法通过；全目录 grep 无 `Page(` /
  `App(` / `Widget(` / `workers:` / `FileReader` / 纯白残留；
  5 个 bindtap 处理函数（scanTap / stopTap / demoTap /
  speakTap / clearTap）全部有定义；失败点全部映射裸码
  （见「错误码」节）。
- 扫描数学：峰值挑选 + 相对角/方向名公式在 Node 里用同一份
  代码验算 — DEMO 高斯剖面峰值精确落入 142° 桶（电平 0.952）；
  朝向 0° → 相对角 +142° RIGHT-BACK、朝向 142° → 0° FRONT、
  朝向 200° → −58° LEFT-FRONT；跨 0° 环绕用例（峰 350°/
  朝向 10° → −20°；峰 10°/朝向 350° → +20°）正确；
  TOP3 为 142/147/137 的峰值平台，与预览渲染逐字一致。
- 打包：`aix pack` 成功（v1.2.0，约 25.0 KB）；`aix list` 核对包内含
  README.md、AGENTS.md、app.js、app.json、package.json、
  pages/index/index.ink（artifacts/ 已被 .aixignore 排除）。
- 预览渲染（v1.2.0）：aix preview + 本地 Ink 0.22.0 +
  puppeteer 截图四张并逐张读图验证：待机态方位波纹图完整
  渲染（朝向 SRC NONE 如实标注、COARSE 行常驻）；点 SCAN
  如实拒绝、大字裸码 E7001；DEMO 扫描中扇区随合成朝向
  转动、波纹按方位累积（44/72 桶、HEAD 215° 时峰值簇已在右下成形）；
  SPEAK 点击后事件行显示中文朗读文本；CLEAR 后朝向回
  NONE（DEMO 已退出、合成朝向不再冒充）；
  DEMO 扫满 72/72 桶进入结果态：峰值 142° 波纹声源 +
  指向箭头 + 转回弧、「RIGHT-BACK 142° — turn around
  right」、TOP3 142°95 / 147°94 / 137°93，与 Node 验算
  一致。预览无麦克风/传感器，扫描与结果均走 DEMO 合成
  路径并在界面标注 DEMO。15 秒视频 ffprobe 实测
  duration=15.000 s、960×704、H.264，抽帧核对
  待机/E7001/扫描/结果四段齐全。

**未验证**

- v1.2.1 修复后 Studio Simulator 实机复测（滑动移焦点到
  DEMO、Enter 走完 DEMO）与真机手势复测待跑；本地只验了
  同一份页面代码的逻辑模拟与 aix check/pack。
- 真机 AbsoluteOrientationSensor 朝向读数的精度与零点参考
  （扫描中转头速度与传感器约 5Hz 读数的配合未在真机测；
  转得太快桶会漏采）。
- 真机 4 麦 `omnidirectional` 模式是否被接受、电平动态范围
  与 RMS×3 标定在真实声压下是否合适；模式回退路径未在
  真机触发过。
- 真实房间里的反射、混响与持续背景声对峰值方向的实际
  偏移程度 — 这是方法本身的已知边界，只能真机多场景实测。
- 真机头部稳定检测、点头 SPEAK、TTS 朗读结果的效果。

---

## 提审资料（Review Submission）

> Global AIUI Studio → Submit 页签的 Review Information 逐项对应下面四段，
> 提交时整段复制。每次提交前重新确认 Preview Media。
>
> **提审注明：Studio 同名 Draft 导入后须改名为 Sound Compass，
> 改名确认无误后再打包/提审，避免认错 Draft。**

### Feature Description

Sound Compass helps you find where a sound came from - running water, a kettle, a phone ringing in another room. Tap SCAN and turn slowly in a circle: the glasses measure how loud it is in each direction, bucketed by your head heading. When you stop, an arrow and a spoken hint point you back to the loudest direction. It is a coarse scan, not a precise bearing: reflections and steady noise can shift the result, and the app says so.

### Opening Message

Hi, I'm **Sound Compass** - I listen while you turn, then point you at the loudest direction.

Tap **SCAN** and turn slowly in a full circle: for up to 20 seconds I bucket the loudness by your head heading (tap **STOP** to finish early). I then show an arrow and **SPEAK** the result, like *right-back, about 140 degrees*, plus the top 3 directions. Swipe moves focus; Enter runs it. No mic or sensor handy? Swipe to **DEMO**, press Enter for a synthetic sweep with its peak built at 140 degrees.

### Preview Media

提交要求：3–5 个 JPG/PNG 图片或 MP4 视频，至少含 1 张图和 1 个视频，每次提交前重新确认。

- Image 1：`screenshots/sound-compass/preview-sound-compass-index.png`（v1.2.0 方位波纹图待机态：未扫描、朝向 SRC NONE 如实标注、COARSE 说明行）
- Image 2：`screenshots/sound-compass/preview-sound-compass-scanning.png`（DEMO 扫描中：扇区随头转动、波纹按方位累积、44/72 桶）
- Image 3：`screenshots/sound-compass/preview-sound-compass-result.png`（DEMO 结果态：72/72 桶、峰值 142° 波纹声源 + 指向箭头、RIGHT-BACK 142° 与 TOP3）
- Image 4：`screenshots/sound-compass/preview-sound-compass-error.png`（无朝向点 SCAN 如实拒绝，裸码 E7001）
- Video：[preview-sound-compass-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/sound-compass/preview-sound-compass-video.mp4)（15.0 秒、960×704、H.264、约 0.57 MB；本地 preview 脚本驱动走查：待机 → SCAN 如实拒绝 E7001 → DEMO 合成扫描 → RIGHT-BACK 142° 结果，录后等速压缩至 15 秒。注：Spatial Joy 作品阶段另需眼镜自带录屏的真机视频，与本提审预览视频是两件，真机视频待真机轮补录）
- 状态：齐（4 张图 + 1 个视频 = 5 个，含 ≥1 图 ≥1 视频；Feature Description 434 字符、Opening Message 496 字符，均 ≤500）

### Change Log

#### Build 1.2.4

**Features added**

- None.

**Improvements**

- None.

**Fixes**

- Swipe no longer executes the focused action first: key-probe measured in the Studio Simulator (2026-12-20) that every Temple gesture is prefixed with a GlobalHook keydown/keyup pair (swipe = GlobalHook pair + Arrow pair, tap = GlobalHook pair + Enter pair). This agent normalised GlobalHook to Enter, so a swipe fired the focused action (e.g. SCAN, refused with E7001) before moving focus - masked by the refusal state; the v1.2.3 button-activation explanation is superseded by the key-probe record. GlobalHook is now explicitly ignored (never executed, never ledgered), unknown codes are ignored, and execution is Enter / steady nod only. Swipe only moves focus, tap executes exactly once, DEMO is reachable and STOP exits it.

#### Build 1.2.3

**Features added**

- None.

**Improvements**

- None.

**Fixes**

- Simulator swipe no longer executes actions by accident: measured on v1.2.2, an Arrow keyup both moved the focus ring and host-activated the focused button, firing SCAN/STOP/CLEAR and making DEMO unreachable. The five action labels are now non-interactive views (focus ring and text kept, nothing host-focusable to activate), onKeyUp preventDefaults first, and no action handler moves the focus ring any more - swipe only moves focus, Enter (or a steady nod for SPEAK) is the only way to run an action, and stopping a scan or DEMO is swipe to STOP, then Enter. Event lines now say so ("swipe to STOP, Enter stops it").
- SCAN without a heading now refuses immediately with E7001 instead of sitting in a waiting loop: the brief wait survives only inside the 1.5-second sensor-restart window after leaving DEMO, so a Simulator launch with src=NONE gets the honest refusal at once.

#### Build 1.2.2

**Features added**

- None.

**Improvements**

- None.

**Fixes**

- First SCAN after DEMO no longer refuses with E7001 while the restarted heading sensor's first reading is still on its way: SCAN now waits briefly for the heading before refusing, and the E7001 banner clears itself when the heading returns. The E3010 microphone-mode fallback note is kept in the scan-started event line instead of being overwritten by it.

#### Build 1.2.1

**Features added**

- Visible focus ring over SCAN / STOP / DEMO / SPEAK / CLEAR: swipe (ArrowUp/ArrowDown) moves the highlight, Enter runs the focused action. Focus defaults to SCAN, moves to STOP while a scan or DEMO runs, and to SPEAK when a result is ready, so tap-to-start / tap-to-stop on the glasses is unchanged.

**Improvements**

- None.

**Fixes**

- Studio Simulator input: measured there, a swipe sends only keyup (never keydown) and bindtap does not fire, so DEMO was unreachable in the Simulator. Keys now act on keydown and on an unpaired keyup through one handler; a keyup paired with its keydown within 3 seconds is swallowed as the same press, and held-key repeats never re-act, so one tap or swipe still acts exactly once on a real device. In the Simulator: swipe twice to focus DEMO, press Enter, and the full DEMO flow runs. A scan without a heading still refuses with E7001, as intended.

#### Build 1.2.0

**Features added**

- Submission package completed: 15-second preview video (script-driven walkthrough of the live preview - standby, honest E7001 refusal without a heading, DEMO sweep, RIGHT-BACK 142-degree result; time-compressed to 15.0 s because the preview timers slow under recording, and labeled as such), refreshed full-flow screenshots, and the Spatial Joy full-color icon at icons/sound-compass.png.

**Improvements**

- Leaving DEMO now hands heading back to the real sensor (CLEAR, stopping DEMO early, or starting a real SCAN all exit DEMO first), so a real scan can never bucket loudness under a stale synthetic heading.
- A scan whose peak level is under 3 now reports "too quiet - no clear loudest" instead of crowning an arbitrary bucket; a scan covering fewer than 24 of 72 buckets is labeled a narrow turn whose result holds only within the scanned arc.
- Failures persist lastError {code, slug, version, orig} in wx storage for later reporting; a failed write stays silent.

**Fixes**

- DEMO state previously never exited: after a DEMO run the orientation sensor stayed ignored and a following real SCAN would have used the synthetic heading. Fixed by the DEMO-exit paths above.

#### Build 1.1.0

**Features added**

- Azimuth ripple map interface: the whole screen is now one canvas drawing — you at the centre of an azimuth ring (0 degrees up, clockwise), loudness arriving as echo arcs from the direction it was heard (louder = farther out, brighter, more echoes), a ±15-degree scan sector that follows your head with a live level pulse inside it, and a right-hand annotation column that follows the state (TURN & LISTEN / scanning level + 72-bucket coverage ring / LOUDEST direction + TOP3 level bars). Monochrome green, brightest #7dff9e, no pure white.
- Result state as a frozen source: the loudest direction stays on the map as a rippling source (four arcs opening back toward you, gently pulsing) with a pointing arrow and a turn-back arc from your current heading; the AHEAD highlight within 15 degrees and the live relative-angle update while turning are unchanged.
- Bare error codes on screen: every failure point now maps to the fleet-wide E<4 digits> table (E7001 heading, E3011/E3008/E3010 microphone, E8004 missing runtime API, E3005 speech, E2002 canvas, E9001 fallback), shown large in the annotation column with the original message kept in the event line. A scan without a heading still refuses rather than inventing a direction.

**Improvements**

- Page definition now carries both title and navigationBarTitleText (aix check clean, no AIX050); status line shortened to a single line so the layout never shifts between states; version v1.1.0 drawn on the map itself.

**Fixes**

- None (interface rebuild; scan mathematics, microphone handling, DEMO profile and speech behaviour unchanged from 1.0.0).

#### Build 1.0.0

**Features added**

- Turn-head level scan: the microphone opens in omnidirectional mode (with a labeled fallback to the default microphone when the device rejects that mode), feeds a Web Audio AnalyserNode, and RMS level is sampled every 100 ms into 72 heading buckets of 5 degrees, keeping the maximum per bucket, for up to 20 seconds or until STOP.
- Loudest-direction guidance: the peak bucket is shown relative to your current heading with an 8-way arrow, a plain turn hint (e.g. turn around right), a top-3 bucket list and an AHEAD highlight within 15 degrees; the result updates live as you keep turning, and SPEAK reads it aloud in Chinese. A nod while your head is steady also triggers the readout.
- Honest refusals and limits: a real scan refuses to start without an orientation heading (a scan without headings is just a list of loudness with no address), and fails with the reason shown when the microphone or Web Audio is unavailable. The UI carries a permanent COARSE note: this is the loudest direction while you turned, not a precise bearing, and reflections or steady background noise can shift it.
- DEMO synthetic sweep: heading sweeps 0 to 355 degrees against a gaussian level profile peaking at 140 degrees plus a noise floor, filling all 72 buckets and exercising the full result path with no microphone or sensor.
- Privacy by design: levels are computed live from the waveform and no audio is recorded, stored or uploaded; the microphone tracks are stopped and the AudioContext is closed when a scan ends, and on page hide/unload.

**Improvements**

- None (initial release).

**Fixes**

- None (initial release).
