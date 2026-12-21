# 地铁集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-subway-meet
```

AIX 直链下载（v1.1.0）：[china-subway-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-subway-meet.aix)

![绘制图](../../screenshots/china-subway-meet/proposal-china-subway-meet-drawn.png)

地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处。DI64，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

东站厅集合柱、西站厅集合柱、换乘通道口、站台中部、服务中心、出站闸机口

## 场景

地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处

## 方向构成

地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| guide | guide |
| index | 地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处 |
| record | record |

## 内容集

东站厅集合柱、西站厅集合柱、换乘通道口、站台中部、服务中心、出站闸机口

## 跨会话持久化

`chinaSubwayMeetV1`

## 权限

GEOLOCATION

## 手势映射

| gesture | action |
|---|---|
| 滑动 | 移动焦点（只移焦点，不执行） |
| 单击 | 执行当前焦点 |
| 双击 | 返回上一层（只退一层） |
| 点头 | 主确认 |

## 错误码

E3005、E5001、E5002、E7002、E7003、E8001

## 判定说明

判定只认本机记录与传感器读数，不编造位置、时间或结果；预览环境不可达的状态（定位、朝向、真机手势）如实标注，不冒充已验证。

## 诚实边界

预览截图为模拟器画面；定位、朝向传感器与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-china-subway-meet-guide.png](../../screenshots/china-subway-meet/preview-china-subway-meet-guide.png)
![preview-china-subway-meet-index.png](../../screenshots/china-subway-meet/preview-china-subway-meet-index.png)
![preview-china-subway-meet-record.png](../../screenshots/china-subway-meet/preview-china-subway-meet-record.png)

## 提审资料

Feature Description: 地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 地铁集合点 — 地铁站台剖面：列车横贯中景、站台安全线沿边，六处集合点是站厅柱、换乘通道口、站台牌、服务台与闸机小景沿站台排开，光束指向选中处

Preview Media: [preview-china-subway-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-subway-meet/preview-china-subway-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 地铁集合点 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | DI64 |
| 状态 | 未真机验证 |
