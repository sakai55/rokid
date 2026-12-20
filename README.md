# 真境漫游 RealMUD

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-real-mud
```

**AIX 直接下载**（最新版 v1.0.3）：[real-mud.aix](https://raw.githubusercontent.com/sakai55/rokid/main/MUD/aix/real-mud.aix)（MUD 项目自有 `MUD/aix/`，不走仓库根 `aix/`）

> **导入后改名**：Studio 里已有同名 Draft，GitHub 导入后请把 Draft 改名为 **RealMUD** 再打包，避免与旧 Draft 混淆；眼镜端显示名以打包时的 Studio 名称为准。

第一人称现实 MUD（Spatial Joy 2026 五件之一，策划案已提交审核中）：玩家站在真实地点拍一张照，眼镜把眼前的场景写成一间「字界」房间——文字描述、由物生出的物灵、一个补字任务；出口按拍照那一刻的头部朝向（cardinal 方位）与 GPS 锚点连上上一间房。每到一个新地方拍一张，就是一间新房，房间连成的世界图只属于这个玩家。头部朝向不是光标，而是世界的拓扑。

![icon](assets/icon.png)

## 世界观与五动词

现实之上叠着一层「字界」：地方被人看过、走过、用过，就会积出文字。物久成灵（物灵只从物生，绝不从真人生成）；字会褪，褪字的角落生出「蚀影」——被遗忘本身；玩家是读界人，出门拍照就是给世界补字。

| 动词 | 玩法 | 眼镜独占点 |
|---|---|---|
| 看 | 查看房间描述、认出的物与物灵（再点翻页） | 第一视角场景即房间 |
| 走 | 朝 cardinal 出口移动（转头对准门洞/滑动选门） | 头朝向 = 世界拓扑，GPS 锚定方位距离 |
| 摆 | 把物品布置进房间（重访可见）或拾回；消耗品食用 | 真实地点成为可布置的空间 |
| 动 | 与物灵互动；有蚀影时回合制驱散、成长结算 | 站在真实角落里补字战斗 |
| 说 | 语音与物灵对话（ASR + LLM 人设记忆 + TTS），预置台词兜底 | 免手持语音闭环 |

另有「拍」（拍照建房）、「图」（世界地图，北上东右）、「我」（角色五维雷达与存档）。

## 闭环

进入（停在上次的房间）→ 拍照建房（相机 → LanguageModel 流式判定 → 把握度门控 → 确认落房，出口按朝向连接、GPS 锚点落档）→ 房里看/走/摆/动/说、接补字任务 → 结算经验/界尘/五维熟练 → 地图变大 → 关掉重开原样继续。数值全归核心层结算，LLM 只写叙事；照片与 data URL 用完即弃、永不存档，只落文字与结构化结果。

页面 8 页：首页 / 房间 / 拍照建房 / 世界地图 / 与物灵对话 / 驱散蚀影 / 背包与布置 / 角色与存档。

## 手势映射（全页一致）

| 输入 | 动作 |
|---|---|
| 镜腿滑动（ArrowUp/Down） | 移动焦点（动词/行动/房间/物品） |
| 镜腿单击（Enter） | 执行焦点 |
| 镜腿双击（Backspace） | 返回上层 |
| 点头（onHeadGesture nod） | 执行焦点（与单击同义） |
| 转头 | 罗盘带随朝向滚动；走时面朝的出口门洞优先选中 |
| 语音 | 对话页「语音说」启动 ASR |

**模拟器实测结论（已修复）**：Studio Simulator 滑动只送 `keyup` 不送 `keydown`、`bindtap` 不触发、Enter 通、无点头/朝向。本体 8 页同时监听 `keydown` + `keyup` 并去重（真机成对到达只处理一次，模拟器只有 keyup 也照常处理），模拟器 DEMO 闭环可走通；`bindtap` 仅作 preview 点击辅助，不作为真机/模拟器主通道。无朝向时罗盘带如实显示 `E7001` 并以滑动选门，不编造朝向。

## 权限

| 权限 | 用途 |
|---|---|
| `CAMERA` | 拍照建房的定格拍照判定（`ImageCapture.takePhoto`） |
| `GEOLOCATION` | 房间 GPS 锚点与地图方位/距离（定位失败不挡建房，房间无锚点如实标注） |
| `RECORD_AUDIO` | 与物灵语音对话的 ASR（宿主麦克风；识别失败有预置台词兜底） |

## 存档

本地存档（wx 存储为主 + localStorage 镜像，带校验和与版本号），跨会话留存；精确 GPS 锚点只存眼镜本地。探针存储站已在模拟器实测全过（双后端 500KB、2400B 房间块往返无损），存档设计可放心；真机配额仍待真机一轮确认。

## 诚实边界

- **单机先行、多人后置**：本版是单机最小闭环；共享房/异步协作/同地回合制是后续阶段，本版不预支能力、不出现「实时在线」表述。
- **未真机验证**：相机判定、朝向传感器、GPS、ASR/TTS、存档跨会话的真实表现都待真机一轮；preview/模拟器无相机与传感器，DEMO 模式（模板房间）如实标注，非真实拍照。
- LLM/相机不可用时出裸错误码并给离线模板兜底，模板房间标注「离线模板·非 AI 判定」；判定把握度 <45% 建议重拍，疑似私人/禁入/危险场所默认拒建、申诉确认后才建且永不进入共享。
- 任务目标只指向玩家自己已建的房间与实体，系统不生成「去没去过的地方」类目标；拍照/转头前页面提示站定再操作。
- **待拍板工作名**（GAME-DESIGN P1/P2/P3 未定，本版用默认）：P1 基调「温暖补字」；P2 货币名「界尘」（联机货币「回响」后置）；P3 五维名「洞察/脚力/巧手/身法/亲和」。拍板后改名不影响存档结构。

## 错误码

裸码 `E<4位>`，码义以仓库根 `ERROR-CODES.md` 为准，单点定义在 `err.js`；屏显/TTS/`lastError`（含 slug + 版本）三处同码，原文只进 `lastError` 不上屏。本台可出码：

| 码 | 含义 | 出现处 |
|---|---|---|
| E1001 | 相机打开失败 | 建房拍照 |
| E1002 | 相机权限未给 | 建房拍照 |
| E1003 | 拍照器不可用 | 建房拍照 |
| E1007 | 相机设备不存在 | 建房拍照 |
| E1009 | 拍照失败 | 建房拍照 |
| E2002 | 画布创建失败 | 各页绘制 |
| E2013 | 编码转文本失败 | 照片转 data URL |
| E3001 | 语音识别不可用 | 对话 |
| E3002 | 语音识别没启动 | 对话 |
| E3003 | 语音识别出错 | 对话 |
| E3005 | 播报失败 | TTS |
| E5001 | 记录保存失败 | 存档 |
| E5002 | 记录读取失败 | 存档 |
| E5004 | 存档版本不兼容 | 存档 |
| E6001 | 大模型不可用 | 建房判定/对话 |
| E6002 | 大模型请求失败 | 建房判定/对话 |
| E6003 | 大模型超时 | 建房判定/对话 |
| E6005 | 图片输入失败 | 建房判定 |
| E6009 | 响应解析失败 | 建房判定 |
| E6011 | 大模型输出不可用 | 建房判定 |
| E7001 | 朝向传感器不可用 | 房间/建房罗盘 |
| E7002 | 定位失败 | 建房/地图 |
| E7003 | 定位权限未给 | 建房/地图 |
| E7006 | 手势通道异常 | 世界感知开启 |
| E7008 | 传感器无数据 | 朝向 |
| E8001 | 页面切换失败 | 导航 |
| E9001 | 未分类错误 | 兜底 |

## 预览截图

preview 脚本化走查 DEMO 闭环（DEMO 世界 → 看 → 走 → 动/战斗 → 说 → 摆 → 图 → DEMO 建房 → 存档），19 张，480×352 单色绿。preview 无相机/传感器/LLM，相关处如实出裸码与离线兜底；最后一张为 preview 重载后——preview 存储随会话重置（如实记录），真机跨会话留存待真机验证。

![首页](../MUD/screenshots/real-mud/preview-real-mud-01-index.png)
![DEMO 房间](../MUD/screenshots/real-mud/preview-real-mud-02-room-demo.png)
![看](../MUD/screenshots/real-mud/preview-real-mud-03-room-look.png)
![走·选门](../MUD/screenshots/real-mud/preview-real-mud-04-room-walk-select.png)
![东房·蚀影](../MUD/screenshots/real-mud/preview-real-mud-05-room-east-shadow.png)
![战斗](../MUD/screenshots/real-mud/preview-real-mud-06-battle.png)
![战斗中](../MUD/screenshots/real-mud/preview-real-mud-07-battle-mid.png)
![战斗结算](../MUD/screenshots/real-mud/preview-real-mud-08-battle-result.png)
![对话](../MUD/screenshots/real-mud/preview-real-mud-09-talk.png)
![对话离线兜底 E6001](../MUD/screenshots/real-mud/preview-real-mud-10-talk-reply.png)
![背包布置](../MUD/screenshots/real-mud/preview-real-mud-11-bag.png)
![摆下木笔·任务完成](../MUD/screenshots/real-mud/preview-real-mud-12-bag-placed.png)
![世界地图](../MUD/screenshots/real-mud/preview-real-mud-13-map.png)
![拍照建房](../MUD/screenshots/real-mud/preview-real-mud-14-create.png)
![DEMO 建房确认](../MUD/screenshots/real-mud/preview-real-mud-15-create-confirm.png)
![新房间](../MUD/screenshots/real-mud/preview-real-mud-16-room-new.png)
![角色五维](../MUD/screenshots/real-mud/preview-real-mud-17-hero.png)
![存档完成](../MUD/screenshots/real-mud/preview-real-mud-18-hero-saved.png)
![preview 重载（存储重置，如实记录）](../MUD/screenshots/real-mud/preview-real-mud-19-index-reloaded.png)

## 提审资料 (Review Submission)

**Studio 名称**：RealMUD（导入后把同名 Draft 改名为 RealMUD 再打包） · **Version**：1.0.3 · **App Category**：Games / Entertainment（提审时以 Studio 选项为准） · **Agent ID**：待 Studio 导入后回填 · **状态**：本地建成，未提审，待真机测试。

### Feature Description（≤500 字）

RealMUD is a first-person reality MUD for Rokid glasses. Photograph the place before you and the AI writes it into a room of the Character Realm: a description, an object-spirit born from things there, and a mending quest. Exits bind to your head heading and GPS anchor, so your map is the world you walked. Five verbs — look, walk, place, act, speak — inspect rooms, move by facing, arrange items, disperse forgetting-shadows, talk to spirits by voice. Single-player, local save, photo never stored.

### Opening Message（≤500 字，Markdown）

**真境漫游 RealMUD**

拍下眼前的真实场景，它就成为一间房；物久成灵，字褪生影，你来补字。

- **拍**：面朝一个方向拍照建房，出口开在你面朝的方位
- **看 / 走 / 摆 / 动 / 说**：查看、朝向移动、布置物品、驱散蚀影、语音对话
- 先逛 **DEMO 世界**，或直接拍下你的第一间房

### Preview Media（3–5 个，≥1 图 + ≥1 视频）

- 视频（15 秒，DEMO 模式脚本化走查，字幕标注 preview 无相机/传感器）：[preview-real-mud-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/MUD/screenshots/real-mud/preview-real-mud-video.mp4)
- 图片：`MUD/screenshots/real-mud/preview-real-mud-02-room-demo.png`（房间 HUD）
- 图片：`MUD/screenshots/real-mud/preview-real-mud-06-battle.png`（驱散蚀影）
- 图片：`MUD/screenshots/real-mud/preview-real-mud-13-map.png`（世界地图）
- 图片：`MUD/screenshots/real-mud/preview-real-mud-14-create.png`（拍照建房）

### Change Log

**Build 1.0.3**

- Features added：无。
- Improvements：无。
- Fixes：key-probe Studio 原文定案滑动间歇误执行根因——每手势前宿主先送 GlobalHook keydown/keyup 对（滑动=GlobalHook 对+Arrow 对，单击=GlobalHook 对+Enter 对，双击=GlobalHook 对+Backspace 对，无 nod、无 TAP）；此前 8 页把 GlobalHook 等同 Enter 执行，滑动先执行焦点项。现 8 页显式忽略 GlobalHook（不记账），未知 code 一律忽略；滑动只移焦点，单击执行一次，选门态双击只取消选门停房间层。

**Build 1.0.2**

- Features added：无。
- Improvements：无。
- Fixes：8 页动作项由宿主可聚焦的 button 改为非交互 view（保留 class/data-idx/文字），执行只认 Enter/点头——滑动/返回时宿主默认激活聚焦按钮曾间歇误执行主动作；房间页选门态双击返回送两记 Backspace，第一记取消选门后 900ms 内第二记吞掉，只退一层停在房间层（不走门、不退首页），超时后正常返回。

**Build 1.0.1**

- Features added：无。
- Improvements：无。
- Fixes：8 页按键处理在去重判断之前先 `preventDefault`，防宿主对 keyup Backspace 的默认 navigateBack 与页面返回叠加退两层——选门态按返回曾直接退回首页（应只取消选门），对话页返回曾一次退到首页（2026-12-20 功能点审计实跑复现）；现返回只退一层。

**Build 1.0.0**

- Features added：单机最小闭环——拍照建房（LLM 流式判定 + 把握度门控 + 离线模板兜底）、GPS+朝向连房与地图、五动词（看/走/摆/动/说）、补字任务、蚀影回合战斗、物灵记忆对话、本地存档、DEMO 世界。
- Improvements：绘制化场景叠加 HUD（罗盘带/门洞/物灵/蚀影 canvas 绘制）；keydown+keyup 双监听去重适配模拟器。
- Fixes：无（首版）。

## 开发与打包

```bash
~/tools/bin/aix check .          # 0 诊断（每页 def 带 title + navigationBarTitleText）
~/tools/bin/aix pack . -o ../aix/real-mud.aix
~/tools/bin/aix preview . --html-out artifacts/preview.html
```

工程结构：`world.js` 游戏核心与存档（纯逻辑）、`judge.js` 判定管线（拍照/LLM 流式/解析）、`sense.js` 朝向与定位、`draw.js` HUD 绘制、`err.js` 错误码单点定义、`pages/` 8 页。架构与规划见 `../ARCHITECTURE.md`、`../GAME-DESIGN.md`；探针 `../real-mud-probe/` 保留不动。
