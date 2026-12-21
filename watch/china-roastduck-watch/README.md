# 烤鸭守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-roastduck-watch
```

AIX 直链下载（v1.1.0）：[china-roastduck-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-roastduck-watch.aix)

![绘制图](../../screenshots/china-roastduck-watch/proposal-china-roastduck-watch-drawn.png)

烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟。WA28，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

北京烤鸭、烤乳猪、烤羊排、烤鸡、烤鱼、烤蔬菜

## 场景

烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟

## 方向构成

烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟 |
| record | record |
| watch | watch |

## 内容集

北京烤鸭、烤乳猪、烤羊排、烤鸡、烤鱼、烤蔬菜

## 跨会话持久化

`chinaRoastduckWatchV1`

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

![preview-china-roastduck-watch-index.png](../../screenshots/china-roastduck-watch/preview-china-roastduck-watch-index.png)
![preview-china-roastduck-watch-record.png](../../screenshots/china-roastduck-watch/preview-china-roastduck-watch-record.png)
![preview-china-roastduck-watch-watch-s2.png](../../screenshots/china-roastduck-watch/preview-china-roastduck-watch-watch-s2.png)
![preview-china-roastduck-watch-watch.png](../../screenshots/china-roastduck-watch/preview-china-roastduck-watch-watch.png)

## 提审资料

Feature Description: 烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 烤鸭守候 — 烤制铺拱形砖炉：钩排上挂着六样烤物（烤鸭长颈、乳猪、羊排、烤鸡、烤鱼、蔬菜串各是各的形），炉火在下，选中那钩发亮冒烟

Preview Media: [preview-china-roastduck-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-roastduck-watch/preview-china-roastduck-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 烤鸭守候 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | WA28 |
| 状态 | 未真机验证 |
