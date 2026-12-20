# 空竹游戏

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-diabolo-game
```

**AIX 直链下载**（最新 v1.1.0）：[china-diabolo-game.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-diabolo-game.aix)

![机制绘制图：双轮空竹特写，两根抖杆拉出 V 形绳，绳上方八道轨迹弧各是其花样形状，选中弧亮起、空竹升到该弧](../../screenshots/china-diabolo-game/proposal-china-diabolo-game-drawn.png)

> *绳子就是界面，空竹升到哪道弧就是哪个花样。* GA93 · 中国在地 × 游戏 × 指向性（转头选花样）。v1.1.0 界面画成抖空竹本身：两根抖杆拉出 V 形绳，八种花样是绳上方八道轨迹弧——双抖是双弧、抛接高而窄、海底捞月向下兜、大鹏展翅是两翼——选中弧亮起，双轮空竹升到该弧；对局页目标弧闪烁、命中弧在十弧计分行里留痕；记录页是轨迹弧墙，每局一道弧，弧高就是命中数。

## 为什么做它 — 双手都在抖杆上

中国家庭空竹时间，孩子与家人围在一起比花样。可抖空竹的时候两只手都占着抖杆，谁也没法掏手机点屏幕、翻花样表、记分数——要看下一轮比什么、自己选对了没有，只能靠旁边的人喊。

这个智能体把比拼搬到眼前：目标花样是绳上方闪烁的那道弧，转头选花样、点头开抖，命中与失手当场计分播报，10 轮结算、最佳成绩跨会话保存。双手继续抖杆，眼睛不用离开空竹。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：花样表再清楚也要一只手点按，抖空竹时两只手都在抖杆上，腾不出手。
- **手表**：抬腕看花样要松开一根抖杆，绳一松空竹就掉。
- **耳机**：能念目标花样，却看不见你选中的是哪一个，选错了没人提醒。
- **眼镜**：八道弧画在视线里，转头就是选、点头就是抖，目标弧闪烁与选中弧同框比对。选花样这个动作和看空竹用的是同一个方向——这正是这台机器的全部论点。

独占性同样直白：判定只比对选定花样与目标花样，不检测真实空竹动作，不虚构分数；无传感器时标签切花样照样能玩，计分规则不变。

## 功能

中国家庭空竹时间，孩子与家人用眼镜玩 10 轮空竹花样比拼，转头选花样、点头开抖，结算计分、最佳成绩跨会话保存。

## 场景

中国家庭空竹时间，孩子与家人用眼镜玩 10 轮空竹花样比拼，转头选花样、点头开抖。

## 方向构成

中国在地 × 游戏 × 指向性（转头选花样）。指向性承载转头选花样与点头开抖；游戏承载 10 轮固定目标序列的命中计分与最佳成绩。

## 眼镜独占能力

视线与头部方向协调＋点头主确认：转头选空竹花样、点头开抖，不用掏手机。接线：pages/play/index.ink 的 _startSensor＋_onYaw（AbsoluteOrientationSensor 读 yaw，|yaw| 小于 0.15 回正再武装、左转退一个／右转进一个、一次转头只换一个花样、绝不转圈）＋ onHeadGesture 点头触发 primaryTap 开抖；传感器报错报 E7001，无传感器时按钮（现为绘制标签）切花样可玩。选花样页用标签切换花样，转头接线只在对局页。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 双轮空竹特写与 V 形绳，八种花样是绳上方八道轨迹弧，选中弧亮起、空竹升到该弧，右上角是最佳成绩 |
| pages/play | 八道弧缩小排在上方，目标弧闪烁、选中弧亮、空竹升到选中弧；下方抖杆与 V 绳、左中右头部方向、十弧计分行（命中弧实线留痕、失手弧断开） |
| pages/record | 轨迹弧墙：每局一道弧挂在墙上，弧高是命中数，弧顶停着小空竹；墙下抖杆斜靠、空竹静置在绳上 |

## 内容集

空竹花样 8 种：单抖、双抖、抛接、绕线、金鸡上架、蜻蜓点水、海底捞月、大鹏展翅。10 轮固定目标序列 [1,4,0,6,2,7,3,5,1,4] 写在代码里。

## 跨会话持久化

存储键 `chinaDiaboloGameV1`（已选花样、最佳成绩、已结算记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始抖空竹/开抖/下一个/看记录/播报等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 转头（对局页） | AbsoluteOrientationSensor yaw | 左转退一个花样、右转进一个，须回中再换 |
| 点头 | onHeadGesture('nod') | 主确认（选花样页开始、对局页开抖、记录页刷新） |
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

抖判定为演示判定、非物理识别：点头开抖只比对选定花样与目标花样，不检测真实空竹动作。10 轮固定序列 [1,4,0,6,2,7,3,5,1,4] 写在代码里，与 GA83 踢毽子、GA87 跳绳的序列均不同，结算按真实命中数，不声称随机抽取。

## 诚实边界

- 分数只来自真实点头与点按，不虚构分数。
- 抖判定为演示判定、非物理识别：点头开抖只比对选定花样与目标花样，不检测真实空竹动作。
- 分段动作：一次转头只换一个花样，须回中再换，绝不转圈。
- 目标序列固定写在代码里，不声称随机抽取。
- 无传感器时标签切花样可玩，计分规则不变。
- 预览宿主无头部传感器与点头：转头选花样、点头开抖在预览中不可达，对局页如实显示「无传感器 · 标签切花样」，不硬造传感器状态。真机验证待完成。

## 预览截图

截图文件（v1.1.0 重截同名覆盖）：

![preview-china-diabolo-game-index.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-index.png)
![preview-china-diabolo-game-play.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-play.png)
![preview-china-diabolo-game-play-s2.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-play-s2.png)
![preview-china-diabolo-game-record.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-record.png)

## 提审资料

### Feature Description

中国家庭空竹时间，孩子与家人用眼镜玩 10 轮空竹花样比拼。八种花样（单抖、双抖、抛接、绕线、金鸡上架、蜻蜓点水、海底捞月、大鹏展翅）画成绳上方八道轨迹弧，双手抖杆时转头选花样、点头开抖，目标弧闪烁、命中留痕计分，结算与最佳成绩跨会话保存。判定只比对花样、不检测真实空竹动作，无传感器时标签切花样可玩。

### Opening Message

空竹时间到！对上目标花样、点头开抖，10 轮比出胜负。

### Preview Media

[preview-china-diabolo-game-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-diabolo-game/preview-china-diabolo-game-video.mp4)
![preview-china-diabolo-game-index.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-index.png)
![preview-china-diabolo-game-play.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-play.png)
![preview-china-diabolo-game-record.png](../../screenshots/china-diabolo-game/preview-china-diabolo-game-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版空竹界面（三页 canvas：双轮空竹与 V 形绳、八道花样轨迹弧、目标弧闪烁与十弧计分留痕、轨迹弧墙记录）；机制绘制图 proposal-china-diabolo-game-drawn.png；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；8 种空竹花样、10 轮固定目标序列、转头选花样、点头开抖、结算计分与最佳成绩跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
