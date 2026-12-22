# 冬至游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-dongzhi-games
```

AIX 直链下载（v1.1.0）：[china-dongzhi-games.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-dongzhi-games.aix)

![绘制图](../../screenshots/china-dongzhi-games/proposal-china-dongzhi-games-drawn.png)

冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光。GA81，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅场景，耳机只能听不能看方位与进度；眼镜把场景画在视线正前方，双手全程空着。

## 功能

饺子数数, 汤圆方向, 冬至问答, 包饺子步骤, 冬至算数, 汤圆数数, 灯组方向, 饺子问答, 搓汤圆步骤, 年糕算数, 羊肉数数, 饺子方向, 汤圆问答, 煮饺子步骤, 汤圆算数, 红豆数数, 羊肉方向, 年糕问答, 贴窗花步骤, 冬至记录

## 场景

冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光

## 方向构成

冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光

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
| index | 冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光 |

## 内容集

饺子数数, 汤圆方向, 冬至问答, 包饺子步骤, 冬至算数, 汤圆数数, 灯组方向, 饺子问答, 搓汤圆步骤, 年糕算数, 羊肉数数, 饺子方向, 汤圆问答, 煮饺子步骤, 汤圆算数, 红豆数数, 羊肉方向, 年糕问答, 贴窗花步骤, 冬至记录

## 跨会话持久化

`chinaDongzhiGamesV1`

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

![preview-china-dongzhi-games-g01-s2.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g01-s2.png)
![preview-china-dongzhi-games-g01.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g01.png)
![preview-china-dongzhi-games-g02.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g02.png)
![preview-china-dongzhi-games-g03.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g03.png)
![preview-china-dongzhi-games-g04.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g04.png)
![preview-china-dongzhi-games-g05.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g05.png)
![preview-china-dongzhi-games-g06.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g06.png)
![preview-china-dongzhi-games-g07.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g07.png)
![preview-china-dongzhi-games-g08.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g08.png)
![preview-china-dongzhi-games-g09.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g09.png)
![preview-china-dongzhi-games-g10.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g10.png)
![preview-china-dongzhi-games-g11.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g11.png)
![preview-china-dongzhi-games-g12.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g12.png)
![preview-china-dongzhi-games-g13.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g13.png)
![preview-china-dongzhi-games-g14.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g14.png)
![preview-china-dongzhi-games-g15.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g15.png)
![preview-china-dongzhi-games-g16.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g16.png)
![preview-china-dongzhi-games-g17.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g17.png)
![preview-china-dongzhi-games-g18.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g18.png)
![preview-china-dongzhi-games-g19.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g19.png)
![preview-china-dongzhi-games-g20.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-g20.png)
![preview-china-dongzhi-games-index.png](../../screenshots/china-dongzhi-games/preview-china-dongzhi-games-index.png)

## 提审资料

Feature Description: 冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光。把这个场景的全部步骤收进眼前一幅画里：不用掏手机、不用低头翻列表，抬头就能选、能确认、能留下记录。

Opening Message: 冬至游戏集 — 冬至南北对桌：一边饺子盘一边汤圆碗，羊肉锅与年糕在中间，窗花贴在窗上；20 个游戏沿两只大盘碗的沿口排开，选中一味放大发光

Preview Media: [preview-china-dongzhi-games-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-dongzhi-games/preview-china-dongzhi-games-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 冬至游戏集 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | GA81 |
| 状态 | 未真机验证 |
