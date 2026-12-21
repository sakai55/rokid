# 煲粥守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-congee-watch
```

AIX 直链下载（v1.1.0）：[china-congee-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-congee-watch.aix)

![绘制图](../../screenshots/china-congee-watch/proposal-china-congee-watch-drawn.png)

粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮。WA22，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

白粥、皮蛋瘦肉粥、南瓜粥、红豆粥、八宝粥、蔬菜粥

## 场景

粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮

## 方向构成

粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮 |
| record | record |
| watch | watch |

## 内容集

白粥、皮蛋瘦肉粥、南瓜粥、红豆粥、八宝粥、蔬菜粥

## 跨会话持久化

`chinaCongeeWatchV1`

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

![preview-china-congee-watch-index.png](../../screenshots/china-congee-watch/preview-china-congee-watch-index.png)
![preview-china-congee-watch-record.png](../../screenshots/china-congee-watch/preview-china-congee-watch-record.png)
![preview-china-congee-watch-watch-s2.png](../../screenshots/china-congee-watch/preview-china-congee-watch-watch-s2.png)
![preview-china-congee-watch-watch.png](../../screenshots/china-congee-watch/preview-china-congee-watch-watch.png)

## 提审资料

Feature Description: 粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 煲粥守候 — 粥铺灶台大锅居中、长勺搅动蒸汽升腾，六碗粥在台前各带浇头（皮蛋、南瓜、红豆、八宝、青菜各是各的形），选中碗发亮

Preview Media: [preview-china-congee-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-congee-watch/preview-china-congee-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 煲粥守候 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | WA22 |
| 状态 | 未真机验证 |
