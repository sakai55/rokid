# 单手开物

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-one-hand-open
```

**AIX 直接下载（最新版）：** [one-hand-open.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/one-hand-open.aix)

![桌沿剖面：六件东西坐在桌沿上，单手杠杆弧线从支点出发，盖子随步骤被撬开](../../screenshots/one-hand-open/proposal-one-hand-open-drawn.png)

> 开东西难的不是力气，是固定点。桌沿、膝盖、墙角替另一只手扶住物件，一只手沿杠杆弧线发力，盖子就开了。

## 为什么做它

只有一只手能用的人，每天要开瓶盖、撕包装、拆快递。双手版的说明对他们没有用：问题从来不是步骤记不住，而是另一只手腾不出来扶住物件。这个指南把六件东西的步骤全部按单手重构：先找固定点（桌沿、两膝、墙角、抽屉缝），再单手发力。步骤在眼前一步一步勾，做完记下，下次照样能开。

## 为什么是眼镜——与手机、手表、耳机的区别

- **手机**：唯一能用的手正忙着开东西，拿手机就得放下物件；屏幕上的步骤还要低头去找。
- **手表**：在不能用的那侧腕上，或者要抬起正忙的手去看。
- **耳机**：能念步骤，但看不见你勾到第几步、盖子开了多少。
- **眼镜**：步骤与物件在同一视线里，点头勾一步，盖子在剖面图里随进度一点点撬开；手始终留在物件上。

诚实地说：步骤是单手重构的通用做法，锋利或烫手物品先停手求助，不作医疗建议。点头是 onHeadGesture('nod')，没有眼球追踪，也不检测物件是否真的打开——勾选由使用者确认。

## 指向与排他的哲学

这里的指向是力的方向：杠杆弧线画的是单手发力的轨迹，支点三角是桌沿替你扶住的地方。排他性在于它只为一只手设计——双手能用的人不需要它，只有一只手的人，市面上的开物说明没有一本是为他写的。路缘坡的坡道先为轮椅修好，推婴儿车的人也受益；单手步骤先为一只手重构，抱着孩子、提着东西的人同样能用。

## 功能

六件物品（瓶盖、零食包装、快递箱、罐头、药瓶、饮料拉环）坐在桌沿剖面上，选中的一件放大、杠杆弧线示出发力方向，记录盖子在选择环末尾。步骤页是选中物件的剖面放大：每件专属 5 步沿弧线排布，逐项勾选，盖子随勾选程度被撬开；五步全勾后「全部完成」语音播报并保存记录。记录页是开好的物件一排。

## 页面

| 页面 | 角色 |
|---|---|
| pages/index | 桌沿剖面：六件物品选一件，杠杆弧线示意 |
| pages/check | 物件剖面与 5 步单手步骤，盖子随勾选撬开 |
| pages/record | 开好的物件一排与完成记录 |

三页均为 480×352 画布手绘，单色绿绿色阶。

## 内容集

物品 6 件，每件一句单手前提、专属 5 步，共 30 步，各件互异：瓶盖（夹两膝、桌沿卡盖、反向拧……）、零食包装、快递箱、罐头、药瓶、饮料拉环。步骤以桌沿、身体、膝盖、墙角、抽屉缝为固定点，不是双手版的朗读。

## 存储

跨会话存储键 `oneHandOpenV1`（选中物品、完成记录数组、lastError）。

## 权限

无清单权限。语音播报用宿主固定音色，不需要清单权限；相机与定位不用。

## 手势映射

| 手势 | 键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（看步骤／勾选本步／全部完成） |
| 上滑／下滑 | ArrowUp / ArrowDown | 移焦点：换物品、换步骤（含全部完成与完成记录两个落点） |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页，只退一层 |

滑动只移焦点，执行只认单击 Enter 与点头。按键走 keydown/keyup 配对账本：keydown 执行并记账，配对的 keyup 无论长按多久一律吞掉；无配对的 keyup（模拟器滑动只送 keyup）照常执行移焦点。屏上标签是非按钮的 view，宿主滑动不会误激活。

## 错误码

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取／解析异常）
- `E3005` 朗读失败（TTS speak 异常）
- `E8001` 页面跳转失败（navigateTo／navigateBack 异常）

失败时画面只显示裸码，最近一次错误写入持久数据的 lastError（含码、slug、版本、原文）。

## 诚实边界

- 步骤是单手重构的通用做法，锋利或烫手物品先停手求助，不作医疗建议。
- 五步未全勾时「全部完成」只报还差几步，不写记录。
- 不检测物件是否真的打开，勾选由使用者确认。

## 预览截图

![桌沿剖面：瓶盖放大，杠杆弧线示出发力方向](../../screenshots/one-hand-open/preview-one-hand-open-index.png)
![选到快递箱：箱盖沿弧线翻开](../../screenshots/one-hand-open/preview-one-hand-open-index-s2.png)
![步骤页：快递箱剖面与五步单手步骤](../../screenshots/one-hand-open/preview-one-hand-open-check.png)
![勾选两步后：箱盖撬开两成](../../screenshots/one-hand-open/preview-one-hand-open-check-s2.png)
![五步全勾，焦点落在全部完成](../../screenshots/one-hand-open/preview-one-hand-open-check-s3.png)
![记录页：开好的物件一排](../../screenshots/one-hand-open/preview-one-hand-open-record.png)

## 提审资料

### Feature Description

单手开物：只有一只手能用的人的开物帮手。6 件物品各有单手前提与专属 5 步，步骤以桌沿、身体、膝盖为固定点重构，逐项勾选、全部完成语音播报并记下，记录跨会话保存。界面是桌沿剖面，盖子随步骤被杠杆弧线撬开。

### Opening Message

一只手也能开东西。选一件物品，跟着单手步骤一步一步勾，做完按一下全部完成，就记下了。

### Preview Media

[preview-one-hand-open-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/one-hand-open/preview-one-hand-open-video.mp4)
![preview-one-hand-open-index.png](../../screenshots/one-hand-open/preview-one-hand-open-index.png)
![preview-one-hand-open-check-s2.png](../../screenshots/one-hand-open/preview-one-hand-open-check-s2.png)
![preview-one-hand-open-record.png](../../screenshots/one-hand-open/preview-one-hand-open-record.png)

共 4 个文件（视频 1 个、图片 3 张）。视频为预览中实走选物与逐项勾选的录制。

### Change Log

- Features added：6 件物品清单、每件 5 步单手步骤共 30 步、逐项勾选与全部完成记录、跨会话持久化。
- Improvements：1.1.0 界面重绘为桌沿剖面与单手杠杆弧线，盖子随勾选撬开；按键加 keyup 配对账本，模拟器滑动可移焦点，长按松开不二次执行；补 15 秒演示视频。
- Fixes：无。

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名称 | 未填写 |
| Version | 1.1.0 |
| App Category | 未填写 |
| Intent Description | 未填写 |
| Agent ID | 未填写 |
| 状态 | 未导入 / 未真机验证 |
