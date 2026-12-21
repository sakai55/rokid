# 海鲜市场选摊

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-seafood-market
```

**AIX 直链下载**（最新 v1.1.0）：[china-seafood-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-seafood-market.aix)

![机制绘制图：碎冰台剖面，长冰台铺满碎冰纹，六个摊位是冰上的鱼、虾蟹、贝、干鱿鱼、带鱼、调料包小景，选中件被夹到台边秤盘上称重](../../screenshots/china-seafood-market/proposal-china-seafood-market-drawn.png)

> *冰台就是界面，选中的海鲜上秤。* DI77 · 中国在地 × 指向性 × 注意力。v1.1.0 界面画成海鲜摊的碎冰台剖面：长冰台铺满碎冰纹，六个摊位是冰上小景（活鱼、虾蟹、贝类、干鱿鱼、冰鲜带鱼、调料包），转头选中哪一摊，那一件就被夹到台边秤盘上称重；确认页秤盘放大、四项确认是盘下挂签，买完盖印；记录页买过的件一件件摆回冰台，台面越摆越满。

## 为什么做它 — 双手提袋的时候，清单在口袋里等于没有

海鲜市场里两只手都提着袋子，脚下是水，摊位前还要挑、要看鳃、要确认活蹦。买什么、确认到哪一步，全靠脑子记；掏手机看清单，要先找地方放袋子。漏确认一项，回家才发现鱼不新鲜、贝壳张着口。

这个智能体把顺序倒过来：转头选摊，点头逐项确认——看今日、挑、确认新鲜、付钱记一笔，四项全确认才记买完。手继续提袋，眼睛继续看鱼，确认进度挂在秤盘下面一目了然。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：清单再全也要一只手、一次解锁，在湿滑的市场里还要防摔。
- **手表**：抬腕能看下一项，逐项确认要点按，另一只手正提着袋子。
- **耳机**：能念确认项，但六个摊位摆在哪、确认到第几项，没有画面参照。
- **眼镜**：冰台和秤盘就在视线里，转头到哪个摊位就选哪个摊位，点头即确认，确认签一张张翻过去。

指向性在这里是操作本体：**头转向哪一摊，秤盘上就称哪一件。** 注意力则落在四项确认上，一项不漏才盖印。

## 功能

中国海鲜市场买海鲜的人双手提袋、不用掏手机，靠转头选摊、点头逐项确认 4 项，买完记一次。选摊、确认、盖印、记录，四步闭环可逐摊反复用。

## 场景

海鲜市场双手提袋买海鲜，逐摊挑货确认，不掏手机、不漏项。

## 方向构成

中国在地 × 指向性（转头选摊）× 注意力（逐项确认）。

## 眼镜独占能力

视线与头部方向协调：双手提袋时无法掏手机，转头到哪个摊位就选哪个摊位，点头即确认。接线：pages/index/index.ink 的 _startSensor（AbsoluteOrientationSensor 存在性守卫）＋_onYaw（回正 armed 门，转头一次只切一摊）＋ onHeadGesture 点头触发 primaryTap；detail 页点头逐项确认，4 项全确认后 finishTap 写记录。无传感器时用绘制标签选摊兜底。换成手机 App，双手提袋的姿态下流程就断了。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 碎冰台剖面：遮阳棚与吊灯下长冰台，六摊小景两排摆在冰上（后排冰架），选中件夹到台边秤盘称重 |
| pages/detail | 秤盘放大居中，选中件在盘里，表盘指针随确认项数走，四张确认签挂在盘下，买完盖「买完」印 |
| pages/record | 同一冰台，买过的件按摊位小景一件件摆回台面，台下装满度条 |

## 内容集

摊位 6 个 × 确认项 4 项 ＝ 24 个确认项：

- 活鱼摊：看今日活鱼 / 挑一条鲈鱼 / 确认鱼鳃鲜红 / 付钱记一笔
- 虾蟹摊：看今日虾蟹 / 挑一斤大虾 / 确认虾蟹活蹦 / 付钱记一笔
- 贝类摊：看今日贝类 / 挑一斤花蛤 / 确认贝壳紧闭 / 付钱记一笔
- 干货摊：看今日干货 / 称半斤鱿鱼干 / 确认干度晒透 / 付钱记一笔
- 冰鲜摊：看今日冰鲜鱼 / 挑一条带鱼 / 确认鱼眼清亮 / 付钱记一笔
- 调料摊：看今日调料 / 买一包海鲜料 / 确认配料齐全 / 付钱记一笔

## 跨会话持久化

存储键 `chinaSeafoodMarketV1`（已选摊位、买完记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开摊位/确认一项/完成/看记录/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头 | AbsoluteOrientationSensor yaw | 选摊页左转切上一摊、右转切下一摊，回中后才能再切 |
| 点头 | onHeadGesture('nod') | 主确认（选摊页打开摊位，确认页确认一项） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

与指向性选点家族同属转头选、点头确认骨架，但内容集是海鲜市场六摊 × 四项确认，判定为四项全确认才记买完，与其他选摊/选点台无同名内容。

## 诚实边界

- 价格与新鲜程度以现场摊位为准，内置清单为示例；确认是本人逐项核对的记录，不代替验货。
- 无传感器时可用绘制标签选摊；传感器失败报 E7001，不假装在读头向。
- 秤盘指针随确认项数走，是进度示意，不是称重读数；不编造斤两与价格。
- 预览宿主无头部传感器：转头选摊在预览中不可达，靠标签走完流程；真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-seafood-market-index.png](../../screenshots/china-seafood-market/preview-china-seafood-market-index.png)
![preview-china-seafood-market-detail.png](../../screenshots/china-seafood-market/preview-china-seafood-market-detail.png)
![preview-china-seafood-market-detail-s2.png](../../screenshots/china-seafood-market/preview-china-seafood-market-detail-s2.png)
![preview-china-seafood-market-record.png](../../screenshots/china-seafood-market/preview-china-seafood-market-record.png)

## 提审资料

### Feature Description

海鲜市场双手提袋买海鲜：碎冰台剖面就是界面，六个摊位（活鱼/虾蟹/贝类/干货/冰鲜/调料）是冰上小景，转头选摊、选中件上秤盘，点头逐项确认看今日、挑、确认新鲜、付钱记一笔四项，全确认盖印记买完，记录摆回冰台看装满度。双手不用放下袋子，确认一项不漏。无头部传感器时可用绘制标签选摊，传感器失败给裸错误码。

### Opening Message

冰台摆好了，转头选摊、点头逐项确认，四项全过就盖印买完。

### Preview Media

[preview-china-seafood-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-seafood-market/preview-china-seafood-market-video.mp4)
![preview-china-seafood-market-index.png](../../screenshots/china-seafood-market/preview-china-seafood-market-index.png)
![preview-china-seafood-market-detail.png](../../screenshots/china-seafood-market/preview-china-seafood-market-detail.png)
![preview-china-seafood-market-record.png](../../screenshots/china-seafood-market/preview-china-seafood-market-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版碎冰台界面（三页 canvas：六摊冰上小景与台边秤盘、秤盘放大与四张确认签盖印、冰台装满度记录）；机制绘制图 proposal-china-seafood-market-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；6 个摊位 × 4 项确认、转头选摊与点头逐项确认、买完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
