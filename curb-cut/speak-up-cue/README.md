# 开口提示卡

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-speak-up-cue
```

**AIX 直链下载**（最新 v1.1.0）：[speak-up-cue.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/speak-up-cue.aix)

![机制绘制图：左下小人剪影开口，声波弧一圈圈扩向右上，六个场景是声波阶梯上到达的小景，当前提示句在声波中心大字呈现](../../screenshots/speak-up-cue/proposal-speak-up-cue-drawn.png)

> *声音爬的楼梯，就是界面。* CC18 · 路缘坡。v1.1.0 界面画成开口声波阶梯：画面左下小人剪影开口，声波弧一圈圈扩向右上，六个场景（家里/办公室/餐厅/医院/教室/电话）是声波阶梯上到达的小景，当前提示句在声波中心大字；跟读页当前示范句在声波环中心大字清晰呈现；记录页每次对话是一根声波柱，听清的高而亮、重说的矮而暗。

## 为什么做它 — 开口前那一秒

平时说话声音太小的人，难的不是没话说，是开口前那一秒：这句话要多大声、慢还是快、朝着谁说。等对方说「你说什么」，再重复一遍，声音往往更小。

这个智能体把提醒放在开口之前。选场面，先看一眼提示卡（慢一点/大声一点/面向对方）；平时跟读一句示范句练声量并自评；每次对话后确认一次对方听清没有，听清率慢慢累计。提示、练习、确认，三环都服务于「被听见」这一件事。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：提示卡 App 要掏出来解锁，面对面说话时低头看手机，本身就把声音压小了。
- **手表**：抬腕看一句提示可以，但示范句大字、场景小景和听清率挤不进小表盘，还要另一只手点。
- **耳机**：能念示范句，但念出来的句子没有字形参照，跟读时对不上口型与节奏；提示也只剩声音，没有眼前那张卡。
- **眼镜**：提示句大字就在视线里，开口前瞄一眼不打断对视；示范句听一遍、跟读一遍、自评大/正好/小，全程不用手。卡出现在开口之前、眼睛所在的地方。

## 功能

平时说话声音太小的人，开口前先看一眼提示卡，跟读一句示范句练声量，每次对话后确认对方是否听清。进提示卡选场面 → 跟读页听示范、跟读、自评 → 对话后在记录页确认听清或重说，听清率累计变化，闭环可天天反复用。

## 场景

平时说话声音太小的人，开口前先看一眼提示卡，跟读一句示范句练声量，每次对话后确认对方是否听清。

## 方向构成

路缘坡。场景核心是声音偏小者在日常对话中被听见的需求，提示卡、跟读自评、对话确认三环都服务于这一环，不是功能拼盘。

## 眼镜独占能力

眼前分步指引加免手持闭环：提示句与示范句大字画在视线中心，滑动移焦点、点按或点头确认，对话中不用掏手机、不低头。接线：无权限声明；示范句与提示用宿主 TTS 播报（speechSynthesis，永不设置 utterance 的 lang），失败报 E3005；不调用相机与定位。本机不测量声压、不测分贝——听清率来自对话后本人确认，自评来自本人感受，都不是仪器测量。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 声波阶梯：左下小人开口，声波弧扩向右上，六场景小景在阶梯上，当前提示句在声波中心大字 |
| pages/check | 当前示范句在声波环中心大字清晰呈现，下方六句位置点与上次自评 |
| pages/record | 声波柱列：每次对话一根柱，听清高而亮、重说矮而暗，顶部听清率大字 |

## 内容集

场面 6 个：家里（慢一点, 让家人听清每个字）、办公室（大声一点, 盖过空调声）、餐厅（面向对方, 别对着桌子说话）、医院（慢一点, 把症状说清楚）、教室（大声一点, 让后排也听见）、电话（对着话筒, 语速放慢）；三类提示在 6 场面中各出现两次。示范句 6 句：「请帮我倒一杯水, 谢谢。」「我想预约明天下午三点。」「请问去火车站怎么走?」「这件衣服有没有大一号的?」「麻烦您说慢一点, 我没听清。」「今天天气真好, 适合出去走走。」自评（大/正好/小）与确认记录（听清/重说）按实际条数计。

## 跨会话持久化

存储键 `speakUpCueV1`（选中场面、自评数组、听清数、对话总数、确认记录数组、lastError）。

## 权限

无。TTS 用宿主固定音色，永不设置 utterance 的 `lang`；不调用相机与定位。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（跟读练习/听示范/大/正好/小/听清了等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选场面页进跟读，跟读页听示范，记录页记听清） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时在镜片画面显示裸码，最近一次错误写入持久数据的 `lastError`（含码、本台 slug、版本、原文）。本台可能出现的码：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取/解析异常）
- `E3005` 朗读失败（TTS speak 异常）
- `E8001` 页面跳转失败（navigateTo/navigateBack 异常）

## 判定说明

路缘坡一台：提示卡、跟读自评、对话确认三环同属「被听见」一个场景，不与测分贝类工具同体——本机明确不测声压，判定靠本人确认与自评，内容集逐项可数（6 场面、6 示范句）。

## 诚实边界

- **本机不测量声压、不测分贝——听清率来自对话后本人确认，不是仪器测量。** 跟读自评同样来自本人感受，不是仪器测量。
- 提示卡与示范句是内置内容，不诊断嗓音问题，不给出医疗结论。
- 本台是生活辅助，不替代医疗诊断与治疗建议。嗓音持续异常请咨询专业医生。
- 预览中 TTS 是否出声取决于宿主；自评与确认记录在预览里可真实写入。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-speak-up-cue-index.png](../../screenshots/speak-up-cue/preview-speak-up-cue-index.png)
![preview-speak-up-cue-check.png](../../screenshots/speak-up-cue/preview-speak-up-cue-check.png)
![preview-speak-up-cue-check-s2.png](../../screenshots/speak-up-cue/preview-speak-up-cue-check-s2.png)
![preview-speak-up-cue-record.png](../../screenshots/speak-up-cue/preview-speak-up-cue-record.png)

## 提审资料

### Feature Description

开口提示卡：声音偏小者的说话帮手。6 场面提示卡（家里/办公室/餐厅/医院/教室/电话）开口前大字提醒，6 示范句听一遍跟读一遍并自评大/正好/小，每次对话后确认听清或重说并累计听清率，记录跨会话保存。界面画成声波阶梯，当前句在声波中心大字。本机不测量声压、不测分贝，听清率来自本人确认，不是仪器测量。

### Opening Message

开口前先看一眼提示卡。选场面、跟读一句、对话后确认一次，慢慢把声音练到能被听清。

### Preview Media

[preview-speak-up-cue-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/speak-up-cue/preview-speak-up-cue-video.mp4)
![preview-speak-up-cue-index.png](../../screenshots/speak-up-cue/preview-speak-up-cue-index.png)
![preview-speak-up-cue-check.png](../../screenshots/speak-up-cue/preview-speak-up-cue-check.png)
![preview-speak-up-cue-record.png](../../screenshots/speak-up-cue/preview-speak-up-cue-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版声波阶梯界面（三页 canvas：场景小景与提示大字、示范句大字跟读、声波柱记录）；机制绘制图 proposal-speak-up-cue-drawn.png；15 秒预览视频（本台原无视频，本版补录）；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、TTS 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 初版；6 场面提示卡、6 示范句跟读自评、对话确认与听清率累计、跨会话持久化

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
