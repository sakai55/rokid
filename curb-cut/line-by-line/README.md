# 逐行读

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-line-by-line
```

**AIX 直链下载**（最新 v1.1.0）：[line-by-line.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/line-by-line.aix)

![机制绘制图：横线纸面上探照灯光带横贯，当前一行大字居中，上下行虚影渐隐，页角卷起](../../screenshots/line-by-line/proposal-line-by-line-drawn.png)

> *一行尺就是界面，光带走到哪一行，眼睛就读哪一行。* CC15 · 路缘坡（CC）。v1.1.0 界面画成一张横线纸：当前一行放大成探照灯光带横贯整页、大字居中，上一行与下一行只留虚影，点头进下一行时页角卷得更深，进度点沿页脚排开。文章一览是三册带书签缎带的装订本，记录页是读完的书脊列。

## 为什么做它 — 串行发生在整页文字面前

阅读障碍者读纸质文件时，难的不是认字，是守住行：整页文字一起涌进来，眼睛在行与行之间滑走，读到一半不知道自己在哪一行，只能从头再来。

这个智能体把整页收成一行。同一时刻视线内只有当前一行大字，上一行和下一行压成虚影——知道来路和去向，但不抢注意力。点头进下一行，读错了回上一行，读完整篇记一条记录。行进的节奏由读的人自己点头决定，不被页面推着走。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：逐行阅读 App 要一只手举着、另一只手点下一行，眼睛还要在纸面和屏幕之间来回跳。
- **手表**：屏幕装不下一行完整的大字，抬腕的姿势也读不久。
- **耳机**：能把文字念出来，但那是听，不是读；自己读的练习和确认感被拿走了。
- **眼镜**：大字就在视线轴上，双手扶着纸或空着，点头就是翻行。光带画在正看着的地方，一行尺与视线同轴——这正是路缘坡的用意：为少数人的行进方式铺的坡道，所有人读长文件时都用得上。

## 功能

一次只读一行：3 篇内置样例文章（8/10/9 行）逐行呈现，点头或点按进下一行，可回上一行，语音播报当前行，读完记一条记录并跨会话保存。

## 场景

阅读障碍者读纸质文件时一次只看一行、点头进下一行、不串行。

## 方向构成

路缘坡（CC）。为阅读障碍者的一行制阅读铺路：整页文字不上屏、当前行大字独占光带、进退行靠点头与点按，节奏归读者。每个方向在场景里承担不可替代的一环，非功能拼盘。

## 眼镜独占能力

第一视角大字呈现加免手持点头闭环。接线写实：无清单权限（app.json permissions 为空），相机零调用，不声称读过相机内容；用宿主语音播报（speechSynthesis，失败 E3005）与点头检测（onHeadGesture 的 nod 等价主确认），镜腿滑动移焦点、点按执行。换成手机 App 同样流程要一只手加视线往返，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 横线纸上三册装订本，书签缎带垂下，选中的一册亮起并放大光圈 |
| pages/lines | 横线纸面与探照灯光带：当前行大字居中（字号按行长自适应、整行必在画布内），上下行虚影，页角随进度卷起，进度点沿页脚 |
| pages/record | 书架上的书脊列，每读完一篇多一册，最新一册最亮，旁置台灯 |

## 内容集

内置样例文章 3 篇、共 27 行（出门清单 8 行、菜市场买菜 10 行、给家人打电话 9 行）；读完记录按实际条数计，记录页显示最近 6 条与总数。

## 跨会话持久化

存储键 `lineByLineV1`（选中文章、完成记录数组、`lastError`）。

## 权限

无。TTS 与传感器不需要清单权限，相机零调用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（逐行读／下一行／上一行／语音播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（文章页进下一行） |
| 双击 | Backspace | 返回上一页（子页） |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入抛错）
- `E3005` 播报失败（TTS speak 抛错）
- `E8001` 页面切换失败（navigateTo/navigateBack 抛错）

注：本台读取走 `_rawLoad` 静默兜底，读取抛错不发码（存量行为，v1.1.0 未改机制）。

## 判定说明

一行制判定：同一时刻视线内只呈现一行大字，整页文字不上屏；上下行虚影只作方位参照，不构成第二行可读文字。当前行字号按行长自适应（最长 13 字约 30px），整行完整落在 452px 画布内，不截断、不溢出。

## 诚实边界

- 本版只提供内置样例文章的逐行扶行。拍照后自动切分整页文字的功能不在本版声称内，不声称读过相机内容。
- 一行制：同一时刻视线内只呈现一行，整页文字不上屏。
- 生活辅助用途，不替代医疗诊断与治疗建议。
- 光带与页角卷起是进度描画，不对应真实纸张状态；预览中点头与播报不可达真机效果，真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-line-by-line-index.png](../../screenshots/line-by-line/preview-line-by-line-index.png)
![preview-line-by-line-lines.png](../../screenshots/line-by-line/preview-line-by-line-lines.png)
![preview-line-by-line-record.png](../../screenshots/line-by-line/preview-line-by-line-record.png)
![preview-line-by-line-lines-s2.png](../../screenshots/line-by-line/preview-line-by-line-lines-s2.png)
![preview-line-by-line-record-s2.png](../../screenshots/line-by-line/preview-line-by-line-record-s2.png)

## 提审资料

### Feature Description

Line by line: reading support that shows exactly one large line at a time inside a spotlight band on a ruled page. Three built-in sample passages (8, 10 and 9 lines), nod to advance, back to re-read, spoken line on request, persisted finish records shown as book spines.

### Opening Message

慢慢读，一次只读一行。点头就进下一行，读错了可以回上一行。

### Preview Media

[preview-line-by-line-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/line-by-line/preview-line-by-line-video.mp4)
![preview-line-by-line-index.png](../../screenshots/line-by-line/preview-line-by-line-index.png)
![preview-line-by-line-lines.png](../../screenshots/line-by-line/preview-line-by-line-lines.png)
![preview-line-by-line-record.png](../../screenshots/line-by-line/preview-line-by-line-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版一行探照灯带界面（三页 canvas：装订本选文、光带大字逐行、书脊记录）；机制绘制图 proposal-line-by-line-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做，错误码清单按代码实况修正（删去代码中不存在的 E5002 并注明读取静默兜底）
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；阅读障碍者读纸质文件时一次只看一行、点头进下一行、不串行

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
