# 摆盘描红

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-trace-plating
```

AIX 直链下载（v1.1.0）：[trace-plating.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/trace-plating.aix)

![绘制图](../../screenshots/trace-plating/proposal-trace-plating-drawn.png)

盘面俯视贯穿六页：今日页当前构图的盘面大图居中（红烧肉方阵、清蒸鱼长盘、凉菜三区、水果环形、便当方格、面条深碗、沙拉绿叶底、点心长盘各画各的盘形分区），构图集四盘并排，练习页中央盘面范本加步进盘珠，对位页取景框框住盘面、三差异盘签在侧，结算页成盘冒热气。TR07，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

家宴上桌前照着范本把一盘菜摆出餐馆样子：每步盘面分区浮在眼前，摆完举到眼前拍照对位，过与不过你自定。

## 为什么是眼镜

手机要掏出来低头看、还要腾手翻页，手表屏幕装不下范本与步骤，耳机只能念不能对照形状；眼镜把范本画在视线正前方，双手全程在做事，做完一步举到眼前就验。

## 功能

8 套构图共 41 步：家常红烧肉摆盘 6 步、清蒸鱼摆盘 5 步、凉菜拼盘 5 步、水果拼盘 6 步、便当摆盘 6 步、面条摆盘 4 步、沙拉摆盘 5 步、点心摆盘 4 步；每步有步名、要点、目标摆位与线条范本。

## 场景

盘面俯视贯穿六页：今日页当前构图的盘面大图居中（红烧肉方阵、清蒸鱼长盘、凉菜三区、水果环形、便当方格、面条深碗、沙拉绿叶底、点心长盘各画各的盘形分区），构图集四盘并排，练习页中央盘面范本加步进盘珠，对位页取景框框住盘面、三差异盘签在侧，结算页成盘冒热气。

## 方向构成

中央范本 + 边上步骤 + 做一步验一步：范本是本系列自绘线条示意图，步骤以绳珠/盘珠进度呈现，拍照验收只查粗项，判定后本人三选覆盖，进度跨会话落盘、半成品断点续练。

## 眼镜独占能力

第一视角解放双手：滑动只移焦点、单击或点头执行（验形页点头 = 拍照）；CAMERA 逐步拍照接线见下，失败一律报裸码不静默，看不清如实说看不清。

## 页面

| page | scene |
|---|---|
| check | 取景框内盘面 + 三差异盘签 |
| finish | 成盘冒热气 + 结算记录 |
| gallery | 四盘并排 |
| index | 当前构图盘面大图 + 步进盘珠 |
| practice | 中央盘面范本 + 要点 |
| progress | 四盘并排 + 进度汇总 |

## 内容集

8 套构图共 41 步：家常红烧肉摆盘 6 步、清蒸鱼摆盘 5 步、凉菜拼盘 5 步、水果拼盘 6 步、便当摆盘 6 步、面条摆盘 4 步、沙拉摆盘 5 步、点心摆盘 4 步；每步有步名、要点、目标摆位与线条范本。

## 跨会话持久化

`trace.trace-plating.v1`（完成次数、断点步、改判数、lastItem）；跨页交接键 `trace.plating.tmp`；最近错误 `lastError`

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

自评描红：LLM 只给三粗项差异提示（主菜落位、色块分区、留白边距），不复述盘中菜品、不评口味、不打分；看不清如实说重拍，过与不过由本人三选（算过 / 再摆一张 / 跳过）定夺，跳过记 skips 与改判。

## 诚实边界

定格对位，非连续追踪：只在每步结束拍一张照片，不盯摆盘过程。预览截图为模拟器画面；相机拍照、LLM 差异提示与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-trace-plating-check.png](../../screenshots/trace-plating/preview-trace-plating-check.png)
![preview-trace-plating-finish.png](../../screenshots/trace-plating/preview-trace-plating-finish.png)
![preview-trace-plating-gallery.png](../../screenshots/trace-plating/preview-trace-plating-gallery.png)
![preview-trace-plating-index.png](../../screenshots/trace-plating/preview-trace-plating-index.png)
![preview-trace-plating-practice.png](../../screenshots/trace-plating/preview-trace-plating-practice.png)
![preview-trace-plating-progress.png](../../screenshots/trace-plating/preview-trace-plating-progress.png)

## 提审资料

Feature Description: 摆盘描红练习：8 套构图共 41 步，每步的盘面分区范本浮在眼前，照着摆真盘，摆完举到眼前拍照，只提示主菜落位、色块分区、留白边距三项差异，过与不过你自定；半成品下次续摆，完成次数跨会话保存。

Opening Message: 今天摆一盘：一步一摆，一摆一对，过与不过你自定。

Preview Media: [preview-trace-plating-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/trace-plating/preview-trace-plating-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 摆盘描红 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | TR07 |
| 状态 | 未真机验证 |
