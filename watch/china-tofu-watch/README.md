# 豆腐菜守候

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-tofu-watch
```

**AIX 直链下载**（最新 v1.1.0）：[china-tofu-watch.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-tofu-watch.aix)

![机制绘制图：豆腐坊石磨在左、卤水缸在右，豆浆液面凝固纹路从中心蔓延开来](../../screenshots/china-tofu-watch/proposal-mill-vat.png)

> *液面就是钟。* WA47 · 中国在地 × 注意力守候 × 指向性。v1.1.0 界面画成豆腐坊本身：选菜页石磨旁木板上摆六块豆腐，选中那块升起冒热气；守候页一口卤水缸占满画面，豆浆凝固的纹路随时间从中心蔓延，纹路蔓延到哪，剩余时间就剩多少；记录页出锅一次多叠一层压布。

## 为什么做它 — 多锅豆腐菜，煮老只在一分钟

豆腐菜最怕等。麻婆豆腐的芡汁收过头、小葱拌豆腐放出水、豆腐脑凝固过了火候——做饭的人双手沾着淀粉和油，灶上同时三口锅，手机计时器要擦手、解锁、逐个点开，看完一个另一个已经老了。

这个智能体把计时挂在视线上。看向一锅菜、点头登记，计时开始；转头切到下一锅再点头，多锅并行守候。到时语音提醒出锅。剩余时间不用读数字：卤水缸液面的凝固纹路蔓延到缸沿，就是到时。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计时器再多也要擦手解锁，厨房里这一步永远被推迟到煮老之后。
- **手表**：抬腕能看一个倒计时，但切锅、登记都要另一只手点，油手点不准。
- **耳机**：能念剩余秒数，却说不清是哪一锅、还剩几成，听完就忘。
- **眼镜**：转头就是切锅位，点头就是登记，凝固纹路的蔓延程度一眼看完——剩余时间变成液面上的形状，不用读数。指向性在这里是锅位本身：看向哪口锅，守的就是哪口锅。

## 功能

家庭做豆腐菜时双手忙，看向一锅菜点头登记计时，多锅并行守候，到时提醒出锅，记录跨会话保存。

## 场景

中国家庭厨房多锅豆腐菜同灶，做饭者双手忙、不用掏手机，多锅不煮老。

## 方向构成

中国在地 × 注意力（守候）× 指向性（转头切锅位）。注意力承载多锅计时守候与到时提醒；指向性承载转头切锅位、点头登记。

## 眼镜独占能力

视线与头部方向协调：转头切锅位、点头登记计时。接线：pages/watch/index.ink 的 _startSensor 加 _onYaw（回正再武装、左退一种/右进一种）加 onHeadGesture 点头触发 primaryTap 登记；守候页 onLoad 读存储 selected 定初始锅位；无传感器时标签切锅位可玩。传感器失败报 E7001。换成手机 App 切锅登记都要手，独占性在双手不离灶台。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 石磨与木板：六块豆腐两行摆开，选中那块升起、冒热气、标秒数 |
| pages/watch | 卤水缸剖面：凝固纹路按已过时间比例蔓延，缸下六个锅位点标当前锅 |
| pages/record | 石磨旁压布叠层，出锅一次多一层 |

## 内容集

豆腐菜 6 组与家庭计时预设秒数：麻婆豆腐 600 秒、小葱拌豆腐 180 秒、鱼香豆腐 900 秒、豆腐脑 480 秒、家常豆腐 720 秒、豆腐丸子 1200 秒。6 个菜名均为完整菜名，与全部 watch 台菜名 0 逐字重复。

## 跨会话持久化

存储键 `chinaTofuWatchV1`（各锅计时、出锅记录、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（开始守候/下一个/登记计时等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（守候页登记计时） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。转头切锅位是另一条通道，与滑动移焦点互不干扰。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败

## 判定说明

全仓无 dedicated 豆腐台；本台 6 道完整豆腐菜与既有 watch 菜名 0 逐字重复。

## 诚实边界

- 只按时间提醒，不声称测熟度；熟度以现场判断为准。
- 计时秒数为家庭计时预设，不是实测熟度标准。
- 计时未到时点登记只报剩余时间，不写记录；到时提醒每锅只说一次，出锅记录只由到时后的登记确认写下。
- 凝固纹路是剩余时间的画法，不是真的在测液面。
- 无传感器时标签切锅位可玩，计时本身不依赖传感器；预览无传感器时如实报 E7001。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选菜 → 守候 → 登记计时 → 记录：

![preview-china-tofu-watch-index.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-index.png)
![preview-china-tofu-watch-index-s2.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-index-s2.png)
![preview-china-tofu-watch-watch.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-watch.png)
![preview-china-tofu-watch-watch-s2.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-watch-s2.png)
![preview-china-tofu-watch-record.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-record.png)

## 提审资料

### Feature Description

家庭多锅豆腐菜同灶时双手忙，看向一锅菜点头登记计时，多锅并行守候，到时语音提醒出锅。六组豆腐菜（麻婆豆腐、小葱拌豆腐、鱼香豆腐、豆腐脑、家常豆腐、豆腐丸子）画成石磨旁木板上的六块豆腐，守候页卤水缸液面的凝固纹路随时间蔓延，蔓延程度就是剩余时间。转头切锅位，滑动移焦点，点按或点头确认，出锅记录跨会话保存。

### Opening Message

豆腐菜守候开始！看向一锅菜、点头登记计时，凝固纹路蔓延到缸沿就提醒你出锅。

### Preview Media

[preview-china-tofu-watch-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-tofu-watch/preview-china-tofu-watch-video.mp4)
![preview-china-tofu-watch-index.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-index.png)
![preview-china-tofu-watch-watch.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-watch.png)
![preview-china-tofu-watch-watch-s2.png](../../screenshots/china-tofu-watch/preview-china-tofu-watch-watch-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版豆腐坊界面（三页 canvas：石磨木板选菜、卤水缸凝固纹路守候、压布叠层记录）；机制绘制图 proposal-mill-vat.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六组豆腐菜、多锅计时守候、到时提醒、出锅记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
