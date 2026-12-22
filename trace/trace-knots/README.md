# 绳结描红

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-trace-knots
```

AIX 直链下载（v1.1.0）：[trace-knots.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/trace-knots.aix)

![绘制图](../../screenshots/trace-knots/proposal-trace-knots-drawn.png)

一根绳贯穿六页：今日页当前结的绳线结形大图居中、步进绳珠在侧，结集四结绳线小景并排，练习页中央范本按结种画真实绳线走向（平结双半结、八字双环、双渔人对顶双圈、称人结大圈、蝴蝶双耳、单结、接绳绕圈、活结活尾），验形页取景框框住结形、三粗查绳签在侧，结算页双向拉紧收尾。TR05，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

出门露营或教孩子系鞋带前，把一个结从头打到对：每步范本浮在眼前，照着用真绳打，打完举到眼前拍照验形，打错当步就知道。

## 为什么是眼镜

手机要掏出来低头看、还要腾手翻页，手表屏幕装不下范本与步骤，耳机只能念不能对照形状；眼镜把范本画在视线正前方，双手全程在做事，做完一步举到眼前就验。

## 功能

8 个结共 42 步：平结 5 步、八字结 4 步、双渔人结 6 步、称人结 7 步、蝴蝶结 5 步、单结 4 步、接绳结 6 步、活结 5 步；每步有步名、要点、目标结形、粗查清单与线条范本。

## 场景

一根绳贯穿六页：今日页当前结的绳线结形大图居中、步进绳珠在侧，结集四结绳线小景并排，练习页中央范本按结种画真实绳线走向（平结双半结、八字双环、双渔人对顶双圈、称人结大圈、蝴蝶双耳、单结、接绳绕圈、活结活尾），验形页取景框框住结形、三粗查绳签在侧，结算页双向拉紧收尾。

## 方向构成

中央范本 + 边上步骤 + 做一步验一步：范本是本系列自绘线条示意图，步骤以绳珠/盘珠进度呈现，拍照验收只查粗项，判定后本人三选覆盖，进度跨会话落盘、半成品断点续练。

## 眼镜独占能力

第一视角解放双手：滑动只移焦点、单击或点头执行（验形页点头 = 拍照）；CAMERA 逐步拍照接线见下，失败一律报裸码不静默，看不清如实说看不清。

## 页面

| page | scene |
|---|---|
| check | 取景框内结形 + 三粗查绳签 |
| finish | 结形拉紧收尾 + 结算记录 |
| gallery | 四结绳线小景并排 |
| index | 当前结绳线大图 + 步进绳珠 |
| practice | 中央绳线范本 + 要点粗查 |
| progress | 四结绳线小景 + 进度汇总 |

## 内容集

8 个结共 42 步：平结 5 步、八字结 4 步、双渔人结 6 步、称人结 7 步、蝴蝶结 5 步、单结 4 步、接绳结 6 步、活结 5 步；每步有步名、要点、目标结形、粗查清单与线条范本。

## 跨会话持久化

`trace.trace-knots.v1`（完成次数、断点步、改判数、lastItem）；跨页交接键 `trace.knots.tmp`；最近错误 `lastError`

## 权限

CAMERA

## 手势映射

| gesture | action |
|---|---|
| 滑动 | 移动焦点（只移焦点，不执行） |
| 单击 | 执行当前焦点 |
| 双击 | 返回上一层（只退一层） |
| 点头 | 主确认（验形/对位页 = 拍照） |

## 错误码

E1001、E1002、E1003、E1007、E1009、E2013、E5001、E5002、E6001、E6002、E6011、E8001、E9001

## 判定说明

只查粗项：圈数、穿向、收尾位置三类，不评美观、不打分；LLM 会认错、会看不清，看不清如实说重拍，判定后本人三选（算过 / 不算过 / 重拍）覆盖落盘；没验过不许凭空算过，步只在算过时 +1。

## 诚实边界

定格判定，非连续追踪：只在每步结束拍一张照片验收，不盯打结过程、不做实时纠偏。预览截图为模拟器画面；相机拍照、LLM 判定与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-trace-knots-check.png](../../screenshots/trace-knots/preview-trace-knots-check.png)
![preview-trace-knots-finish.png](../../screenshots/trace-knots/preview-trace-knots-finish.png)
![preview-trace-knots-gallery.png](../../screenshots/trace-knots/preview-trace-knots-gallery.png)
![preview-trace-knots-index.png](../../screenshots/trace-knots/preview-trace-knots-index.png)
![preview-trace-knots-practice.png](../../screenshots/trace-knots/preview-trace-knots-practice.png)
![preview-trace-knots-progress.png](../../screenshots/trace-knots/preview-trace-knots-progress.png)

## 提审资料

Feature Description: 绳结描红练习：8 个结共 42 步，每步的绳结线条范本浮在眼前，照着用真绳打，打完把绳举到眼前拍照，只查圈数、穿向和收尾位置，过了才进下一步；判定后可由本人三选覆盖，半成品下次续练，完成次数跨会话保存。

Opening Message: 今天打一个结：一段一打，一打一验，打错当步就知道。

Preview Media: [preview-trace-knots-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/trace-knots/preview-trace-knots-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 绳结描红 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | TR05 |
| 状态 | 未真机验证 |
