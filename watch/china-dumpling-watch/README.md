# 包饺子守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-dumpling-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-dumpling-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-dumpling-watch.aix)

![机制绘制图：竹蒸笼三层叠起，六种饺子褶子各异，选中的一只放大居中，蒸汽从笼盖升起](../../screenshots/china-dumpling-watch/proposal-china-dumpling-watch-drawn.png)

> *蒸笼就是界面，蒸汽就是倒计时。* WA08 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成竹蒸笼剖面本身：三层蒸笼叠起，六种饺子是笼前六只褶子各异的剪影，选中的一只放大居中冒着蒸汽；守候页三口笼并排，蒸汽密度与笼盖水珠就是剩余时间；记录页出锅的饺子一盘盘摆开。

## 为什么做它 — 双手沾面的时候，锅在灶上

中国家庭包饺子，是一家人围着案板、做饭者双手沾满面粉的时刻。灶上同时蒸着两三口锅：这锅猪肉白菜二十分钟，那锅虾仁十二分钟。蒸过头，皮破馅散；掀盖太勤，热气跑光。掏手机定闹钟，要先洗手、擦手、解锁——而下一张饺子皮还在擀面杖下。

这个智能体把计时登记交给视线和点头。看向哪口锅，点头就登记哪口；到时语音提醒出锅。双手继续沾面，饺子继续包。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：厨房计时器再多，也要一只干净的手去点，沾面的时候它只能躺在台面上看。
- **手表**：抬腕能看剩余分钟，但沾面的手腕抬起来，面粉先掉进锅里；切槽位还要另一只手。
- **耳机**：能念「还剩五分钟」，但三口锅哪口是哪口，念出来的数字没有位置。
- **眼镜**：三口蒸笼就画在视线里，头向左中右切槽位，点头登记或出锅，蒸汽浓淡一眼读出剩余时间。守候的对象和守候的界面在同一个方向上——这正是这台机器的全部论点。

独占性同样直白：没登记的槽位就是空笼，不编造倒计时；传感器接不上就如实说头向未接、按键切换，不假装在看。

## 功能

中国家庭包饺子时做饭者双手沾面，看向蒸锅、点头登记计时，多锅不蒸过。选锅、登记、守候、出锅记录，四步闭环可反复用。

## 场景

包饺子时双手沾面，看向一口蒸锅点头登记计时，到时语音提醒出锅。

## 方向构成

中国在地 × 注意力 × 指向性。中国在地承载包饺子多锅同蒸的家庭场景；注意力承载多锅守候不蒸过；指向性承载看向切槽位、点头登记。

## 眼镜独占能力

视线与头部方向协调＋解放双手的第一视角：pages/watch/index.ink 的 _startSensor 用 AbsoluteOrientationSensor（typeof 守卫，缺失走按键兜底）以 yaw 三区（左/中/右）切槽位，onHeadGesture('nod') 等价主确认，点头登记计时或出锅；计时到时语音提醒是防止蒸过的必经步。传感器报错报 E7001。双手沾面时不用掏手机，换成手机 App 同样流程要一只干净的手，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 三层竹蒸笼叠起冒蒸汽，六只褶子各异的饺子排在笼前，选中的一只放大居中 |
| pages/watch | 三口蒸笼并排对应三个槽位，蒸汽密度与笼盖水珠读剩余时间，到时整笼蒸汽最盛 |
| pages/record | 出锅的饺子一盘盘摆开，每盘三只、蒸汽未散 |

## 内容集

蒸锅／馅料 6 组：大蒸锅·猪肉白菜饺（大火蒸，20 分钟）、中蒸锅·韭菜鸡蛋饺（大火蒸，15 分钟）、小蒸锅·虾仁饺（中火蒸，12 分钟）、电蒸箱·玉米饺（自动档，18 分钟）、竹蒸笼·素三鲜饺（大火蒸，15 分钟）、平底锅·煎饺（中小火煎，10 分钟）；守候槽位 3 个；出锅记录按实际条数计。

## 跨会话持久化

存储键 `chinaDumplingWatchV1`（已选蒸锅、三个槽位的计时、出锅记录、lastError）。

## 权限

无清单权限。头部传感器与 TTS 不需要清单权限，相机不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/记录/下一个/语音、登记计时/关火出锅/切换槽位/报时等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页开始守候，守候页登记计时或出锅） |
| 双击 | Backspace | 返回上一页 |
| 转头左/中/右 | AbsoluteOrientationSensor yaw | 守候页切槽位（传感器缺失时按键切换，如实显示） |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头，宿主 GlobalHook 前缀显式忽略。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取／解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo／navigateBack 异常）
- `E7001` 朝向传感器不可用或报错

## 判定说明

与默认能力的厨房计时器区别在输入姿态：双手沾面时看向切槽位、点头登记，计时对象画在视线里；不是把手机计时器搬上眼镜。

## 诚实边界

- 本台只做屏上与语音呈现的流程，不承诺真机之外的能力。
- 失败时只显示裸错误码，不把英文报错原文直接上屏。
- 未登记、未到时的状态如实显示（空笼、还剩分钟），不编造结果。
- 蒸汽密度与水珠是剩余时间的示意读数，精确分钟以笼下数字与语音为准。
- 预览宿主无头部传感器：守候页如实显示头向未接、按键切换；真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-dumpling-watch-index.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-index.png)
![preview-china-dumpling-watch-watch.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-watch.png)
![preview-china-dumpling-watch-watch-s2.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-watch-s2.png)
![preview-china-dumpling-watch-record-s2.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-record-s2.png)

## 提审资料

### Feature Description

中国家庭包饺子时的多锅守候：六组蒸锅馅料画成三层竹蒸笼与六只褶子各异的饺子，选中的一只放大居中；滑动移焦点、点按或点头确认。双手沾面时看向蒸锅切槽位、点头登记计时，三口笼的蒸汽密度与笼盖水珠读剩余时间，到时语音提醒出锅，多锅不蒸过，出锅记录跨会话保存。

### Opening Message

手上沾着面也别慌。看向那口锅，点一下头就开始计时，到时我会提醒你出锅。

### Preview Media

[preview-china-dumpling-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-dumpling-watch/preview-china-dumpling-watch-video.mp4)
![preview-china-dumpling-watch-index.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-index.png)
![preview-china-dumpling-watch-watch.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-watch.png)
![preview-china-dumpling-watch-record-s2.png](../../screenshots/china-dumpling-watch/preview-china-dumpling-watch-record-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版竹蒸笼界面（三页 canvas：蒸笼剖面选锅、蒸汽水珠守候、出锅盘列记录）；机制绘制图 proposal-china-dumpling-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行、GlobalHook 忽略
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 初版；六组蒸锅馅料、看向切槽位点头登记计时、到时语音提醒、出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
