# 蒸鱼守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-steamedfish-watch
```

AIX 直链下载（v1.1.0）：[china-steamedfish-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-steamedfish-watch.aix)

![绘制图](../../screenshots/china-steamedfish-watch/proposal-china-steamedfish-watch-drawn.png)

蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间。WA42，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

鲈鱼、鲳鱼、鳜鱼、多宝鱼、黄花鱼、鲫鱼

## 场景

蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间

## 方向构成

蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| index | 蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间 |
| record | record |
| watch | watch |

## 内容集

鲈鱼、鲳鱼、鳜鱼、多宝鱼、黄花鱼、鲫鱼

## 跨会话持久化

`chinaSteamedfishWatchV1`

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

![preview-china-steamedfish-watch-index.png](../../screenshots/china-steamedfish-watch/preview-china-steamedfish-watch-index.png)
![preview-china-steamedfish-watch-record.png](../../screenshots/china-steamedfish-watch/preview-china-steamedfish-watch-record.png)
![preview-china-steamedfish-watch-watch-s2.png](../../screenshots/china-steamedfish-watch/preview-china-steamedfish-watch-watch-s2.png)
![preview-china-steamedfish-watch-watch.png](../../screenshots/china-steamedfish-watch/preview-china-steamedfish-watch-watch.png)

## 提审资料

Feature Description: 蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 蒸鱼守候 — 蒸鱼锅剖面：盘中整鱼卧姜丝葱段、锅盖弧顶，六种鱼是盘边小鱼剪影，蒸汽带即剩余时间

Preview Media: [preview-china-steamedfish-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-steamedfish-watch/preview-china-steamedfish-watch-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 蒸鱼守候 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | WA42 |
| 状态 | 未真机验证 |
