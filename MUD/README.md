# 真境漫游 RealMUD — 项目总台账

真境漫游 RealMUD 是一个运行在 Rokid 眼镜上的第一人称现实 MUD：玩家真实地走在世界里，用拍照把眼前的场景变成游戏房间（AI 判定生成房间、物灵与任务），靠转头、点头、静态手势与真实步行推进游戏。本文件夹是这个项目的**全部材料与工程的唯一存放处**——架构、规划、概念图、探针与后续游戏本体都放这里，协作者只看这一个文件夹就齐。

![概念图合辑（10 张眼镜侧界面概念稿，480×352 绿色色阶）](concepts/00-all-concepts.jpg)

> 本 README 是项目总台账：路线图状态表在此维护，状态以此表为准。

## 为什么做它 — 方向即世界拓扑

每天走的街道已经是一座地牢，只是还没被写出来。人们真正生活的地方——同一个路口、站台、便利店——在重复里变平，而游戏发生在别处：一块要你低头、离开街道的屏幕上。火车上的手机游戏是离开火车的窗；手表只能瞥一眼，耳机只能讲述，两者都不能**指向**。眼镜是第一个显示屏与视线同轴、主要输入就是头正朝向的方向的日常设备。设计哲学就这一句：**一个视角有方向——把游戏建在这个事实上。**

所以在这里，头部朝向不是光标，而是世界的拓扑：快门那一刻的朝向决定新房间开哪个罗盘出口，转头瞄准出口与目标，点头确认，真实走过的米数就是地图上的米数。没有什么先画好再贴到现实上——因为视线与显示同轴，**真实场景本身就是游戏地图，看已经是一个动作。**（Spatial Joy 2026 五件之一，动词是 WALK：朝向做拓扑。）

### 眼镜视角场景叠加图（concept overlay，非真机截图）

以下 6 张为概念叠加图：AI 生成或绘制的真实场景底图 + 绘制的单色绿 HUD，逐张标注。它们呈现的是设计意图，不是真机实拍的游戏画面；探针截图在 `screenshots/real-mud-probe/`，状态以台账为准。

![街道房间：邮筒成房、NPC、东出口（concept overlay）](screenshots/concept-overlays/overlay-01-street-673.png)
![室内家房（concept overlay）](screenshots/concept-overlays/overlay-02-room-329.png)
![公园长椅房间（concept overlay）](screenshots/concept-overlays/overlay-03-park-329.png)
![站台房间与蚀影褪色警告（concept overlay）](screenshots/concept-overlays/overlay-04-station-329.png)
![便利店货架房间（concept overlay）](screenshots/concept-overlays/overlay-05-store-329.png)
![河岸石灯笼补字任务（concept overlay）](screenshots/concept-overlays/overlay-06-river-673.png)
![世界地图图版：节点是拍过的房间，虚线是锁定真实罗盘方向与距离的出口（绘制图）](screenshots/concept-overlays/atlas-world-map.png)


## 文档索引

| 文档 | 说明 | 状态 |
|---|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | 技术架构 v0.1：六层架构、统一判定管线、存档设计、阶段划分与硬验收 | 已交付，待 GO 点头 |
| [GAME-DESIGN.md](GAME-DESIGN.md) | 游戏规划 v0.1：世界观（字界 / 物灵 / 蚀影 / 补字）、主线六章、20 个系统、五维与双货币、数值初版 | 已交付，待 GO 审阅（待拍板：P1 基调 / P2 货币名 / P3 五维名） |
| [concepts/](concepts/) | 10 张眼镜侧概念图（房间、建房、地图、任务、NPC 对话、战斗、背包、手势开门、步行引导、角色）+ 合辑长图。概念稿，非实现截图 | 已交付 |

## 目录结构

```
MUD/
  README.md            本台账
  ARCHITECTURE.md      架构 v0.1
  GAME-DESIGN.md       游戏规划 v0.1
  concepts/            概念图 10 张 + 合辑（png/jpg）
  real-mud-probe/      探针工程本体（真境探针）
  real-mud/            游戏本体（真境漫游 RealMUD，单机最小闭环 v1.0.0）
  screenshots/real-mud-probe/   探针全页预览截图（15 张：7 页 + 结果单四段明细屏 + 信号探测四态）
  screenshots/real-mud/         本体预览截图 19 张 + 15 秒演示视频
  aix/real-mud-probe.aix        探针打包产物
  aix/real-mud.aix              本体打包产物
```

## 路线图与状态

| 阶段 | 内容 | 状态 | 日期 |
|---|---|---|---|
| 阶段 0 | 架构与规划（ARCHITECTURE v0.1 + GAME-DESIGN v0.1 + 概念图） | 已交付，待 GO 点头 | 2026-10-29 |
| 探针 | real-mud-probe：存储 / 手势认对率 / 朝向误差与头稳 / 判定分段耗时 四站 + 结果单 | 已建成 v1.0.0（main `b547077`；AIX 31,785 B；截图 7 张）；v1.0.1 修复真机滑动选择（按键改 event.code 优先 + 焦点高亮 + 右下角版本号 + 结果单扩为 5 屏带回全部原始数）（main `2041f78`；AIX 43,900 B；截图 11 张）；GO 真机复测 v1.0.1 后选择仍有问题 → v1.0.2 诊断版：首页加按键/头部手势原始事件探头（KEY/GES 两行屏显 + logq 上报，只记录不改选择逻辑），先抓真机事件真实形状（main `979814c`；AIX 45,460 B；截图 11 张）；v1.0.3 信号自动探测版：首页点头（或 5 秒自动）开始五项逐项探测（隔离串行 + 屏显状态区 + 项间过渡屏），走完自动汇总屏 → 结果图逐帧循环，全量事件经 logq 回传（diag-ev / diag-1…5 / diag-summary），看门狗保证永远走完（main `51d1c56`；AIX 54,465 B；截图 15 张）；真机状态：待 GO 以 v1.0.3 跑一轮信号自动探测（点头 + 按提示五项动作，结果经汇总屏/结果图/日志任一路带回） | 2026-11-12 |
| 阶段 1 | 单机测试版：最小闭环上真机，GO 玩一轮只盯操作，收尾冻结《操作定义 v1》 | 本体已本地建成 v1.0.0（8 页：拍照建房/朝向+GPS 连房/五动词/补字任务/战斗/对话/存档/DEMO；aix check 0 诊断；preview 走查截图 19 张 + 15 秒视频；模拟器 keyup-only 已适配去重，DEMO 闭环走通；探针存储站模拟器全过）；未推送、未提审，待 GO 真机一轮（Studio 导入后同名 Draft 改名 RealMUD 再打包） | 2026-12-20 |
| 阶段 2 | 单机完整版 | 未开工 | — |
| 阶段 3 | 联机版（自建后端，复用 rokidpost 的 Cloudflare 模式） | 未开工 | — |
| 阶段 4 | 提审与发布 | 未开工 | — |

## 成员与导入

| 成员 | slug | 分支 | Studio 导入地址 | 状态 |
|---|---|---|---|---|
| 真境探针（探针，不占正式游戏本体） | `real-mud-probe` | `agent-real-mud-probe` | `https://github.com/sakai55/rokid/tree/agent-real-mud-probe` | 已建成 v1.0.3 信号自动探测版（v1.0.0 main `b547077`；v1.0.1 修复滑动选择与结果单 5 屏，main `2041f78`；v1.0.2 首页原始事件探头，main `979814c`；v1.0.3 首页自动探测序列 + 全量回传 + 结果图，main `51d1c56`），待 GO 真机跑一轮信号探测；不提审 |

| 真境漫游 RealMUD（游戏本体，单机最小闭环） | `real-mud` | `agent-real-mud` | `https://github.com/sakai55/rokid/tree/agent-real-mud` | 已本地建成 v1.0.0（2026-12-20；8 页，aix check 0 诊断，截图 19 张 + 15 秒视频在 `screenshots/real-mud/`，包在 `aix/real-mud.aix`，icon 在仓库根 `icons/real-mud.png` 与本体 `assets/icon.png`）；未推送、未提审；Studio 导入后同名 Draft 须改名 RealMUD；待 GO 真机一轮 |

## 真机测试与反馈

- 导入打包：在 Global AIUI Studio 用上表地址导入探针 →（可选）按探针 README「打包前必做」填 `config.js` → 打包 → 手机 Rokid AI App 更新眼镜资源包 → 眼镜上打开「真境探针」。
- 反馈三路（任选其一）：① 日志回传——打包前在 Studio 里给探针的 `config.js` 填好前门地址与钥匙，四站结果自动上报；② 拍结果单——打开结果单页拍一张发回，四站关键数都在；③ 报裸码——哪站出错就报眼镜上显示的 E 码。

## 更新纪律

本 README 随每个里程碑在同一次提交里更新，项目状态以此表为准。
