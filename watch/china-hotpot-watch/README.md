# 火锅守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-hotpot-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-hotpot-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-hotpot-watch.aix)

![机制绘制图：九宫格火锅俯视，六种食材在格中浮沉，选中的毛肚从格中升起放大、蒸汽在上方，气泡密度随剩余时间变化](../../screenshots/china-hotpot-watch/proposal-china-hotpot-watch-drawn.png)

> *锅就是界面，气泡就是倒计时。* WA10 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成一口九宫格火锅本身：六种食材在九格里浮沉（中心格是翻滚的沸腾），选中的一格食材升起放大、蒸汽冒起；守候页把选中格整格放大，气泡越密剩余时间越多；记录页是逐勺捞出的漏勺列。

## 为什么做它 — 涮过头发生在双手最忙的时候

毛肚十五秒、羊肉卷三十秒、虾滑三分钟。一桌人一口锅，涮菜的人双手拿着筷子和漏勺，眼睛盯着锅里翻滚的红油，嘴里还要接话。哪格先下、哪格到时，全靠脑子记——记混一格，毛肚就老了，虾滑还没熟。

这个智能体把计时搬到视线里。头转向哪口锅就守哪口锅，点头登记计时，到时语音提醒一次，出锅确认才写记录。双手不离开筷子漏勺，眼睛不离开锅。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要一只手点开、解锁、低头看，火锅桌上这只手正拿着漏勺。
- **手表**：抬腕能看倒计时，却分不清是哪一格，手腕一翻还容易把汤洒出来。
- **耳机**：能念「毛肚到时了」，但念之前你得先腾出手给它登记每一格。
- **眼镜**：锅在眼前，计时也画在锅里；头向切锅位、点头登记，方向和确认都来自看着锅的这个姿态本身。

独占性同样直白：没登记就没有计时；未到时点头只报剩余时间，绝不提前把记录写好。

## 功能

家庭吃火锅时，涮菜者双手拿筷子漏勺，看向一口锅、点头登记计时，多锅不涮过，到时提醒出锅并留记录。选菜、登记、守候、确认出锅，四步闭环一顿饭里反复用。

## 场景

中国家庭吃火锅时，涮菜者双手拿筷子漏勺、看向一口锅、点头登记计时，多锅不涮过。

## 方向构成

中国在地 × 注意力（守候多锅计时）× 指向性（头向切锅位）。守候承担多锅计时与到时提醒，注意力与指向性共同构成双手忙时的守候闭环。

## 眼镜独占能力

视线与头部方向协调＋双手忙时点头计时：双手拿筷子漏勺时无法掏手机，头转向哪口锅就守哪口锅，点头即登记。接线：pages/watch/index.ink 的 _startSensor（AbsoluteOrientationSensor 存在性守卫，30Hz）＋ _onYaw（左转切上一锅、右转切下一锅，须回中再切）＋ onHeadGesture 点头触发 primaryTap 登记计时；到时在 _recompute 内语音提醒一次（reminded 标记防重复），出锅确认写记录；无传感器时靠绘制标签切换锅位兜底，传感器报错报 E7001。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 九宫格火锅俯视：六种食材在格中浮沉，选中格食材升起放大、蒸汽冒起，右侧大字报菜名与建议涮时或剩余秒数 |
| pages/watch | 选中格整格放大：食材居中、沸腾波纹与蒸汽，气泡密度随剩余时间变稀，剩余弧绕食材收拢；右上小九宫格与左/中/右头向弧 |
| pages/record | 捞出的漏勺列：每勺网面里盛着出锅的食材，最近 6 勺排在锅沿上方 |

## 内容集

6 组锅／菜品与建议涮时：毛肚 15 秒、羊肉卷 30 秒、虾滑 180 秒、豆腐 120 秒、金针菇 60 秒、菠菜 30 秒。出锅记录按实数计。

## 跨会话持久化

存储键 `chinaHotpotWatchV1`。存各锅计时（菜品、建议秒数、开始时间、是否已提醒）、出锅记录数组、lastError。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/登记计时/切换锅位/语音播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页进守候页，守候页登记计时/确认出锅，记录页回首页） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

本台不判定食材生熟，只按代码内写定的建议涮时计时；到时提醒后须用户确认出锅才写记录，未到时点头只报剩余时间、不写记录。

## 诚实边界

- 建议涮时是写进代码的经验值，不是食品安全判定；实际出锅时机由涮菜者自己判断。
- 到时提醒每锅只说一次，在守候页重算时触发；离开守候页期间不播报，回来重算时补报。
- 预览宿主无头向传感器：头向切锅位在预览中不可达，靠绘制标签切换锅位走完流程；传感器缺失时不报错，传感器报错才显示 E7001。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选菜 → 守候 → 登记计时 → 记录：

![preview-china-hotpot-watch-index.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-index.png)
![preview-china-hotpot-watch-watch.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-watch.png)
![preview-china-hotpot-watch-watch-s2.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-watch-s2.png)
![preview-china-hotpot-watch-record.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-record.png)

## 提审资料

### Feature Description

家庭吃火锅时涮菜者双手拿筷子漏勺，看向一口锅、点头登记计时，多锅不涮过。六种食材（毛肚 15 秒、羊肉卷 30 秒、虾滑 180 秒、豆腐 120 秒、金针菇 60 秒、菠菜 30 秒）画在九宫格火锅里，选中格食材升起放大；守候页整格放大、气泡密度随剩余时间变稀，到时语音提醒一次，确认出锅才写记录。头向切锅位，滑动移焦点、点按或点头确认。

### Opening Message

火锅开涮了，看向那口锅、点一下头，我帮你守着时间。

### Preview Media

[preview-china-hotpot-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-hotpot-watch/preview-china-hotpot-watch-video.mp4)
![preview-china-hotpot-watch-index.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-index.png)
![preview-china-hotpot-watch-watch.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-watch.png)
![preview-china-hotpot-watch-record.png](../../screenshots/china-hotpot-watch/preview-china-hotpot-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版九宫格火锅界面（三页 canvas：九宫格选菜、整格沸腾守候、漏勺记录列）；机制绘制图 proposal-china-hotpot-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六组菜品建议涮时、头向切锅位、点头登记计时、到时提醒、出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
