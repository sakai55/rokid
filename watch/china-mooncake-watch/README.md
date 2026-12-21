# 月饼守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-mooncake-watch
```

AIX 直链下载（v1.1.0）：[china-mooncake-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-mooncake-watch.aix)

![绘制图](../../screenshots/china-mooncake-watch/proposal-china-mooncake-watch-drawn.png)

烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余。WA18，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

广式、苏式、蛋黄、五仁、冰皮、豆沙

## 场景

烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余

## 方向构成

烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余 |
| record | record |
| watch | watch |

## 内容集

广式、苏式、蛋黄、五仁、冰皮、豆沙

## 跨会话持久化

`chinaMooncakeWatchV1`

## 权限

无

## 手势映射

| gesture | action |
|---|---|
| 滑动 | 移动焦点（只移焦点，不执行） |
| 单击 | 执行当前焦点 |
| 双击 | 返回上一层（只退一层） |
| 点头 | 主确认 |

## 错误码

E3005、E5001、E5002、E7001、E8001

## 判定说明

判定只认本机记录与传感器读数，不编造位置、时间或结果；预览环境不可达的状态（定位、朝向、真机手势）如实标注，不冒充已验证。

## 诚实边界

预览截图为模拟器画面；定位、朝向传感器与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-china-mooncake-watch-index.png](../../screenshots/china-mooncake-watch/preview-china-mooncake-watch-index.png)
![preview-china-mooncake-watch-record.png](../../screenshots/china-mooncake-watch/preview-china-mooncake-watch-record.png)
![preview-china-mooncake-watch-watch-s2.png](../../screenshots/china-mooncake-watch/preview-china-mooncake-watch-watch-s2.png)
![preview-china-mooncake-watch-watch.png](../../screenshots/china-mooncake-watch/preview-china-mooncake-watch-watch.png)

## 提审资料

Feature Description: 烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 月饼守候 — 烤盘俯视：六个月饼带模压花纹排在烤盘里，选中饼花纹放大发亮；守候页烤箱剖面里月饼上色、热气即剩余

Preview Media: [preview-china-mooncake-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-mooncake-watch/preview-china-mooncake-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 月饼守候 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | WA18 |
| 状态 | 未真机验证 |
