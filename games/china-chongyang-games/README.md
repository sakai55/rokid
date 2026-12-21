# 重阳游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-chongyang-games
```

AIX 直链下载（v1.1.0）：[china-chongyang-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-chongyang-games.aix)

![绘制图](../../screenshots/china-chongyang-games/proposal-china-chongyang-games-drawn.png)

重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光。GA65，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

登高数数, 菊花方向, 重阳问答, 插茱萸步骤, 登高算数, 菊花数数, 山顶方向, 敬老问答, 做重阳糕步骤, 菊花酒算数, 茱萸数数, 登山方向, 民俗问答, 赏菊步骤, 糖水算数, 红叶数数, 归途方向, 诗词问答, 敬老步骤, 重阳记录

## 场景

重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光

## 方向构成

重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光

## 眼镜独占能力

第一视角解放双手：界面按头部朝向与点头确认设计，滑动只移焦点、单击或点头才执行；定位/传感器接线见下，失败一律报裸码不静默。

## 页面

| page | scene |
|---|---|
| g01 | g01 |
| g02 | g02 |
| g03 | g03 |
| g04 | g04 |
| g05 | g05 |
| g06 | g06 |
| g07 | g07 |
| g08 | g08 |
| g09 | g09 |
| g10 | g10 |
| g11 | g11 |
| g12 | g12 |
| g13 | g13 |
| g14 | g14 |
| g15 | g15 |
| g16 | g16 |
| g17 | g17 |
| g18 | g18 |
| g19 | g19 |
| g20 | g20 |
| index | 重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光 |

## 内容集

登高数数, 菊花方向, 重阳问答, 插茱萸步骤, 登高算数, 菊花数数, 山顶方向, 敬老问答, 做重阳糕步骤, 菊花酒算数, 茱萸数数, 登山方向, 民俗问答, 赏菊步骤, 糖水算数, 红叶数数, 归途方向, 诗词问答, 敬老步骤, 重阳记录

## 跨会话持久化

`chinaChongyangGamesV1`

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

![preview-china-chongyang-games-g01-s2.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g01-s2.png)
![preview-china-chongyang-games-g01.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g01.png)
![preview-china-chongyang-games-g02.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g02.png)
![preview-china-chongyang-games-g03.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g03.png)
![preview-china-chongyang-games-g04.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g04.png)
![preview-china-chongyang-games-g05.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g05.png)
![preview-china-chongyang-games-g06.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g06.png)
![preview-china-chongyang-games-g07.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g07.png)
![preview-china-chongyang-games-g08.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g08.png)
![preview-china-chongyang-games-g09.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g09.png)
![preview-china-chongyang-games-g10.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g10.png)
![preview-china-chongyang-games-g11.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g11.png)
![preview-china-chongyang-games-g12.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g12.png)
![preview-china-chongyang-games-g13.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g13.png)
![preview-china-chongyang-games-g14.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g14.png)
![preview-china-chongyang-games-g15.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g15.png)
![preview-china-chongyang-games-g16.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g16.png)
![preview-china-chongyang-games-g17.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g17.png)
![preview-china-chongyang-games-g18.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g18.png)
![preview-china-chongyang-games-g19.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g19.png)
![preview-china-chongyang-games-g20.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-g20.png)
![preview-china-chongyang-games-index.png](../../screenshots/china-chongyang-games/preview-china-chongyang-games-index.png)

## 提审资料

Feature Description: 重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 重阳游戏集 — 重阳登高山道：菊花丛与茱萸枝沿石阶上山，山顶亭与重阳糕、菊花酒坛，20 个游戏是沿途的菊花、茱萸、糕、酒坛、红叶字形，选中一朵菊花放大发光

Preview Media: [preview-china-chongyang-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-chongyang-games/preview-china-chongyang-games-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 重阳游戏集 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | GA65 |
| 状态 | 未真机验证 |
