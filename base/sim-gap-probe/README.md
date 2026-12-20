# sim-gap-probe — 模拟器盲区探针（AIUI Agent）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-sim-gap-probe
```

**AIX 直接下载**（最新版）：[sim-gap-probe.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/sim-gap-probe.aix)

为 Spatial Joy 五件（samgyeop-fine / 现实 MUD / say-by-looking / exit-radar / sound-compass）的真机点而建的合并探针：29 个真机点里实在不能模拟的那批——真实朝向、点头、稳定事件、相机、GPS、TTS、ASR、LLM、麦克风声场、存档、镜腿按键——十一站原子串行量完。命名说明：任务原拟名 sim-probe，但它量的恰恰是模拟器量不到的，叫 sim-gap-probe（模拟器盲区）更贴。**不提审**，只做内部真机验证；不占编号、无系列徽章。

纪律（GO 探针原则）：不用用户操作——待机 12 秒自动开始、站前站后 6 秒自动推进、每站硬超时，零操作走完全程；点头自动逐个探测（Enter 等价兜底，点头通道坏掉也测得到）；原子测试可单独跑（待机滑动选站）也可按序全跑；结果单屏显汇总 + 可选日志回传（无钥匙静默）；屏显当前站/状态/倒计时/活数据与版本号。界面是绘制的仪器面：每站一幅从机制长出的图（罗盘针、点头弧、摆、光圈、锚环、声波、流柱、极坐标声场、存储块、键时序刻度），单色绿 480×352。

## 十一站测什么（预期与判定标准）

| 站 | 测什么 | 关键产出 | 预期 / 判定 |
|---|---|---|---|
| 1 朝向零点 | 面朝固定目标静止 10 秒采样 yaw，再转一整圈复位 | 零点°、圆标准差、最大偏离、漂移（首尾 2 秒均值差）、回转误差 | 标准差 ≤2°、漂移 ≤3°、回转误差 ≤10° 算指向可用；超了说明校准/扇区宽度要放宽 |
| 2 点头误漏 | 15 秒「别点头」左右看/轻摇头计数误触；再 5 次提示点头计认到与延迟 | 误触次/15 秒、认到 x/5、均延迟 ms | 误触 0–1、认到 ≥4/5 为点头确认可用；漏检多则确认通道要加 Enter 兜底 |
| 3 头部稳定 | 10 秒持续转头数 stable 事件误报；3 次转后停住量停下→stable 事件延迟 | 动中误报次数、停稳认到 x/3、均延迟 ms | 动中误报 0、停稳延迟 ≤1.5 秒为「看稳即选」可用 |
| 4 相机判定 | telephoto/wide/default 三模式各拍一张 + 长焦图送大模型数物读字 | 每模式打开/拍照/编码 ms、尺寸、KB；判定 ms、认物数、读字、把握度 | 三模式全成、判定 ≤15 秒为拍照判定体感可接受；某模式 E1010 即该模式不可用 |
| 5 GPS锚点 | 站着不动连定 5 次位（间隔 2 秒） | 每次精度±m 与用时、五点最大散布、首末锚漂 | 最佳精度 ≤20m、散布 ≤30m 为集合点/找车锚定可用；坐标永不落盘/回传/上屏 |
| 6 TTS可听 | 播数字/中文句/英文句三句，听清点头、没听清下滑 | 听清 x/3、播完事件有无与中文句播长 ms | 听清 3/3 为代说/播报可听；无播完事件说明不能靠 onend 排队播报 |
| 7 ASR识别 | 跟读三句中文一句英文 | 每句转写、字吻合 %、识别 ms、首个中间结果 ms、错误原文 | 吻合 ≥80%、≤4 秒为语音命令可用；错误原文用来对 ASR 错误类别（官方无枚举） |
| 8 LLM耗时 | 可用性、建会话、流式生成冷/热两轮 | 建会话 ms、冷/热首字 ms、全文 ms、字数 | 热首字 ≤3 秒为流式体感可用；冷热差大说明要预建会话 |
| 9 麦克风声场 | wearer/far-field/near-field/omnidirectional 四模式 exact 开流各采 3 秒电平；全向再转头一圈按朝向分八桶 | 每模式实际模式/是否回退/RMS/峰值；声场八桶 RMS、峰桶、峰谷比 | exact 全成且实际模式对得上为模式真生效；回退记 E3010；声场峰桶应落在声源方向 |
| 10 存档配额 | 跨会话标记 + localStorage/wx 各 100KB 往返 + OPFS 配额 | 第几次启动、上次启动、往返 ms、OPFS 配额 MB/已用/持久化 | 往返全对、标记跨会话在，为存档载体可用；容量爬坡全量不在本站（见下） |
| 11 镜腿按键 | 单击/下滑/上滑/双击/长按约 3 秒，逐项 6 秒窗口记原始事件 | 每项 code/key、down→up 按住 ms、事件间隔、长按重复次数 | 五项全认到、单击有 down/up 配对、长按重复可数，为手势映射与去重策略定版 |

全程约 5 分钟。结果逐站落盘（`simgap.results.v1`），汇总屏一屏十一行；结果单页三屏（汇总/明细一/明细二）滑动翻，重启不丢。

## 与既有探针的覆盖分工（不重测）

| C 类真机点 | 既有探针已覆盖 | 本探针补 |
|---|---|---|
| 存档跨会话配额 | storage-probe 三套往返+容量爬坡+OPFS 配额+标记；real-mud-probe 存储站 | 第 10 站轻量版（往返+配额+标记），爬坡不重复 |
| 相机成像与判定耗时 | real-mud-probe 判定耗时站（default 拍照分段计时×3）、手势站拍照判定认对率；stream-probe 持续取流/录制/抓帧问模型 | 第 4 站三模式成像对比 + 长焦判定 |
| 真实朝向误差/零点 | real-mud-probe 朝向站（校准后四向相对误差+头稳耗时） | 第 1 站零点/静止漂移/回转复位误差 |
| 点头识别误触漏检 | real-mud-probe 信号诊断（点头原始事件）+ 朝向站点头计数 | 第 2 站误触率与漏检率定量 |
| 头部稳定事件 | real-mud-probe 以 ±10° 停稳 0.8 秒自算头稳 | 第 3 站 onOrientationStabilityChange 事件本身的误报与延迟 |
| GPS 锚点精度 | real-mud-probe 判定站附带一次非阻塞定位精度 | 第 5 站五次定位散布与锚漂 |
| 镜腿手势 code 与间隔 | real-mud-probe 信号诊断五动作原始事件全量 | 第 11 站 down/up 配对、按住时长、间隔、长按重复计数 |
| TTS 可听性 | 无（各台只播不量） | 第 6 站 |
| ASR | 无（dabiaoge 等只用不量） | 第 7 站 |
| LLM 耗时 | real-mud-probe 图片判定耗时；stream-probe 抓帧问模型延迟 | 第 8 站文本流式首字冷/热 |
| 麦克风全向模式与真实声场 | 无（sound-compass 用全向做转头扫描，未量模式真伪与声场） | 第 9 站 |
| 二维码交换链 | qr-capacity-probe 全覆盖 | 不测 |

## GO 真机跑一轮操作说明

1. **导入**：Global AIUI Studio（aiui-global.rokid.com，en-US）Import Project 输入框粘贴顶部导入地址。导入后在 Studio 里把 Agent 改名为「模拟器盲区探针」再打包（手机上显示的名字跟打包时的 Studio 名走）。图标上传仓库 `icons/sim-gap-probe.png`，不要用默认图标。
2. **（可选）配日志回传**：想让结果自动回传，打包前打开 `config.js`，把 `CHANNEL_KEY` 占位符换成真钥（`BASE_URL` 用默认前门不改）；不配则完全静默，靠截屏带回。每次重新导入都要重填，真钥永不回推仓库。
3. **打包**：Device Debug → Repackage and Save，等绿字「Debug version ready」。
4. **更新资源包**：手机 Hi Rokid（海外版）→ 设置 → 开发者选项 → AIUI → 更新眼镜资源包，等「智能体资源包下载成功」。
5. **打开**：戴上眼镜，语音「乐奇，打开模拟器盲区探针智能体」（或在智能体列表里点开）。打开后什么都不用做也会 12 秒自动开始；点头立即开始。
6. **点头逐站**：每站开始前有语音报站名；按屏上提示做动作（转头、点头、跟读、说话数数、按镜腿），站与站之间点头推进，不点头 6 秒自动推进。下滑跳过本站，双击中止（结果已落盘，重开可看）。全程约 5 分钟，建议站在能转身、能说话的地方跑；第 5 站 GPS 室内可能定不到位，失败码本身就是数据。
7. **带回**：跑完停在汇总屏——**截屏这一屏**就带回十一站全部一行数；再点头进结果单，滑动翻明细一/明细二各截一屏，带回逐站明细。哪站出问题把屏上裸码（如 E7008）报回来即可。配了日志钥匙则结果自动回传，截屏可省。

## 手势映射

| 操作 | 行为 |
|---|---|
| 点头（onHeadGesture 'nod'） | 开始 / 下一站 / 结果单翻屏；第 2 站是被测动作；第 11 站跳过当前项；第 6 站 = 听清 |
| 单击（Enter/GlobalHook） | 与点头等价（推进/确认）；第 11 站是被测动作 |
| 下滑（ArrowDown） | 待机选站；运行中跳过本站；第 6 站 = 没听清；汇总屏重跑 |
| 上滑（ArrowUp） | 待机选站；结果单上一屏 |
| 双击（Backspace） | 运行中中止回待机；结果单返回；第 11 站是被测动作 |

每页自行接 onKeyDown/onKeyUp 双监听 + 去重（Simulator 滑动只送 keyup、真机成对、长按重复不执行），不依赖屏幕按钮点按。

## 权限

- `CAMERA`：第 4 站三模式拍照。
- `GEOLOCATION`：第 5 站五次定位（坐标不落盘/不回传/不上屏）。
- `RECORD_AUDIO`：第 7 站 ASR、第 9 站麦克风模式流。注意麦克风模式只作用于 getUserMedia 流，不作用于宿主 ASR——两站分开测正是为此。
- `INTERNET`：可选日志回传的 fetch；按 AIX CLI 检查（AIX033）要求声明。不配钥匙不发任何请求。

## 预览截图

Web 预览无真传感器/相机/GPS/ASR/LLM：对应站如实以裸码失败或超时记数，截图是诚实状态；存储站在预览可真跑（数值是浏览器的）。真机行为以真机一轮为准。

![待机：仪器面 + 十一站进度轨 + 跨会话标记](../../screenshots/sim-gap-probe/preview-sim-gap-probe-standby.png)
![运行中：点头站计数（预览无点头通道，误触 0、漏检如实记）](../../screenshots/sim-gap-probe/preview-sim-gap-probe-running.png)
![汇总屏：十一站一行数（预览失败站显裸码）](../../screenshots/sim-gap-probe/preview-sim-gap-probe-summary.png)
![结果单汇总屏](../../screenshots/sim-gap-probe/preview-sim-gap-probe-result.png)
![结果单明细一（1-6 站）](../../screenshots/sim-gap-probe/preview-sim-gap-probe-result-detail1.png)
![结果单明细二（7-11 站）](../../screenshots/sim-gap-probe/preview-sim-gap-probe-result-detail2.png)

## 真机测试信息（Global AIUI Studio · Device Debug）

| 项目 | 值 |
|---|---|
| Agent Name（Studio） | 待导入后回填（建议改名「模拟器盲区探针」再打包） |
| Version（Build） | 待回填（本地 package.json 1.0.0） |
| App Category | 待回填（建议 Work） |
| Intent Description | 待回填 |
| Agent ID | 待回填 |
| AIX Package Size | 36.72 KB（本地 pack；Studio 打包值待回填） |
| 状态 | 本地已打包 · 待 GO 在 Studio 导入并真机运行 |
| Studio | aiui-global.rokid.com（en-US） |
| 下发方式 | 云端下发 → Hi Rokid（海外版）更新眼镜资源包 |

## 错误码

本台遵循全局错误码表（仓库根 `ERROR-CODES.md` v1.14.0，裸码 E####）。出错时屏显码 + 一行说明，最近一次错误保存在 `lastError`（码 + slug + 版本 + 原文截断），回报时报码即可。测量结果（误触次数、未检出、已记录的模式回退）不算错误。
本台可出：E1001、E1002、E1003、E1007、E1008、E1009、E1010、E2013、E3001、E3002、E3003、E3005、E3006、E3008、E3010、E3011、E5001、E5002、E5003、E5005、E6001、E6002、E6003、E6005、E6011、E7001、E7002、E7003、E7006、E7008、E8001、E8004、E9001。

## 本地命令

```bash
~/tools/bin/aix check .          # 零诊断
~/tools/bin/aix pack . -o ../../aix/sim-gap-probe.aix
~/tools/bin/aix preview . --html-out artifacts/preview.html
```

## 提审资料 (Review Submission)

本 Agent 是开发探针，不计划提审上架；以下按 SOP 留档。

### Feature Description

模拟器盲区探针：十一站原子串行量真机数——朝向零点漂移、点头误漏、头部稳定事件、相机三模式判定、GPS 锚点散布、TTS 可听、ASR、LLM 流式耗时、麦克风四模式与全向声场、存档往返配额、镜腿按键 code 与间隔。点头推进，零操作走完，结果单屏显汇总。

### Opening Message

点头开始十一站（12 秒后自动开始）。按屏上提示转头、点头、跟读、说话、按镜腿；下滑跳站，双击中止。跑完汇总屏截屏即带回全部数。

### Preview Media

- 图片：`screenshots/sim-gap-probe/` 下 6 张（待机 / 运行中 / 汇总 / 结果单三屏）
- 视频：探针不提审，可略

### Change Log

#### v1.0.0（2026-12-20）

- Features added：十一站合并探针建成（朝向/点头/稳定/相机/GPS/TTS/ASR/LLM/麦克风/存档/按键），点头推进+全程硬超时，结果落盘+汇总屏+三屏结果单，可选日志回传（无钥匙静默）。
