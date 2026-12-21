# 菜市场核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-market-photo
```

**AIX 直链下载**（最新 v1.1.0）：[china-market-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-market-photo.aix)

![机制绘制图：菜篮编织纹俯视铺满画面，十二件商品是篮中蔬菜小景，取景框对准当前一件，已打勾的格子亮起](../../screenshots/china-market-photo/proposal-china-market-photo-drawn.png)

> *菜篮就是界面，核对一处亮一格。* DI54 · 中国在地 × 指向性 × 注意力。v1.1.0 界面画成一只竹编菜篮的俯视：编织格纹铺满画面，六个摊位是篮中六个隔格，十二件商品是篮里的蔬菜小景——青菜叶、番茄、鸡蛋、豆腐块、鲫鱼、香蕉……逐件线描；核对页取景框对准当前一件，打勾一格亮一格；记录页看菜篮装满的程度。买菜者双手提菜，看向摊位、点头拍照核对菜篮子，差一件不结账。

## 为什么做它 — 漏买发现时已经回到家

菜市场买菜最常见的懊恼不是买贵，是漏买：回到家才发现大葱没买、鸡蛋少了一板，而双手提着菜、摊位前人挤人时，根本腾不出手掏手机对清单。这个智能体把核对搬到结账前那一刻：看向摊位，点头拍下菜篮子，对着篮中十二件小景逐件打勾，齐了才放行结账，差一件就报差几件。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：清单再全也要一只手、一次解锁，在摊位前双手提菜时用不了。
- **手表**：抬腕能看清单，却拍不了菜篮子，也腾不出手逐项点。
- **耳机**：能念十二件名字，念过就忘，对照实物还得靠记忆。
- **眼镜**：第一视角正对着菜篮子，点头即拍照，取景框画在你正看着的那一件上，打勾靠镜腿滑动与点按。核对发生在视线所在的地方，双手始终提着菜。

独占性同样直白：拍照是结账放行的必经步，没拍照或没打勾满十二件，结账确认就被拒绝并报差件数；拍照失败给裸错误码，绝不冒充已核对。

## 功能

中国菜市场买菜者双手提菜，看向摊位、点头触发拍照核对菜篮子，十二件逐件打勾，差一件不结账。选摊位、拍照、逐件核对、结账确认、留记录，五步闭环每个摊位可反复用。

## 场景

菜市场摊位前双手提菜、不用掏手机，结账前对着菜篮子逐件核对买齐没有。

## 方向构成

中国在地 × 指向性 × 注意力。指向性承载看向摊位、点头拍照的第一视角捕获；注意力承载十二件逐件打勾、差一件不放行的核对纪律。

## 眼镜独占能力

解放双手的第一视角即时捕获：`app.json` 声明 `CAMERA`；`pages/check/index.ink` 的 `photoTap`（点头经 `primaryTap` 触发）调用 `ImageCapture.takePhoto`，经 `blob.arrayBuffer()`＋分块 `btoa` 转 data URL 校验后只记拍照元数据、不存图；拍照是结账放行必经步——未拍照或未打勾满 12 件时 `finishTap` 拒绝结账并报差件数。照片只作本人当场核对，不识别他人正脸，不声称自动识别商品。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 菜篮编织纹俯视：六个摊位是篮中隔格，各有一件代表商品小景，选中格亮起 |
| pages/check | 篮中十二件蔬菜小景排成编织格，取景框对准当前件，打勾的格子亮起并带勾，底部十二格满度条随打勾填满 |
| pages/record | 菜篮侧面：十二件小景堆在篮口，已核对的亮起，篮子装满程度即核对进度，结账记录挂成篮边小牌 |

## 内容集

摊位 6 个：蔬菜摊、水果摊、肉禽摊、豆制品摊、水产摊、干货调料摊；菜篮子商品 12 件：青菜、番茄、鸡蛋、豆腐、猪肉、鲫鱼、苹果、香蕉、土豆、大葱、生姜、大蒜；结账记录按实际条数计。

## 跨会话持久化

存储键 `chinaMarketPhotoV1`（已选摊位、各摊位打勾状态、拍照元数据、结账记录、lastError）。

## 权限

`CAMERA` 一个。拍照失败如实提示并报裸码，不冒充已核对；照片不上传、不存图、不做人脸或商品识别。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（去核对/打勾/点头拍照/结账确认等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页去核对，核对页拍照，记录页回首页） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取／解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo／navigateBack 异常）
- `E8004` 运行时接口缺失（相机／ImageCapture 不可用）
- `E2001` 拍照失败（takePhoto 报错）
- `E2005` 照片编码转文本失败（arrayBuffer→data URL 失败）

## 判定说明

与默认能力的区隔在结账放行纪律：拍照必经、十二件打勾满才放行、差一件报差件数拒绝结账，不是通用清单或通用相机。照片只给本人当场对照，不做商品识别，不与默认识物能力同本体。

## 诚实边界

- 照片只给本人当场对照菜篮子用，不识别他人正脸，不声称自动识别商品。
- 差一件不结账：未打勾满 12 件或未拍照时，结账确认会被拒绝并报差件数。
- 拍照失败时如实提示，不冒充已核对。
- 预览宿主无相机：点头拍照如实失败报 E8004；已拍照状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-market-photo-index.png](../../screenshots/china-market-photo/preview-china-market-photo-index.png)
![preview-china-market-photo-check.png](../../screenshots/china-market-photo/preview-china-market-photo-check.png)
![preview-china-market-photo-check-s2.png](../../screenshots/china-market-photo/preview-china-market-photo-check-s2.png)
![preview-china-market-photo-record.png](../../screenshots/china-market-photo/preview-china-market-photo-record.png)

## 提审资料

### Feature Description

菜市场买菜核对助手：双手提菜时看向摊位、点头拍照核对菜篮子，界面画成竹编菜篮俯视，十二件商品是篮中蔬菜小景，取景框对准当前一件逐件打勾，齐了才能结账，差一件不结账并报差件数。六个摊位各记打勾状态，拍照只记元数据不存图、不识别商品，结账记录跨会话保存。滑动移焦点、点按或点头确认，拍照失败给裸错误码，绝不冒充已核对。

### Opening Message

菜买齐了没有？看向摊位、点头拍一张，对着篮中十二件逐件打勾，齐了再结账。

### Preview Media

[preview-china-market-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-market-photo/preview-china-market-photo-video.mp4)
![preview-china-market-photo-index.png](../../screenshots/china-market-photo/preview-china-market-photo-index.png)
![preview-china-market-photo-check.png](../../screenshots/china-market-photo/preview-china-market-photo-check.png)
![preview-china-market-photo-record.png](../../screenshots/china-market-photo/preview-china-market-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版菜篮界面（三页 canvas：编织篮隔格选摊位、取景框逐件核对、菜篮满度记录）；机制绘制图 proposal-china-market-photo-drawn.png；15 秒预览视频；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六个摊位、点头拍照、十二件打勾核对、差一件不结账、结账记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
