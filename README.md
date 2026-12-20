# key-probe — 按键探针（AIUI Agent）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-key-probe
```

**AIX 直接下载**（最新版）：[key-probe.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/key-probe.aix)

为 Spatial Joy 五件在 Global Studio Simulator 里的「滑动误执行主动作」而建的极简原始事件探针。2026-12-20 Studio 复测：sound-compass / exit-radar 滑动纯移焦点；samgyeop-fine / say-by-looking / RealMUD 把 button 改 plain view 后滑动仍误执行（进设置、进选句代说、进拍照建房）。本探针不执行任何主动作，只把原始事件流逐行记屏，拿原文定根因。**不提审**，内部诊断用；不占编号、无系列徽章。

## 三页对照（唯一变量逐页隔离）

| 页 | 结构 | 世界感知 | 对应 |
|---|---|---|---|
| A `pages/a` | plain view 标签 + bindtap/bindfocus/bindblur | 开 | sam / say / MUD 修复后形态 |
| B `pages/b` | button + bindtap/bindfocus/bindblur | 开 | exit-radar 形态 |
| C `pages/c` | plain view 标签 + bindtap/bindfocus/bindblur | **不开** | 隔离点头通道 |

三页共用 `log.js`：`onKeyDown` / `onKeyUp`（keyup 首行 preventDefault，与五件一致）、`onHeadGesture`、`onOrientationStabilityChange`、`onVoiceWakeup`、tap/focus/blur、onLoad/onShow/onHide/onReady/onUnload 全部逐行记屏——序号、相对毫秒、事件名、code/key/keyCode/repeat/gesture/stable/detail 原文。无去重、无导航、无主动作。

## Studio 跑法（父代理执行）

1. Global AIUI Studio（en-US）Import Project 粘贴顶部导入地址，Simulator 运行（默认 A 页）。
2. 每页用 Temple Controls 依次做：**Swipe forward 一次、Swipe backward 一次、Click 一次、Double-click 一次**，每步停 1 秒。Double-click 后若退页，用 Select Page 回到该页。
3. 用 Select Page 切 B 页、C 页，重复同一序列。
4. 逐页抄屏上事件行原文（或截屏）。判读：
   - 滑动后出现 `HEADGESTURE gesture=nod` → 模拟器滑动合成点头，三件无门控点头即主动作是根因；修法是点头加稳定门控（同 sound/exit）或点头与最近 Arrow keyup 去重。
   - 滑动后出现 `KEYUP code=Enter` / `GlobalHook` → 宿主补发确认键；修法是 Arrow 后短窗吞 Enter。
   - **实测结论（2026-12-20 Studio 三页原文）**：每手势前宿主先送 `GlobalHook` keydown/keyup 对——滑动=GlobalHook 对+ArrowDown/Up 对，单击=GlobalHook 对+Enter 对，双击=GlobalHook 对+Backspace 对；滑动后无 HEADGESTURE nod、无 TAP、无 Enter，三页结构一致。根因是三件把 GlobalHook 等同/归一化为 Enter 执行，滑动的 GlobalHook keydown 先执行主动作、Arrow 随后才移选（button 激活与点头合成假设均被证伪）。修法：显式忽略 GlobalHook（keydown/keyup 都不执行、不移选、不记账），未知 code 一律忽略不兜底执行；执行只认 Enter/点头。samgyeop v1.1.3 / say-by-looking v1.2.5 / RealMUD v1.0.3 已按此修。
   - 出现 `TAPn` → 宿主激活聚焦元素；A/C 页 view 也中招说明 view 同样可聚焦，修法是去掉 bindtap 或全屏单元素。
   - 只有 `KEYUP code=ArrowDown` 一行 → 探针干净，问题在三件页面自身的处理链，回代码查。

## 预览截图

本地 preview（Ink 0.22）A 页：控制键 ArrowDown/Enter/ArrowUp 逐行记屏，keydown+keyup 成对。Studio Simulator 的事件形状以真跑原文为准，预览图不冒充。

![A 页初始](../../screenshots/key-probe/preview-key-probe-a.png)
![A 页按键后](../../screenshots/key-probe/preview-key-probe-a-keys.png)

## 错误码

本探针不接全局错误码表：它测的就是事件本身，失败即原文上屏（如 enableWorldAwareness ERR 行），不经 fail 漏斗。

## 版本

- v1.0.0（2026-12-20）：三页对照原始事件探针建成，aix check 0 诊断。
