# 找零核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-change-check
```

**AIX 直链下载**（最新 v1.1.0）：[change-check.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/change-check.aix)

![机制绘制图：收银台面俯视，应付、实付、找回三摞硬币柱并排，找回柱与应找的虚影柱比高，结论一句话在上方](../../screenshots/change-check/proposal-change-check-drawn.png)

> *钱摞得一样高，就是对的。* CC19 · 路缘坡。v1.1.0 界面画成收银台面本身：六件商品是台面上的物件——水瓶、面包、牛奶盒、鸡蛋托、青菜、纸巾盒；核对页应付、实付、找回是三摞硬币柱，柱高就是金额，找回柱旁边立一摞虚影的「应找」柱，两摞一样高，结论就是「对的」。

## 为什么做它 — 算不清找零的人，怕的不是算错，是当场没法确认

有些人算术吃力，付款后找回一把零钱，站在收银台前既算不清、又不好意思慢慢算，只能揣进口袋走，吃亏了也不知道。手机计算器帮不上忙：要掏、要解锁、要把算式一步步按出来，按完还要自己判断对不对——难的正是判断那一步。

这个智能体把判断收成一句话。选好买的东西（应付额就定了），用大步长调好实付额和找回额，按一下「结论」，屏上只出现一句话：「对的」，或者「少了 X 元」。不显示算式，不需要再算一遍。硬币柱的高度把金额画成看得见的高矮，找回柱和应找柱一样高，就是对的。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：计算器要一只手加一串按键，算式过程全摆在屏上，算不清的人还是算不清。
- **手表**：屏小、按键更小，调金额和看结论都费劲。
- **耳机**：能念结论，但调实付和找回两个数字没有着落，念错一位无从核对。
- **眼镜**：结论就在视线里，硬币柱的高矮一眼可比，调数字靠镜腿滑动移焦点、点按执行，手里拎着购物袋也不耽误；结论同时语音播报一遍。

路缘坡的论点在这里很具体：为算不清的人把「算」整个拿走，只留「看一句话」。

## 功能

6 件商品选应付额，实付额（±100 元步长）与找回额（±1 元步长）调好后按结论，只显示一句话结论并播报，记录自动保存，最近 6 条可回看。选商品 → 调金额 → 看结论 → 记录保存，付款当场可反复用。

## 场景

算不清找零的人付款后只看一句结论「对的」或「少了 X 元」，当场核对不吃亏。

## 方向构成

路缘坡。场景核心是算不清找零的人在付款当场不吃亏：购物选应付额、找零核对只给一句结论、核对记录三环都服务于这一环，不是功能拼盘。

## 眼镜独占能力

免手持的一句话结论：金额用大步长标签调（实付 ±100、找回 ±1），结论以大字画在视线里并语音播报，硬币柱高度即金额、高矮可比。接线写实：无清单权限，不调用相机与定位；语音播报走宿主 speechSynthesis（不设置 utterance 的 lang）；点头触发 primaryTap（核对页即「结论」）。换成手机要掏、解锁、按算式，独占性在姿态与「只给结论」的呈现，不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 收银台面俯视：六件商品物件排在台面上（水瓶/面包/牛奶盒/鸡蛋托/青菜/纸巾盒），选中件圈亮并标价，收银机在台面后 |
| pages/check | 三摞硬币柱（应付/实付/找回，柱高=金额）加一摞虚影应找柱并排比高，实付≥100 时背后画纸币，结论一句话在上方 |
| pages/record | 最近 6 次核对的小硬币摞，摞下写商品与结论 |

## 内容集

购物 6 件及应付额：矿泉水 3 元、面包 8 元、牛奶 12 元、鸡蛋 15 元、青菜 6 元、纸巾 10 元。实付默认等于应付额、找回默认 0；结论三态：对的 / 少了 X 元 / 多了 X 元；同一组数字重复按结论不重复记账。

## 跨会话持久化

存储键 `changeCheckV1`（选中商品、核对记录数组、lastError）。

## 权限

无清单权限。语音播报不需要清单权限，相机与定位不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（核对页八个标签：付±100/找±1/结论/播报/记录/返回） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选商品页去核对，核对页出结论） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败

## 判定说明

路缘坡判定：目标用户是算不清找零的人，机制把算式整体拿走、只留一句话结论，与通用计算器/记账类默认能力不同本体；金额为本人登记的数字，不接商家账目，不冒充对账工具。

## 诚实边界

- 金额是本人登记/输入的，结论只核对数字，不代表商家账目；结论只回答找回的钱对不对，不证明商家收银无误。
- 结论只显示一句话，不显示算式步骤；算不清的人不需要再算一遍。
- 本台是生活辅助，不作财务与消费建议。
- 硬币柱高度按对数缩放画示意（100 元与 3 元同屏可比），不是等比刻度；精确金额以柱顶数字为准。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选商品 → 核对 → 记录：

![preview-change-check-index.png](../../screenshots/change-check/preview-change-check-index.png)
![preview-change-check-check.png](../../screenshots/change-check/preview-change-check-check.png)
![preview-change-check-check-s2.png](../../screenshots/change-check/preview-change-check-check-s2.png)
![preview-change-check-record.png](../../screenshots/change-check/preview-change-check-record.png)

## 提审资料

### Feature Description

找零核对：算不清找零的人的付款帮手。收银台面上选一件商品定应付额，实付与找回画成硬币柱、用大步长调好，按结论只看一句话「对的」或「少了 X 元」，找回柱与应找柱一样高就是对的。当场核对不吃亏，结论语音播报，记录跨会话保存。

### Opening Message

付款后别急着走。选一件商品、调好实付和找回，按一下结论，只看一句话就知道找零对不对。

### Preview Media

[preview-change-check-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/change-check/preview-change-check-video.mp4)
![preview-change-check-index.png](../../screenshots/change-check/preview-change-check-index.png)
![preview-change-check-check.png](../../screenshots/change-check/preview-change-check-check.png)
![preview-change-check-record.png](../../screenshots/change-check/preview-change-check-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版收银台面界面（三页 canvas：商品物件台面、三摞硬币柱比高核对、记录小硬币摞）；机制绘制图 proposal-change-check-drawn.png；15 秒预览视频；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮（核对页八标签缩短文案）；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；6 件购物选应付额、找零核对一句结论、核对记录最近 6 条与总数、跨会话持久化

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
