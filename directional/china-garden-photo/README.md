# 园林拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-garden-photo
```

AIX 直链下载（v1.1.0）：[china-garden-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-garden-photo.aix)

![绘制图](../../screenshots/china-garden-photo/proposal-china-garden-photo-drawn.png)

园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光。DI71，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

拙政园、留园、网师园、狮子林、沧浪亭、环秀山庄

## 场景

园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光

## 方向构成

园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光 |
| photo | photo |
| record | record |

## 内容集

拙政园、留园、网师园、狮子林、沧浪亭、环秀山庄

## 跨会话持久化

`chinaGardenPhotoV1`

## 权限

CAMERA

## 手势映射

| gesture | action |
|---|---|
| 滑动 | 移动焦点（只移焦点，不执行） |
| 单击 | 执行当前焦点 |
| 双击 | 返回上一层（只退一层） |
| 点头 | 主确认 |

## 错误码

E2001、E2013、E3005、E5001、E5002、E7001、E8001、E8004

## 判定说明

判定只认本机记录与传感器读数，不编造位置、时间或结果；预览环境不可达的状态（定位、朝向、真机手势）如实标注，不冒充已验证。

## 诚实边界

预览截图为模拟器画面；定位、朝向传感器与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-china-garden-photo-index.png](../../screenshots/china-garden-photo/preview-china-garden-photo-index.png)
![preview-china-garden-photo-photo-s2.png](../../screenshots/china-garden-photo/preview-china-garden-photo-photo-s2.png)
![preview-china-garden-photo-photo.png](../../screenshots/china-garden-photo/preview-china-garden-photo-photo.png)
![preview-china-garden-photo-record.png](../../screenshots/china-garden-photo/preview-china-garden-photo-record.png)

## 提审资料

Feature Description: 园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 园林拍照核对 — 园林漏窗大圆框分格，六座园是窗格里的假山、亭子、荷池、曲廊小景，选中格透光

Preview Media: [preview-china-garden-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-garden-photo/preview-china-garden-photo-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 园林拍照核对 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | DI71 |
| 状态 | 未真机验证 |
