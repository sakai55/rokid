# 第一句话

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-first-sentence
```

**AIX 直链下载**（最新 v1.1.0）：[first-sentence.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/first-sentence.aix)

![机制绘制图：河面波纹上踏脚石一列，每石一词，当前词石升起放大、词写成大字，六个场景是河对岸六处小景](../../screenshots/first-sentence/proposal-first-sentence-drawn.png)

> *开口的第一句，是一条要一步一步踩过去的河。* CC17 · 路缘坡。v1.1.0 界面画成逐词踏脚石过河：六个场景是河对岸的六处小景——餐馆的遮阳棚、自我介绍的名牌、电话亭、路口指示牌、面试的桌子、道歉时弯下的腰与一朵花；选中的第一句话是河面上一列踏脚石，每石一词。站上的那块石头升起放大，词写成大字；踩过的石头留下一圈圈涟漪；说完一句，近岸多一串脚印。

## 为什么做它 — 难的不是说话，是开口

对口吃者来说，一句话的难处高度集中在开头：第一句说出来，后面的话往往就顺了；卡住的，几乎总是第一个词。而开口的时刻偏偏最不由人——服务员站在桌边等你点餐，电话那头「喂」了一声，面试官抬头看你。压力最大的那几秒，正是需要提前把第一句备好的那几秒。

这个智能体只管第一句。六个最常见的开口场景（点餐、自我介绍、打电话、问路、面试开场、道歉）各存好一句第一句话，开口时逐词定速显示在视线内：一次只看一个词，点头进下一个词，可回上一个词。整句的负担被拆成一块一块的石头，每次只需要踩好脚下这一块。说完记一条记录——开口这件事，被记下来，成为可以回头看的进度。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：开口前低头看手机读句子，对方看到的是你在看屏幕；解锁、找备忘录的动作本身就把开口的时机错过了。
- **手表**：抬腕看词，视线离开对方的脸；词太小，逐词推进还要另一只手点。
- **耳机**：耳边有人声提示词，看起来像在听别人说话；而且听到的词还要再转成自己说出口的词，多一层转换。
- **眼镜**：词就在视线内、对方的脸也在视线内，两者不冲突；点头推进，双手不用动。对方看到的只是一个人看着他、慢慢把第一句说完——这正是路缘坡的本意：不显眼地把台阶垫平。

## 功能

口吃者开口前把第一句存好，开口时逐词定速显示在视线内。选场景、逐词说完、记一条记录，三步闭环。六个场景的第一句话共 28 个词（5/5/5/4/5/4），当前词大字显示在升起的踏脚石上，已过的词留涟漪与对勾，进度石子在下方。

## 场景

点餐、自我介绍、打电话、问路、面试开场、道歉——六个开口压力最大的日常时刻，站在对方面前，逐词说完第一句。

## 方向构成

路缘坡（CC）。路缘坡承载「为少数人的台阶」：整句拆成逐词、定速、视线内显示，把开口的门槛降到一次一个词；每个设计决定都服务于开口那几秒——大字、点头推进、可回退、说完有记录。

## 眼镜独占能力

第一视角免手持逐词指引。接线写实：`onHeadGesture('nod')` 点头进下一个词（最后一个词点头即记记录），镜腿滑动在绘制标签间移焦点、点按执行（下一个词/上一个/语音播报），TTS 可播报当前词与记录条数。无清单权限，TTS 不需要清单权限，相机零调用。换成手机 App，逐词显示要低头看屏，开口时与对方的视线接触就断了——独占性在姿态，不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 河对岸六处场景小景（餐馆/名牌/电话亭/指示牌/面试桌/道歉），选中场景亮起，它的第一句话化作踏脚石从近岸通向对岸 |
| pages/words | 河面踏脚石一列，每石一词；当前词石升起放大、词写成大字（26–40px），已过石留涟漪圈与对勾，对岸是目的地小景 |
| pages/record | 近岸脚印列：每说完一句多一串脚印并标场景名，河里留着踩过的石头 |

## 内容集

场景 6 个，第一句话共 28 个词：点餐「您好，我要一碗牛肉面，谢谢。」（5 词）、自我介绍「您好，我叫小林，很高兴认识您。」（5 词）、打电话「您好，我是小林，想问一件事。」（5 词）、问路「请问，地铁站怎么走？谢谢您。」（4 词）、面试开场「您好，我是今天的应聘者，请多指教。」（5 词）、道歉「对不起，是我来晚了，请原谅。」（4 词）。

## 跨会话持久化

存储键 `firstSentenceV1`（选中场景、打勾/答题/计数状态、完成记录数组、lastError）。记录页脚印列与总数由记录数组实时算出，最近 6 条逐串显示。

## 权限

无清单权限。TTS 与头部手势不需要清单权限，相机零调用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（逐词显示/看记录/下一个词/上一个/语音播报） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页进逐词显示，逐词页进下一个词） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 记录保存失败（存储写入抛错）
- `E3005` 播报失败（TTS speak 抛错）
- `E8001` 页面切换失败（navigateTo/navigateBack 抛错）

注：本台读取存储失败时静默回退默认数据，不显示错误码（存量行为，机制层未改）。

## 判定说明

只管第一句、不管整篇：六句都是真实开口场景的第一句话，逐词拆分按语义停顿切。推进全靠本人点头/按键，不声称麦克风自动跟随进度；节拍点是视觉的，不出声催促。

## 诚实边界

- 只管第一句，不管整篇演讲；节拍点是视觉的，不出声催促。
- 推进全靠本人点头/按键，不声称麦克风自动跟随进度。
- 生活辅助用途，不替代医疗诊断与治疗建议。
- 预览中点头手势不可达，逐词推进在预览里靠点按「下一个词」标签完成；真机点头节奏待验证。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-first-sentence-index.png](../../screenshots/first-sentence/preview-first-sentence-index.png)
![preview-first-sentence-words.png](../../screenshots/first-sentence/preview-first-sentence-words.png)
![preview-first-sentence-record.png](../../screenshots/first-sentence/preview-first-sentence-record.png)
![preview-first-sentence-words-s2.png](../../screenshots/first-sentence/preview-first-sentence-words-s2.png)
![preview-first-sentence-record-s2.png](../../screenshots/first-sentence/preview-first-sentence-record-s2.png)

## 提审资料

### Feature Description

开口的第一句最难，这个智能体只管第一句。点餐、自我介绍、打电话、问路、面试开场、道歉六个场景各存好一句第一句话，开口时逐词显示在视线内：河面踏脚石每石一词，当前词大字升起，点头进下一个词，可回上一个词，说完记一条记录。双手不用动，视线不离开对方——为口吃者把开口的台阶垫平。

### Opening Message

开口的第一句最难。先把它存好，开口时一个词一个词慢慢来，踩着石头过河。

### Preview Media

[preview-first-sentence-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/first-sentence/preview-first-sentence-video.mp4)
![preview-first-sentence-index.png](../../screenshots/first-sentence/preview-first-sentence-index.png)
![preview-first-sentence-words.png](../../screenshots/first-sentence/preview-first-sentence-words.png)
![preview-first-sentence-record.png](../../screenshots/first-sentence/preview-first-sentence-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版踏脚石过河界面（三页 canvas：对岸六处场景小景、逐词踏脚石大字、脚印记录列）；机制绘制图 proposal-first-sentence-drawn.png；15 秒预览视频；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六个场景第一句话逐词显示、说完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
