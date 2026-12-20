# 真境漫游 RealMUD — Design Contract

v1.0.3 单机最小闭环（v1.0.3 key-probe 定案：每手势前宿主送 GlobalHook 对，8 页显式忽略 GlobalHook 不记账、未知 code 一律忽略，滑动只移焦点；v1.0.2 8 页动作项改非交互 view，选门取消后 900ms 内第二记 Backspace 吞掉只退一层；v1.0.1 修返回退两层：8 页按键先 preventDefault 防宿主默认 navigateBack）（Spatial Joy 2026 五件之一，策划案已提交审核中）。第一人称现实 MUD：拍照把真实场景写成字界房间，出口按头部朝向 cardinal 方向 + GPS 锚点连接，五动词看/走/摆/动/说推进，本地存档跨会话。单机先行、多人后置，未真机验证。

## Design contract

- 8 页：首页（继续/建房/地图/角色/DEMO/清空）、房间（五动词环 + 拍/图/我，罗盘带 + 门洞 + 物灵/蚀影绘制 HUD）、拍照建房（ready→busy→confirm/error 状态机，把握度门控 0.75/0.45，私人/危险默认拒建可申诉）、世界地图（BFS 格子，北上东右，相邻才可前往，GPS 方位距离）、对话（ASR + LLM 人设记忆流式 + TTS，预置台词与离线兜底如实标注）、战斗（回合制，数值归核心层，胜/败回房/逃三结局）、背包布置（摆下/拾起/食用，重访可见）、角色存档（五维雷达、立即存档、家房休整、lastError 显示）。app.json 页数 = 8，实数对齐；每页 def 带 title + navigationBarTitleText，aix check 0 诊断。
- 分层：`world.js` 纯逻辑核心 + 存档（wx 存储 + localStorage 镜像、校验和、版本），`judge.js` 判定管线（拍照→arrayBuffer+分块 btoa→LanguageModel promptStreaming 轮询→JSON schema 校验），`sense.js` 朝向/定位，`draw.js` 绘制语言，`err.js` 裸码单点定义。规则归代码、叙事归 LLM；照片与 data URL 永不落盘。
- 世界观：字界/物灵/蚀影/补字。P1 基调（温暖补字）/P2 货币名（界尘）/P3 五维名（洞察/脚力/巧手/身法/亲和）未拍板，用工作名默认，README 注明待定。
- 任务只指向玩家自建房间与实体；物灵只从物生；无锚点房不接方位指引；定位/朝向失败不挡建房并如实标注（方向手动指定记 dirSource）。
- 输入：滑动选、单击/点头执行、双击返回、转头选门。**模拟器实测**：滑动只送 keyup 不送 keydown、Enter 通、无点头/朝向——8 页 keydown+keyup 双监听去重（真机成对只处理一次），模拟器 DEMO 闭环走通；动作项为非交互 view（宿主无可聚焦按钮可默认激活，滑动/返回不误执行），执行只认 Enter/点头；房间页选门取消后 900ms 内第二记 Backspace 吞掉，双击只退一层。
- 存档：探针存储站模拟器全过（双后端 500KB、2400B 房间块无损）；preview 存储随会话重置（截图 19 如实记录），真机跨会话与配额待真机一轮。
- Studio 导入后须把同名 Draft 改名为 RealMUD 再打包（README 提审节已注明）。

## Technical honesty

- preview/模拟器无相机、传感器、LLM：建房走 DEMO/离线模板并如实标注，对话出 E6001 + 离线兜底，罗盘出 E7001，GPS 出 E7002——不模拟结果。真实判定质量、朝向误差、ASR、存档跨会话只能来自真机一轮。
- DEMO 世界是模板房间（source=demo），与真实世界存档互斥：已有真实世界时拒绝覆盖。

## Permissions

- `CAMERA` — 拍照建房定格判定。
- `GEOLOCATION` — 房间锚点与地图方位距离。
- `RECORD_AUDIO` — 物灵语音对话 ASR。
与 app.json 声明一致。

## Validation

- v1.0.0 静态检查：JSON 解析、全部 .js 与 8 页 setup 语法、禁用 API grep 0、纯白 0、aix check 0 诊断。
- preview 脚本化走查 DEMO 闭环 19 张截图逐张自审两遍（重叠/裁切已修）；keyup-only 与 keydown+keyup 去重实测（焦点各移正确步数）；15 秒演示视频 ffprobe 校验。
- 真机一轮待 GO：导入改名 RealMUD → 打包 → 更新资源包 → 拍照建房/朝向连房/语音对话/存档重进逐项验，裸码带回。
