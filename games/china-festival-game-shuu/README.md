# 春节游戏集

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-festival-game-shuu
```

**AIX 直链下载**（最新 v1.1.0）：[china-festival-game-shuu.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-festival-game-shuu.aix)

![机制绘制图：年夜饭大圆桌俯视，转盘上二十道菜盘即二十个游戏，选中的一盘升起放大、筷子伸向它](../../screenshots/china-festival-game-shuu/proposal-china-festival-game-shuu-drawn.png)

> *年夜饭的圆桌就是菜单，转盘转到哪道菜，就玩哪道菜的游戏。* GA55 · 中国在地 × 游戏 × 注意力。v1.1.0 界面画成年夜饭大圆桌的俯视：转盘上二十道菜盘——福字糕、灯谜灯笼、饺子、狮头、鞭炮串、春联卷、剪纸花馍、清蒸鱼、红包、茶杯、灯笼、鞭炮、糖瓜、门神、对联、汤圆、龙灯、套圈、窗花、春晚电视——一道菜一个游戏；选中的一盘从桌上升起放大，筷子从桌边伸过去，玩过的菜盘在桌上填亮，桌心写着最佳纪录与已上桌几道。每个游戏页把自己那道菜放大成小景：贴福字的门、挂灯谜的灯笼串、包饺子的托盘、舞狮的狮头与鼓、放鞭炮的引线与秒表……进度就长在小景里。

## 为什么做它 — 过年等人的时间最难熬

春节的家庭等待时间有一种特定的形状：年夜饭还没开席，春晚还没开始，长辈在厨房，孩子在沙发上翻来覆去，亲戚在路上。大家围坐在一起，却没有一件共同的事可做，于是各自低头刷手机——过年最不该出现的画面。

这个智能体给围坐的人一本共同的游戏集：二十个春节小游戏装在一副眼镜里，贴福字、猜灯谜、包饺子计数、舞狮敲拍、放鞭炮计时、写春联选字……点头就能推进，语音把题目和结果念出来，围坐的人不用看屏也能跟着猜。玩完的游戏在圆桌上填亮一道菜，一顿年夜饭的工夫，桌上的菜一道道上齐。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：一台手机传来传去，或者一人一台各玩各的，围坐就散了；递手机、解锁、找应用，等待时间先耗在交接上。
- **手表**：屏幕太小，灯谜题目和春联选字根本放不下，更别说二十个游戏的切换。
- **耳机**：能念题目，却没有画面——福字贴正贴倒、龙头朝东朝西，这类方向游戏靠听是玩不了的。
- **眼镜**：题目和菜盘就在视线里，点头确认、转头选方向，双手还能继续包饺子、剥花生；语音播报让围坐的人一起参与。游戏的载体从「谁的设备」变成「大家眼前的一张桌子」。

## 功能

春节家庭等待时间，全家用一副眼镜玩 20 个春节游戏。枢纽圆桌选游戏，点头打开；每页一种玩法——问答选字、计数、敲拍、计时、走步骤、头动选方向——完成后记入记录并保存该游戏最佳纪录，圆桌上对应菜盘填亮。21 页（index 枢纽 + g01–g20），可反复玩。

## 场景

除夕围坐等开席、等春晚、等亲戚上门时，一副眼镜轮流戴或一人主持、众人一起猜，点头推进、语音报题。

## 方向构成

中国在地 × 游戏 × 注意力。中国在地承载春节习俗内容（福字、灯谜、饺子、舞狮、鞭炮、春联、剪纸、年夜饭、压岁钱、拜年、灯笼、糖瓜、门神、对联、元宵、龙灯、庙会套圈、窗花、春晚）；游戏承载二十种小玩法与最佳纪录闭环；注意力承载等待时间的共同注意力——围坐的人看同一张桌子。

## 眼镜独占能力

视线与头部方向协调 + 免手持现场闭环。接线写实：枢纽与各游戏页的 `onHeadGesture('nod')` 等价主确认，点头打开游戏、点头推进每一局，是每局的必经步；g01 贴福字方向与 g17 龙灯方向的 `_startSensor` 用 `AbsoluteOrientationSensor`（typeof 守卫，yaw 阈值 ±0.35，回正强制）转头选方向；TTS 播报题目、选项与结果。无清单权限，头部传感器与 TTS 不需要清单权限。换成手机 App，点头推进和转头选方向都要改成手指点按，围坐共同参与的形态就没了。

## 页面

21 页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行；子页左上角有一张小圆桌，二十道菜的上齐程度与本游戏位置一眼可见：

| 页面 | 画面 |
|---|---|
| pages/index | 年夜饭大圆桌俯视：转盘二十道菜盘即二十个游戏，选中盘升起放大、筷子伸向它，桌心写最佳纪录与已上桌道数 |
| pages/g01 贴福字方向 | 一扇门，福字菱形按所选方向（正/倒/斜/横）真实旋转，转头换方向 |
| pages/g02 猜灯谜 | 四盏谜灯笼挂在绳上，选中一盏升起，题面与答对进度在上方 |
| pages/g03 包饺子计数 | 饺子托盘俯视，数一个亮一个，数满十个上桌 |
| pages/g04 舞狮节奏 | 狮头与大鼓，六拍是鼓边六颗鼓钉，敲一拍亮一颗 |
| pages/g05 放鞭炮计时 | 一串鞭炮与秒表盘，计时中引线冒火花，停表后指针停在用时处 |
| pages/g06 写春联选字 | 四条春联卷轴，选中一条升起，缺字在卷轴上选 |
| pages/g07 剪纸选样 | 窗格上四幅菱形剪纸，选中一幅放大 |
| pages/g08 年夜饭菜名问答 | 桌边四盘菜，选中一盘升起，问的是菜名寓意 |
| pages/g09 压岁钱计算 | 四个红包扇形排开，选中一个升起 |
| pages/g10 拜年顺序 | 脚印小路通向长辈的门，五步一步一个脚印 |
| pages/g11 灯笼颜色 | 四盏灯笼挂起，选中一盏升起放大 |
| pages/g12 鞭炮数 | 一串十二个鞭炮，数一响炸亮一个 |
| pages/g13 糖瓜计数 | 糖瓜盘俯视，数一块亮一块 |
| pages/g14 门神选 | 四扇门板各站一位门神，选中一扇升起 |
| pages/g15 对联配对 | 四条下联卷轴与上联配对，选中一条升起 |
| pages/g16 元宵口味 | 四碗汤圆冒着热气，选中一碗升起 |
| pages/g17 龙灯方向 | 龙灯身躯盘旋，龙头按所选方位（东/南/西/北）真实摆向 |
| pages/g18 庙会套圈计数 | 六个福字桩，数一圈套中一个 |
| pages/g19 剪窗花步骤 | 一张纸的五种形态：折纸、画样、剪开、展开、贴窗 |
| pages/g20 春晚节目问答 | 舞台幕布下四台电视，选中一台升起；小圆桌显示整桌上齐程度 |

## 内容集

春节游戏 20 个：贴福字方向、猜灯谜（自撰新谜 4 条）、包饺子计数（目标 10 个）、舞狮节奏（6 拍）、放鞭炮计时、写春联选字（4 题）、剪纸选样、年夜饭菜名问答（4 题）、压岁钱计算（4 题）、拜年顺序（5 步）、灯笼颜色、鞭炮数（目标 12 响）、糖瓜计数（目标 8 块）、门神选、对联配对（4 题）、元宵口味（4 题）、龙灯方向、庙会套圈计数（目标 6 圈）、剪窗花步骤（5 步）、春晚节目问答（4 题）。

## 跨会话持久化

存储键 `chinaFestivalGameShuuV1`（选中游戏、各游戏最佳纪录、完成记录数组、lastError）。圆桌上填亮的菜盘与「已上桌 n/20 道」都由最佳纪录与记录实时算出。

## 权限

无清单权限。头部朝向传感器与 TTS 不需要清单权限，相机不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开/确认/换选项/数一个/语音等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（枢纽打开游戏，各局推进） |
| 转头左/右 | AbsoluteOrientationSensor | g01/g17 选方向（回正后再换） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取/解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo/navigateBack 异常）
- `E7001` 朝向传感器不可用或报错（g01/g17）

## 判定说明

二十个游戏是单体多玩法集合总控：Agent 之间不能互调，所以二十局装在同一台里，枢纽圆桌是总控台面。各局题面为自撰春节常识与习俗寓意，不引用现成谜语集。计数类（包饺子/鞭炮数/糖瓜/套圈）数的是眼前的实物或口头计数，点头记数，不声称相机识别。

## 诚实边界

- 本机只做屏上与语音呈现的流程，不承诺真机之外的能力。
- 失败时只显示裸错误码，不把英文报错原文直接上屏。
- 未登记、未测位、未到时的状态如实显示，不编造结果。
- 预览宿主无朝向传感器：g01/g17 转头选方向在预览中不可达，页面如实停在当前方向（可用换方向标签推进），传感器状态以真机为准。
- 计时为点头开始、点头停表的整秒计时，不做毫秒级判定。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），21 页全截：

![preview-china-festival-game-shuu-index.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-index.png)
![preview-china-festival-game-shuu-g01.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g01.png)
![preview-china-festival-game-shuu-g02.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g02.png)
![preview-china-festival-game-shuu-g03.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g03.png)
![preview-china-festival-game-shuu-g04.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g04.png)
![preview-china-festival-game-shuu-g05.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g05.png)
![preview-china-festival-game-shuu-g06.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g06.png)
![preview-china-festival-game-shuu-g07.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g07.png)
![preview-china-festival-game-shuu-g08.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g08.png)
![preview-china-festival-game-shuu-g09.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g09.png)
![preview-china-festival-game-shuu-g10.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g10.png)
![preview-china-festival-game-shuu-g11.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g11.png)
![preview-china-festival-game-shuu-g12.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g12.png)
![preview-china-festival-game-shuu-g13.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g13.png)
![preview-china-festival-game-shuu-g14.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g14.png)
![preview-china-festival-game-shuu-g15.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g15.png)
![preview-china-festival-game-shuu-g16.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g16.png)
![preview-china-festival-game-shuu-g17.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g17.png)
![preview-china-festival-game-shuu-g18.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g18.png)
![preview-china-festival-game-shuu-g19.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g19.png)
![preview-china-festival-game-shuu-g20.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g20.png)
![preview-china-festival-game-shuu-g01-s2.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g01-s2.png)

## 提审资料

### Feature Description

春节家庭等待时间的游戏集：一副眼镜玩 20 个春节小游戏，界面是年夜饭大圆桌俯视，转盘上二十道菜盘就是二十个游戏，选中的一盘升起放大。贴福字转头选方向、猜灯谜、包饺子计数、舞狮敲拍、放鞭炮计时、春联选字、压岁钱计算、拜年顺序、庙会套圈、剪窗花、春晚问答全都有。点头推进、语音报题，围坐的人不用看屏也能一起猜；玩完的游戏在圆桌上填亮一道菜，最佳纪录与完成记录跨会话保存。

### Opening Message

过年等人时别干坐着。打开游戏集，年夜饭圆桌转到哪道菜，就点点头玩哪道菜的游戏，玩完还有最佳纪录。

### Preview Media

[preview-china-festival-game-shuu-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-video.mp4)
![preview-china-festival-game-shuu-index.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-index.png)
![preview-china-festival-game-shuu-g01.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g01.png)
![preview-china-festival-game-shuu-g20.png](../../screenshots/china-festival-game-shuu/preview-china-festival-game-shuu-g20.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版年夜饭圆桌界面（21 页 canvas：圆桌转盘选游戏、每局小景、子页小圆桌上齐程度）；机制绘制图 proposal-china-festival-game-shuu-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、传感器接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；20 个春节游戏、最佳纪录与完成记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
