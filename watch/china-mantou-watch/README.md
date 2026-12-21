# 蒸馒头守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-mantou-watch
```

AIX 直链下载（v1.1.0）：[china-mantou-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-mantou-watch.aix)

![绘制图](../../screenshots/china-mantou-watch/proposal-china-mantou-watch-drawn.png)

竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面。WA34，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

白面馒头、刀切馒头、南瓜馒头、紫薯馒头、红糖馒头、荞麦馒头

## 场景

竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面

## 方向构成

竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面 |
| record | record |
| watch | watch |

## 内容集

白面馒头、刀切馒头、南瓜馒头、紫薯馒头、红糖馒头、荞麦馒头

## 跨会话持久化

`chinaMantouWatchV1`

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

![preview-china-mantou-watch-index.png](../../screenshots/china-mantou-watch/preview-china-mantou-watch-index.png)
![preview-china-mantou-watch-record.png](../../screenshots/china-mantou-watch/preview-china-mantou-watch-record.png)
![preview-china-mantou-watch-watch-s2.png](../../screenshots/china-mantou-watch/preview-china-mantou-watch-watch-s2.png)
![preview-china-mantou-watch-watch.png](../../screenshots/china-mantou-watch/preview-china-mantou-watch-watch.png)

## 提审资料

Feature Description: 竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 蒸馒头守候 — 竹蒸屉俯视大圆、篾纹放射，六只馒头各是各的形（圆、刀切方、南瓜瓣、紫薯条、红糖旋、荞麦三角），选中那只膨起发亮带蒸汽；守候页蒸屉叠层剖面

Preview Media: [preview-china-mantou-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-mantou-watch/preview-china-mantou-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 蒸馒头守候 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | WA34 |
| 状态 | 未真机验证 |
