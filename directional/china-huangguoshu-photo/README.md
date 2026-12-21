# 黄果树拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-huangguoshu-photo
```

AIX 直链下载（v1.1.0）：[china-huangguoshu-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-huangguoshu-photo.aix)

![绘制图](../../screenshots/china-huangguoshu-photo/proposal-china-huangguoshu-photo-drawn.png)

黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮。DI104，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

大瀑布、天星桥、陡坡塘、神龙洞、郎宫、布依村寨

## 场景

黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮

## 方向构成

黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮 |
| photo | photo |
| record | record |

## 内容集

大瀑布、天星桥、陡坡塘、神龙洞、郎宫、布依村寨

## 跨会话持久化

`chinaHuangguoshuPhotoV1`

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

![preview-china-huangguoshu-photo-index.png](../../screenshots/china-huangguoshu-photo/preview-china-huangguoshu-photo-index.png)
![preview-china-huangguoshu-photo-photo-s2.png](../../screenshots/china-huangguoshu-photo/preview-china-huangguoshu-photo-photo-s2.png)
![preview-china-huangguoshu-photo-photo.png](../../screenshots/china-huangguoshu-photo/preview-china-huangguoshu-photo-photo.png)
![preview-china-huangguoshu-photo-record.png](../../screenshots/china-huangguoshu-photo/preview-china-huangguoshu-photo-record.png)

## 提审资料

Feature Description: 黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 黄果树拍照核对 — 黄果树瀑布群剖面：三级瀑布水帘垂落、水潭波纹、石桥、溶洞口与布依吊脚楼，六处景点小景沿水系排开，选中处取景框四角标亮

Preview Media: [preview-china-huangguoshu-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-huangguoshu-photo/preview-china-huangguoshu-photo-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 黄果树拍照核对 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | DI104 |
| 状态 | 未真机验证 |
