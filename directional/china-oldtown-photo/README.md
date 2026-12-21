# 丽江古城拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-oldtown-photo
```

AIX 直链下载（v1.1.0）：[china-oldtown-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-oldtown-photo.aix)

![绘制图](../../screenshots/china-oldtown-photo/proposal-china-oldtown-photo-drawn.png)

丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景。DI76，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

四方街、木府、大研花巷、黑龙潭、狮子山、束河古镇

## 场景

丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景

## 方向构成

丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景 |
| photo | photo |
| record | record |

## 内容集

四方街、木府、大研花巷、黑龙潭、狮子山、束河古镇

## 跨会话持久化

`chinaOldtownPhotoV1`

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

![preview-china-oldtown-photo-index.png](../../screenshots/china-oldtown-photo/preview-china-oldtown-photo-index.png)
![preview-china-oldtown-photo-photo-s2.png](../../screenshots/china-oldtown-photo/preview-china-oldtown-photo-photo-s2.png)
![preview-china-oldtown-photo-photo.png](../../screenshots/china-oldtown-photo/preview-china-oldtown-photo-photo.png)
![preview-china-oldtown-photo-record.png](../../screenshots/china-oldtown-photo/preview-china-oldtown-photo-record.png)

## 提审资料

Feature Description: 丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 丽江古城拍照核对 — 丽江古城：玉龙雪山为背景、大水车临渠转动、石桥跨水，六处是四方街牌坊、木府门、大研花巷灯笼、黑龙潭塔、狮子山亭与束河古桥小景

Preview Media: [preview-china-oldtown-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-oldtown-photo/preview-china-oldtown-photo-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 丽江古城拍照核对 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | DI76 |
| 状态 | 未真机验证 |
