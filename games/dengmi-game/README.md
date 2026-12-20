# 元宵灯谜

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-dengmi-game
```

**AIX 直链下载**（最新 v1.1.0）：[dengmi-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/dengmi-game.aix)

![机制绘制图：大圆窗棂为底，十二张谜签垂挂窗下，选中签展开放大，谜面竖排签上](../../screenshots/dengmi-game/proposal-dengmi-game-drawn.png)

> *窗棂就是界面，谜签挂在窗下。* GA52 · 中国在地 × 游戏 × 指向性（头部方向）。v1.1.0 界面画成元宵夜的一扇圆窗：窗棂的同心圈与放射棂条铺满画面，十二张谜签垂挂在窗下的绳上，选中的一张被提起来、并在右侧展开放大成一张大签；猜谜页谜面写在居中垂挂的签上，四个选项是签下展开的窗格扇面，头向哪边扇面就亮哪一格；记录页猜过的局数是一束系好的谜签，每张签上写着那一局的分数。

## 为什么做它 — 猜灯谜的时候手里端着汤圆

元宵节家庭聚会猜灯谜，从来不是空着手的时候：手里端着汤圆、怀里抱着孩子、围坐一圈轮流念谜面。掏手机选答案，要放下碗、解锁、低头——围坐的气氛先断一半，答案还没选完。

这个智能体把选答案交给头。谜面与四个选项画在眼前，头向左/右转一次只换一个选项，转回正中才能再换一步，绝不转圈；点头确认，正误立刻播报并给一句解析。十二谜猜完结算计分，记录跨会话保存，可反复玩。手继续端碗，人继续围坐。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：答题 App 再顺也要一只手和一次低头，聚会里这正是要避免的。
- **手表**：抬腕看选项、另一只手点选，小屏上四个选项挤成一团。
- **耳机**：能念谜面，但四个选项只能靠听记顺序，选哪个全凭记忆。
- **眼镜**：谜面与扇面选项就在视线里，头部方向本身就是选择器——头偏向哪一格，哪一格亮起；点头即确认。

这也是本台的指向性哲学：**方向不是菜单，是头本身。** 抽掉头动，选答案的闭环就断；按键只是传感器缺失时的兜底，不是主路。

## 功能

元宵节家庭聚会猜灯谜：12 条自撰原创灯谜，每条谜面＋4 选项＋答案解析一句；只用头部方向选答案、点头确认，正误即时播报，12 谜结算计分并跨会话保存记录。开始→出谜→头向选答案→正误计分→12 谜结算→记录，闭环可反复玩。

## 场景

元宵节家庭聚会，家人围坐猜灯谜，只用头动选答案，不掏手机、不放下汤圆碗。

## 方向构成

中国在地 × 游戏 × 指向性（头部方向）。中国在地承载元宵灯谜的家庭场景，游戏承载出谜—计分—结算的完整玩法闭环，指向性承载分段头动选答案与点头确认。

## 眼镜独占能力

视线与头部方向协调：4 个选项靠分段头动选择——从正中向左/右转一次只换一个选项，转回正中后才能再换一步，绝不转圈；点头确认答案。接线写实：pages/play 的 `_startSensor` 用 `AbsoluteOrientationSensor`（frequency 30，`typeof` 守卫）读四元数算 yaw，分左/中/右三区（阈值 ±0.35）驱动 `_stepSel`；传感器报错或启动失败报裸码 E7001 并退到按键换选项。无清单权限：头部方向传感与 TTS 不需要权限，本台不调用相机、麦克风与定位。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 大圆窗棂与窗下垂挂的十二张谜签，选中签提起，右侧大签展开写着谜题名 |
| pages/play | 顶部十二张小签记进度，谜面签居中垂挂，四选项是签下展开的窗格扇面，头向选中的一格亮起；结算时分数写在圆窗中心 |
| pages/record | 猜过的局是一束系好的谜签扇形排开，每张签上写分数，绳结系在签束下 |

## 内容集

自撰原创灯谜 12 条（天上圆盘、屋里四腿、千里说话、夏日清凉、天亮打鸣、池塘粉衣、桌上双棍、蓝天牵线、越洗越小、玻璃亮房、沙漠双峰、藤上玛瑙），每条含谜面＋4 选项＋答案解析一句，答案位置分散在 4 个选项位。谜面均为本台新写，未抄现成谜语集原文。首页只写题目线索，不泄露答案。

## 跨会话持久化

存储键 `dengmiGameV1`（每局结算记录数组 `records`、lastError）。记录只记局数与分数，不记每条对错。

## 权限

无。头部方向传感与 TTS 不需要清单权限，本台不调用相机、麦克风与定位。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单击 | Enter | 执行当前焦点标签（开始猜谜/确认答案/换选项/记录/语音/返回） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 头向左/右 | AbsoluteOrientationSensor yaw | 分段换选项：转一次换一格，回正后再换（猜谜页） |
| 点头 | onHeadGesture('nod') | 主确认（开始 / 确认答案 / 回首页） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（存储读取/解析异常）
- `E3005` 语音播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo / navigateBack 异常）
- `E7001` 头部传感器不可用（AbsoluteOrientationSensor 生成/启动/报错，经 `typeof` 守卫）

## 判定说明

计分只来自玩家自己的头动选择，本台不做任何自动判定；答案解析在确认后播报，猜错也给解析一句，不藏答案。灯谜为本台自撰的游戏内容，不是传统谜语集的收录。

## 诚实边界

- 头部传感器只起辅助作用：缺失时用「换选项」标签按键换选项，游戏仍可玩；传感器报错报 E7001，不假装头动可用。
- 预览宿主无朝向传感器：头动选答案在预览中不可达，只能按键走完流程；结算与记录状态可由按键实走到达。真机验证待完成。
- 记录只记局数与分数，不记每条对错。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-dengmi-game-index.png](../../screenshots/dengmi-game/preview-dengmi-game-index.png)
![preview-dengmi-game-play.png](../../screenshots/dengmi-game/preview-dengmi-game-play.png)
![preview-dengmi-game-play-s2.png](../../screenshots/dengmi-game/preview-dengmi-game-play-s2.png)
![preview-dengmi-game-record.png](../../screenshots/dengmi-game/preview-dengmi-game-record.png)

## 提审资料

### Feature Description

元宵灯谜：元宵节家庭聚会用的猜谜游戏，界面画成圆窗棂与垂挂的谜签。12 条自撰灯谜，每条 4 个选项；家人只用头部方向选答案、点头确认，正误即时播报带解析，12 谜后结算计分并跨会话保存记录。手里端着汤圆也不用掏手机，围坐猜谜不中断。

### Opening Message

元宵节到啦，汤圆端好、眼镜戴好，咱们只用点头摇头猜 12 条灯谜，看谁猜对得多。

### Preview Media

[preview-dengmi-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/dengmi-game/preview-dengmi-game-video.mp4)
![preview-dengmi-game-index.png](../../screenshots/dengmi-game/preview-dengmi-game-index.png)
![preview-dengmi-game-play.png](../../screenshots/dengmi-game/preview-dengmi-game-play.png)
![preview-dengmi-game-record.png](../../screenshots/dengmi-game/preview-dengmi-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版圆窗棂谜签界面（三页 canvas：窗下十二签选谜、谜面签与窗格扇面选项、签束记录）；机制绘制图 proposal-dengmi-game-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、传感器接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 初版；元宵节家庭聚会，只用头部方向猜 12 条自撰灯谜，结算记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
