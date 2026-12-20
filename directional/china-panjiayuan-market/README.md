# 潘家园选摊指南

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-panjiayuan-market
```

**AIX 直接下载（最新版）：** [china-panjiayuan-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-panjiayuan-market.aix)

![旧货摊桌面俯视：瓷瓶、玉璧、卷轴、铜钱、木雕、旧书散在摊布上，选中物件被放大镜圈住放大](../../screenshots/china-panjiayuan-market/proposal-china-panjiayuan-market-drawn.png)

> 潘家园的摊位不是一列名字，是一块摊布。物件本身就是摊位，核对项是系在物件上的纸签，确认一张，盖一枚印。

## 为什么做它

潘家园逛摊的人双手提袋，眼睛在物件上，手腾不出来掏手机。问价、看成色、讲价、装袋，四件事在每个摊位都要过一遍，逛到第六个摊，前面买没买完已经记混了。这个指南把摊布铺在眼前：转头选摊，点头逐项确认，买完记一次。手不离袋子，眼睛不离物件。

## 为什么是眼镜——与手机、手表、耳机的区别

- **手机**：双手提袋时掏不出来；掏出来低头看，摊主和物件就离开了视线。
- **手表**：要抬腕、要用另一只手点，那只手正提着袋子。
- **耳机**：只能报摊名，物件长什么样、纸签盖了几枚印，说不出来。
- **眼镜**：摊布与真实摊位同轴，转头到哪个物件就选哪个摊，点头确认一项，放大镜圈住的正是你正看的东西。

诚实地说：没有眼球追踪，选摊读的是头部朝向（AbsoluteOrientationSensor 的 yaw，±0.35 换摊、回中再武装），点头是 onHeadGesture('nod')。无传感器时滑动选摊，传感器失败报 E7001。价格与真伪以现场为准，本指南不声称鉴定。

## 指向与排他的哲学

这里的指向是目光落点：放大镜圈住的物件，就是你头转向的物件，确认的纸签系在它身上。排他性在于它只服务「双手提袋逛旧货摊」这一个姿势——手空着的时候没必要用它，手被袋子占满时，它是唯一不要求你放下袋子的核对方式。

## 功能

六个摊位（瓷器、玉器、字画、铜器、木雕、旧书）以物件形态散在摊布上，选中的物件放大到布中央并被放大镜圈住；记录纸包在布角，同在选择环里。详情页物件放大、四张纸签系在旁（问过价了、看过成色了、讲过价了、装好袋了），点头确认一张盖一枚「讫」印，四项全确认后记录。记录页是包好的纸包一排。

## 页面

| 页面 | 角色 |
|---|---|
| pages/index | 摊布俯视：六件物件选摊，放大镜圈住选中物件 |
| pages/detail | 物件放大与四张核对纸签，逐项盖印 |
| pages/record | 纸包一排的买完记录 |

三页均为 480×352 画布手绘，单色绿绿色阶；没有纵深、没有墙，只有桌面。

## 内容集

摊位 6 个 × 确认项 4 项 ＝ 24 个确认项：瓷器摊、玉器摊、字画摊、铜器摊、木雕摊、旧书摊；每摊确认问过价了、看过成色了、讲过价了、装好袋了。

## 存储

跨会话存储键 `chinaPanjiayuanMarketV1`（已选摊位、买完记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势 | 键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（打开摊位／确认一项） |
| 上滑／下滑 | ArrowUp / ArrowDown | 移焦点：换摊位，或在动作标签间移焦点 |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页，只退一层 |
| 转头 | 头部朝向 yaw | 换摊位 |

滑动只移焦点，执行只认单击 Enter 与点头。按键走 keydown/keyup 配对账本：keydown 执行并记账，配对的 keyup 无论长按多久一律吞掉；无配对的 keyup（模拟器滑动只送 keyup）照常执行移焦点。屏上标签是非按钮的 view，宿主滑动不会误激活。

## 错误码

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

失败时画面只显示裸码，lastError 留下码、slug、版本与原文。

## 诚实边界

- 价格与真伪以现场摊位与行家为准，不声称鉴定。
- 无传感器时可用滑动选摊位。
- 四项未全确认的摊位不写记录。

## 预览截图

![摊布俯视：瓷瓶被放大镜圈住](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-index.png)
![转头选到字画摊：卷轴放大到布中央](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-index-s2.png)
![详情页：卷轴与四张核对纸签](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-detail.png)
![确认两项后：两张纸签盖了讫印](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-detail-s2.png)
![记录页：包好的纸包一排](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-record.png)

## 提审资料

### Feature Description

潘家园古玩市场买古玩的人双手提袋、不用掏手机，靠转头选摊、点头逐项确认问价、成色、讲价、装袋四项，买完记一次。界面是旧货摊桌面俯视，物件本身就是摊位，核对项是系在物件上的纸签。

### Opening Message

潘家园选摊指南：转头选摊，点头逐项确认，四项全过就记一次。双手提袋也不用掏手机。

### Preview Media

[preview-china-panjiayuan-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-video.mp4)
![preview-china-panjiayuan-market-index.png](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-index.png)
![preview-china-panjiayuan-market-detail-s2.png](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-detail-s2.png)
![preview-china-panjiayuan-market-record.png](../../screenshots/china-panjiayuan-market/preview-china-panjiayuan-market-record.png)

共 4 个文件（视频 1 个、图片 3 张）。视频为预览中实走选摊与逐项确认的录制。

### Change Log

- Features added：6 个摊位转头选摊、每摊 4 项点头确认、买完记录。
- Improvements：1.1.0 界面重绘为旧货摊桌面俯视，物件即摊位、纸签盖印；按键加 keyup 配对账本，模拟器滑动可移焦点，长按松开不二次执行。
- Fixes：无。

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 待填 |
