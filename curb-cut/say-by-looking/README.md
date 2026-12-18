# 看向代说

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-say-by-looking
```

**AIX 直接下载**（最新版）：[say-by-looking.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/say-by-looking.aix)

CC16 · 路缘坡（CC）。失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来。v1.1.0 界面改为视线扇区绘制：眼部原点在左下，视线锥扇形展开指向右侧场景/候选句，选中扇区高亮，点头确认时扇区收束成一束并发出声波（已代说）。

## 预览截图
## 为什么做它 — 眼睛是他们最自由的器官

中风之后、喉部手术之后，或某一天话就是说不出来的时候，人通常靠手机打字或写字板沟通。两种都管用，代价是同一件东西：对话本身。低头、盯着按键，对方看着你的头顶等，然后读一块举过来的屏幕。句子准备好时，它所属的那个瞬间已经过去了。失去的不是信息，是眼神接触——那个说「我在跟你说话」的普通信号。

- **手机**：两张脸之间隔一块屏幕。打字慢，整个过程视线都离开对方。
- **手表**：同样的低头，屏幕更小，手腕还要抬起来。姿势没有任何改变。
- **耳机**：为语音进、语音出而生——它要的正是缺失的那个东西，也没给眼睛任何可选择之物。
- **眼镜**：显示屏就在眼睛所在之处。候选句出现在视线里，确认的点头正是人们说「好」的那个手势，声音朝着脸所指的方向离开。

![视线扇区图：眼部原点在左下，扇区指向右侧场景与四句候选，选中高亮，点头收束成束并发出声波](../../screenshots/say-by-looking/proposal-gaze-sector.png)

**看向即说话。** 这是本作的指向性：不是罗盘方位，而是对话中一张脸的方向。眼睛和头做社交的工作——保持对方的目光、把声音指向他；手指只在镜腿上滑动，在四句之间移动标记。句子以语音到达，在对话的距离上，而眼神接触始终保持。（Spatial Joy 2026 五件之一，动词是 FACE：朝向做称呼。）



![preview-say-by-looking-index.png](../../screenshots/say-by-looking/preview-say-by-looking-index.png)
![preview-say-by-looking-index-scene.png](../../screenshots/say-by-looking/preview-say-by-looking-index-scene.png)
![preview-say-by-looking-phrases.png](../../screenshots/say-by-looking/preview-say-by-looking-phrases.png)
![preview-say-by-looking-phrases-s2.png](../../screenshots/say-by-looking/preview-say-by-looking-phrases-s2.png)
![preview-say-by-looking-spoken.png](../../screenshots/say-by-looking/preview-say-by-looking-spoken.png)
![preview-say-by-looking-record.png](../../screenshots/say-by-looking/preview-say-by-looking-record.png)
![preview-say-by-looking-record-empty.png](../../screenshots/say-by-looking/preview-say-by-looking-record-empty.png)

## 方向构成

- 本 Agent 的方向构成：路缘坡（CC）。每个方向在场景里承担不可替代的一环，非功能拼盘。
- 一句话场景：失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来。

## 结构与功能

3 页，界面均为 canvas 绘制的视线扇区（单色绿、480×352），不是框+字列表：

- `pages/index/` 选场景：6个场景各一片扇区（买药/问路/点餐/买票/找厕所/求助，带线描小图），选中扇区高亮，虚线弧为视线扫掠。
- `pages/phrases/` 选句代说：选中场景的4句固定候选各一片扇区；点头/主确认即 TTS 代说整句、扇区收束成一束+声波显示「已代说」，并记一条记录。
- `pages/record/` 代说记录：最近6条各一道声束扇区（最近一句高亮+声波），空记录为空扇区；总数在信息行。

内容集计数：场景6个；候选句24句（6×4）；代说记录按实际条数计。跨会话持久化：存储键 `sayByLookingV1`（选中项、完成记录数组、`lastError`）。共用绘制/存储/TTS/错误处理在 `lib.js`。

## 手势映射

| 手势（镜腿触控板） | 键事件 | 在本 Agent 中的作用 |
|---|---|---|
| 上滑 / 下滑 | ArrowUp / ArrowDown | 切换扇区（上一/下一个场景或候选句） |
| 点头（头稳时） | `onHeadGesture('nod')` | 主确认：选场景页进入选句；选句页代说选中句；记录页播报条数 |
| 单击 | Enter | 主确认（等价点头） |
| 双击 | Backspace | 返回上一页（子页） |

屏上按钮为点按兜底（选句代说/看记录/下一个/语音播报/返回/替我说这句），与手势等价。

## 权限

无。TTS 与传感器不需要清单权限，相机零调用。

## 诚实边界

- 「看向」指面对对方：眼镜无眼动追踪，本 Agent 不假装有。选择靠镜腿滑动（视野内移动扇区），确认靠点头（单击等价）。
- 候选句是内置定型句，不是现场生成的语言；不声称理解场景或识别眼前的物品。
- 代说只在本人点头/主确认后才出声；对方是否听清以实际为准。
- 生活辅助用途，不替代医疗诊断与治疗建议。
- 未真机验证：点头确认、TTS 可听性、滑动手感待真机一轮。

## 错误码

失败时眼镜屏显裸码、最近一次错误写入持久数据的 `lastError`（含码、本台 slug、版本与原文）。本台可能出现的码：

- `E5001` 记录保存失败（存储写入抛错）
- `E3005` 播报失败（TTS speak 抛错）
- `E8001` 页面切换失败（navigateTo/navigateBack 抛错）
- `E2002` 画布创建/绘制失败（v1.1.0 新增扇区绘制）

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名 | 待回填 |
| Version | 1.1.0 |
| App Category | 待回填 |
| Intent Description | 待回填 |
| Agent ID | 待回填 |
| 状态 | 未真机验证 |

## 提审资料 (Review Submission)

Feature Description: Say by looking: for people who cannot speak in the moment. Face the person in front of you; the gaze sector fans out from your eye to four fixed phrases, a swipe moves the highlighted sector, and one nod narrows it to a beam as the glasses speak the sentence aloud. Six scenes, 24 fixed phrases, on-device records, no permissions.

Opening Message: 说不出来的时候，看向对方、选一句、点一下头，眼镜替你说出来。

Preview Media:
- `preview-say-by-looking-index.png`
- `preview-say-by-looking-index-scene.png`
- `preview-say-by-looking-phrases.png`
- `preview-say-by-looking-phrases-s2.png`
- `preview-say-by-looking-spoken.png`
- `preview-say-by-looking-record.png`
- `preview-say-by-looking-record-empty.png`

> 正式提审需 3–5 个媒体文件且含 ≥1 段视频（≤60 s），视频待 GO 真机录制后补。

Change Log — Build 1.1.0:

- Features added: 视线扇区绘制界面（选场景/选句/记录三页 canvas 绘制：眼部原点、扇区高亮、点头收束+声波、场景线描小图）；已代说状态；记录页显示句文
- Improvements: 每页 def 补 navigationBarTitleText（aix check 无 AIX050）；共用逻辑收进 lib.js
- Fixes: 无（功能逻辑、句集、存储键、错误码裸码与 v1.0.0 一致）

Change Log — Build 1.0.0:

- Features added: 首个版本；失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来
- Improvements: 无（首个版本）
- Fixes: 无（首个版本）
