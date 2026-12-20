# 早市选摊指南

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-morning-market
```

**AIX 直链下载**（最新 v1.1.0）：[china-morning-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-morning-market.aix)

![机制绘制图：早市六顶条纹遮阳棚一字排开俯视，选中的水果摊棚角掀起露出苹果堆，棚下挂灯亮起](../../screenshots/china-morning-market/proposal-china-morning-market-drawn.png)

> *棚顶就是界面，选中的那顶掀起一角。* DI61 · 中国在地 × 指向性（转头选摊）× 注意力（逐项确认）。v1.1.0 界面画成早市本身：六个摊位是六顶条纹遮阳棚俯视一字排开，转头选中的棚掀起一角露出摊上物件、棚下挂灯亮起；摊位页是摊位正面，四项确认逐项盖在价签牌上；记录页每买完一摊，棚架下多挂一只购物袋。

## 为什么做它 — 双手提袋的时候没有手掏手机

早市买菜的人手里从来不满：左手一袋青菜，右手一袋苹果，还要腾出手指付钱、接找零。偏偏买菜的确认最琐碎——看今日青菜、称一斤、确认是否新鲜、付钱记一笔，六个摊位二十四项，漏一项就可能买回不新鲜的菜或忘记付钱。

这个智能体把确认搬到眼前。双手继续提袋，转头到哪个摊位就选哪个摊位，点头逐项确认，语音把每一项念出来，4 项全确认才记一次买完。手不用松，眼睛不用离开摊位。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：清单应用再好也要一只手解锁、滑动、点按，提着袋子的人没有这只手。
- **手表**：抬腕能看下一项，但选摊位还要另一只手点小屏幕，袋子照样要放下。
- **耳机**：能念确认项，却看不见选的是哪个摊位、确认到第几项，漏项无从察觉。
- **眼镜**：六顶棚就在视线里，头部朝向就是选择器——转头选摊、点头确认，价签牌上的章一枚枚盖满。方向信息出现在方向本身所在的地方。

## 功能

早市买菜的人双手提袋、不用掏手机，靠转头选摊位、点头逐项确认买菜步骤，买完记一次。选摊、逐项确认、完成记录，三步闭环可逛完整条早市反复用。

## 场景

早市买菜的人双手提袋，靠转头选摊位、点头确认买菜步骤，买完记一次。

## 方向构成

中国在地 × 指向性（转头选摊）× 注意力（逐项确认）。指向性承载头部朝向选摊；注意力承载每摊 4 项确认不漏项。

## 眼镜独占能力

视线与头部方向协调：双手提袋时无法掏手机，转头到哪个摊位就选哪个摊位，点头即确认。接线：pages/index/index.ink 的 _startSensor（AbsoluteOrientationSensor，30Hz）＋_onYaw（yaw 越过 ±0.35 弧度切一摊，回正重新武装），点头触发 primaryTap，传感器读数失败报 E7001。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 六顶条纹遮阳棚俯视一字排开，摊上物件各异（菜叶、苹果堆、豆浆碗、五花肉、活鱼盆、干货袋），选中棚掀角露货、挂灯亮起，提袋人影的视线虚线指向它 |
| pages/detail | 摊位正面：大棚、双杆、挂灯与摊台，4 项确认是吊在棚沿的价签牌，确认一项盖一枚对勾章 |
| pages/record | 六顶小棚与横杆，买完一摊多挂一只写着摊名的购物袋 |

## 内容集

摊位 6 个（蔬菜摊、水果摊、早点摊、肉铺摊、水产摊、杂货摊）×每摊确认 4 项＝24 个确认项。每摊四项依次为看今日货、称量或挑选、确认新鲜或称准、付钱记一笔（早点摊为看今日早点、点一份豆浆、确认是否趁热、付钱记一笔）。

## 跨会话持久化

存储键 `chinaMorningMarketV1`（已选摊位、买完记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 转头（选摊页） | AbsoluteOrientationSensor yaw | 左转/右转切一摊 |
| 单指点按 | Enter | 执行当前焦点标签（打开摊位/下一个/确认一项/完成等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选摊页打开摊位，摊位页确认一项） |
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

机制为转头选摊＋逐项确认＋买完记录，内容集是本台六摊二十四项；与其它市场类台子机制同族、摊位与确认项不同，按多地市场共存先例建。

## 诚实边界

- 价格与新鲜程度以现场摊位为准，内置清单为示例。
- 无传感器时可用标签选摊位；预览宿主无头部朝向传感器，转头选摊在预览中不可达，用「下一个」标签切换，传感器读数失败如实报 E7001。
- 确认项靠点头逐项推进，不自动判定菜是否新鲜，判定仍在人。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选摊 → 摊位确认 → 记录：

![preview-china-morning-market-index.png](../../screenshots/china-morning-market/preview-china-morning-market-index.png)
![preview-china-morning-market-detail.png](../../screenshots/china-morning-market/preview-china-morning-market-detail.png)
![preview-china-morning-market-detail-s2.png](../../screenshots/china-morning-market/preview-china-morning-market-detail-s2.png)
![preview-china-morning-market-record.png](../../screenshots/china-morning-market/preview-china-morning-market-record.png)

## 提审资料

### Feature Description

早市买菜的人双手提袋、不用掏手机，靠转头选摊位、点头逐项确认买菜步骤，买完记一次。六个摊位画成六顶条纹遮阳棚，选中的棚掀角露货、挂灯亮起；每摊 4 项确认盖在价签牌上，语音逐项播报，4 项全确认才挂一只购物袋记入记录。无传感器时可用标签选摊。

### Opening Message

早市选摊指南已备好！双手提袋转头选摊，点头逐项确认，买完一摊挂一只袋。

### Preview Media

[preview-china-morning-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-morning-market/preview-china-morning-market-video.mp4)
![preview-china-morning-market-index.png](../../screenshots/china-morning-market/preview-china-morning-market-index.png)
![preview-china-morning-market-detail.png](../../screenshots/china-morning-market/preview-china-morning-market-detail.png)
![preview-china-morning-market-record.png](../../screenshots/china-morning-market/preview-china-morning-market-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版早市界面（三页 canvas：遮阳棚选摊、价签牌盖章确认、购物袋记录）；机制绘制图 proposal-china-morning-market-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六个摊位转头选摊、每摊 4 项点头确认、买完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
