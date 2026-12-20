# 厨房守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-kitchen-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-kitchen-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-kitchen-watch.aix)

![机制绘制图：灶台俯视四灶眼，选中锅放大坐在前灶眼火焰环上，蒸汽升起，其余五口锅在灶边等候](../../screenshots/china-kitchen-watch/proposal-china-kitchen-watch-drawn.png)

> *灶台就是界面，火焰与蒸汽报时。* WA06 · 中国在地 × 注意力 × 指向性。v1.1.0 界面画成灶台俯视：四个灶眼排在台面上，选中的锅放大坐在前灶眼的火焰环上冒着蒸汽，其余五口锅各长各的脸在灶边等候——汤锅双耳、炒锅长柄、蒸锅三层、砂锅圆肚、奶锅小柄、电饭煲方身。守候页三口灶眼左/中/右对应头向三区，火焰环的旺弱与蒸汽的浓淡就是剩余时间；记录页关过火的锅熄火列队，锅盖扣好、没有火焰。

## 为什么做它 — 多锅同灶的时候双手都在忙

中国家庭厨房做饭，糊锅从来不是因为不知道要看火。是切菜的手停不下来、颠勺的手腾不出来，汤锅在小火上煨着、蒸锅里鱼在蒸、砂锅饭在焖——三口锅三个时辰，脑子里记，迟早记混一口。

这个智能体把记时交给看向。选一口锅去守候，看向左/中/右切换三个计时槽位，点头登记计时；到时关火才许记关火记录，未到时硬记会被拒绝并报剩余分钟。锅的剩余时间不读数字也看得懂：火焰越旺、蒸汽越浓，离到时越远；火焰熄了、蒸汽没了，就是到时了。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要湿手点屏幕、油手解锁，灶边这双手最不该碰手机。
- **手表**：能震能响，但三口锅哪个到时要抬腕眯眼分辨，登记还要另一只手。
- **耳机**：能念「蒸锅还剩三分钟」，但念的是数字，没有灶台上的位置感。
- **眼镜**：左/中/右三口灶眼就在视线里与真实灶台同向，看向哪口锅就守哪口锅，点头登记；火焰与蒸汽的强弱在余光里就能读。

这也是本台的指向性哲学：**槽位不是编号，是方向。** 头向切换只对登记时站的位置成立，换站位后槽位方向会变——这一点如实写在边界里，不假装全知。

## 功能

中国家庭厨房多锅守候：6 组锅具/菜品可选，3 个计时槽位左/中/右按头向切换，点头登记计时，到时关火并记录；未到时关火记录被拒绝并报剩余分钟。选锅→登记→守候→到时关火记录，闭环每餐反复用，关火记录跨会话保存。

## 场景

中国家庭厨房做饭者双手忙（切菜、颠勺），看向一口锅、点头登记计时，多锅火候不糊锅。

## 方向构成

中国在地 × 注意力 × 指向性。中国在地承载多锅同灶的家庭厨房，注意力承载多锅火候守候与到时提醒，指向性承载看向切换槽位、点头登记。

## 眼镜独占能力

视线与头部方向协调：pages/watch 的 `_startSensor` 用 `AbsoluteOrientationSensor` 四元数算 yaw，分左/中/右三区（阈值 ±0.35）切换 3 个计时槽位，传感器缺失或启动失败报裸码 E7001 并退到按键切换（「切换槽位」标签兜底）；点头经 `primaryTap` 登记计时或到时关火。计时是关火提醒必经步——未到时关火记录会被拒绝并报剩余分钟。无清单权限：头部传感器与 TTS 不需要清单权限，本台不用相机、不用定位。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 灶台俯视四灶眼，选中锅放大坐在前灶眼火焰环上冒蒸汽，其余五口锅在灶边等候，锅名菜名时长写在台面下 |
| pages/watch | 三口灶眼左/中/右对应头向三区，每口锅的火焰环旺弱与蒸汽浓淡随剩余时间变，当前槽位框亮起，空槽画待登记锅的影 |
| pages/record | 关过火的锅熄火列队在灶台上，锅盖扣好、无火焰，最新六口带关火勾记 |

## 内容集

锅具/菜品 6 组：汤锅·老火靓汤（大火转小火，30 分钟）、炒锅·青椒肉丝（大火快炒，8 分钟）、蒸锅·清蒸鲈鱼（大火蒸，12 分钟）、砂锅·煲仔饭（中小火，25 分钟）、奶锅·热牛奶（小火，5 分钟）、电饭煲·白米饭（自动档，40 分钟）。关火记录按实际条数计。

## 跨会话持久化

存储键 `chinaKitchenWatchV1`（所选锅具、3 个槽位计时——锅名、火候、目标时长、开始时间、关火记录数组、lastError）。

## 权限

无清单权限。头部传感器与 TTS 不需要清单权限；本台不用相机、不用定位。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单击 | Enter | 执行当前焦点标签（去守候/登记计时/关火记录/切换槽位/报时/记录/语音/返回） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 头向左/中/右 | AbsoluteOrientationSensor yaw | 切换三个计时槽位（守候页） |
| 点头 | onHeadGesture('nod') | 主确认（去守候 / 登记计时或到时关火 / 回首页） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（存储读取/解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo / navigateBack 异常）
- `E7001` 朝向传感器不可用（AbsoluteOrientationSensor 缺失/构造/启动/报错）

## 判定说明

到时判断以登记的目标时长与开始时间推算为准，锅里实际火候仍由做饭者自己看一眼确认；本台不测温度、不判生熟。未到时关火记录一律拒绝并报剩余分钟，不提前记功。

## 诚实边界

- 守候只在本页打开期间按开始时间推算剩余分钟；关掉页面后不会后台提醒。
- 到时判断以目标时长为准，锅里实际火候仍由做饭者自己看一眼确认。
- 头向切换只对登记时站的位置成立，换站位后槽位方向会变。
- 预览宿主无朝向传感器：守候页如实报 E7001 并退到按键切换槽位，头向三区在预览中不可达。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-kitchen-watch-index.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-index.png)
![preview-china-kitchen-watch-watch.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-watch.png)
![preview-china-kitchen-watch-watch-s2.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-watch-s2.png)
![preview-china-kitchen-watch-record.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-record.png)

## 提审资料

### Feature Description

中国家庭厨房多锅守候，界面画成灶台俯视：双手忙时看向一口锅、点头登记计时，左/中/右三槽按头向切换，火焰与蒸汽的强弱显示剩余时间，到时关火记录，未到时硬记会被拒绝。6 组锅具菜品，关火记录跨会话保存，多锅不糊。

### Opening Message

菜做到一半别盯表了。看向那口锅、点头登记，到时我叫你关火。

### Preview Media

[preview-china-kitchen-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-kitchen-watch/preview-china-kitchen-watch-video.mp4)
![preview-china-kitchen-watch-index.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-index.png)
![preview-china-kitchen-watch-watch.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-watch.png)
![preview-china-kitchen-watch-record.png](../../screenshots/china-kitchen-watch/preview-china-kitchen-watch-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版灶台界面（三页 canvas：四灶眼选锅、三灶眼守候火焰蒸汽报时、熄火锅列记录）；机制绘制图 proposal-china-kitchen-watch-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、传感器接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 初版；6 组锅具菜品、3 槽头向切换守候、点头登记计时、到时关火记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
