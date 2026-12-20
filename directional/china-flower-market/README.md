# 斗南花市选摊

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-flower-market
```

**AIX 直接下载（最新版）：** [china-flower-market.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-flower-market.aix)

![昆明斗南花市地面俯视：六个摊位是围成圆阵的花桶，选中的桶花束升起放大到中央](../../screenshots/china-flower-market/proposal-china-flower-market-drawn.png)

> 摊位表不是列表，是花市地面上围成圆阵的花桶。桶口里是各自的花头，选中的桶花束升起，扎带一收，就是这一摊要买的花。

## 为什么做它

昆明斗南花市买花的人双手提着袋子，在摊位之间走。每个摊位要看今日的花、挑枝数、确认花苞、付钱记一笔，四步走完才算买完一摊。提着袋子掏手机、腾手点屏幕，在人挤人的花市里最不方便。这个选摊把花桶圆阵放在眼前，转头选摊、点头逐项确认，买完记一次，袋子不用放下。

## 为什么是眼镜——手机、手表、耳机有什么不同

- **手机**：双手提袋时掏不出来，在摊位前低头看屏幕还会挡住后面的人。
- **手表**：要抬腕读小字，挑选还得用另一只手。
- **耳机**：只有声音，说不清选的是哪个桶、四步走到了哪一步。
- **眼镜**：花桶圆阵就在视线中央。转头换桶，点头花茎就一枝枝扎进花束。

说实话。这不是眼球追踪，是头部方向。选摊读 AbsoluteOrientationSensor 的 yaw（±0.35 切换、回正再武装），点头是 onHeadGesture('nod')。传感器不可用时用滑动选摊，读数失败出 E7001。价格与新鲜程度以现场摊位为准，内置清单是示例。

## 方向与排他的哲学

这个作品里的方向是绕着花桶圆阵走。六个摊位围成一圈，选中哪只桶，哪只桶的花束就升到中央。排他性在双手提袋的花市过道里：手空着时直接走到摊前挑花就好，手被袋子占住时，转头和点头是别的输入都替代不了的选摊方式。

## 功能

六个摊位（玫瑰摊、百合摊、康乃馨摊、向日葵摊、绣球花摊、多肉摊）是圆阵上的花桶，桶里的花头各有长相：玫瑰的螺旋花苞、百合的六瓣、康乃馨的锯齿花边、向日葵的花盘、绣球的小花簇、多肉的莲座叶层。选中的桶花束升起放大，记录桶位也在圆阵外侧。确认页里花束在中央长大，确认一步多一枝茎和花头，扎带随进度收紧，右侧四步如花牌插在桶边。记录页是买完的花桶排在地上，棚顶垂着花串。

## 页面

| 页面 | 作用 |
|---|---|
| pages/index | 花桶圆阵俯视选摊，选中桶花束升起 |
| pages/detail | 花茎一枝枝扎进花束，逐项确认 4 步 |
| pages/record | 买完的花桶排在地上 |

三页都是 480×352 画布上直接绘制的画面。

## 内容集

摊位 6 个（玫瑰摊／百合摊／康乃馨摊／向日葵摊／绣球花摊／多肉摊）× 每摊确认 4 项，共 24 个确认项。记录按笔数计。

## 跨会话保存

存储键 `chinaFlowerMarketV1`。已选摊位、买完记录数组、lastError 都存在里面。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势 | 按键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（选摊、确认一步） |
| 上滑／下滑 | ArrowUp / ArrowDown | 焦点移动：选摊、动作标签之间移动 |
| 转头 | 头部方向 yaw | 切换摊位 |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页，只退一层 |

滑动只移焦点，执行只认单指点按和点头。按键走 keydown 与 keyup 的配对账本：keydown 执行并记账，配对的 keyup 无论长按多久一律吞掉；孤儿 keyup（模拟器滑动只发 keyup）照常移焦点。画面上的标签是 view 不是 button，滑动不会误触发执行。

## 错误码

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

失败时屏上出裸码，lastError 里留代码、slug、版本和原文。

## 诚实的边界

- 价格与新鲜程度以现场摊位为准，内置清单为示例。
- 四步没走完的摊位不记账。
- 无传感器时用滑动选摊。

## 预览截图

![花桶圆阵：玫瑰摊的花束升起](../../screenshots/china-flower-market/preview-china-flower-market-index.png)
![转头选到康乃馨摊](../../screenshots/china-flower-market/preview-china-flower-market-index-s2.png)
![确认页：花束刚开始扎，右侧是四步花牌](../../screenshots/china-flower-market/preview-china-flower-market-detail.png)
![确认两步后：两枝花已扎进花束](../../screenshots/china-flower-market/preview-china-flower-market-detail-s2.png)
![记录页：买完的花桶排在地上](../../screenshots/china-flower-market/preview-china-flower-market-record.png)

## 提审资料

### Feature Description

昆明斗南花市买花的人双手提袋、不用掏手机，靠转头选摊、点头逐项确认四步，买完记一次。画面是花市地面俯视的花桶圆阵，选中的桶花束升起放大，确认一步花束就多一枝。

### Opening Message

斗南花市选摊。转头选花桶，点头确认一步，花束会一枝枝扎好。双手提袋也能买完一摊。

### Preview Media

[preview-china-flower-market-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-flower-market/preview-china-flower-market-video.mp4)
![preview-china-flower-market-index.png](../../screenshots/china-flower-market/preview-china-flower-market-index.png)
![preview-china-flower-market-detail-s2.png](../../screenshots/china-flower-market/preview-china-flower-market-detail-s2.png)
![preview-china-flower-market-record.png](../../screenshots/china-flower-market/preview-china-flower-market-record.png)

共 4 个文件（视频 1 个、图片 3 张）。视频是预览里选摊、逐项确认的实际流程录像。

### Change Log

- Features：摊位 6 个转头选、每摊 4 步点头确认、买完记录与播报。
- Improvements：1.1.0 三页全部改画布绘制。花桶圆阵俯视、升起的花束、扎带收紧。按键加 keyup 配对账本，模拟器滑动能移焦点，长按松开不二次执行。
- Fixes：无。

## 设备测试信息

| 项目 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 待填 |
