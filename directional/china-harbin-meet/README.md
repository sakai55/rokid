# 哈尔滨集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-harbin-meet
```

**AIX 直链下载**（最新 v1.1.0）：[china-harbin-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-harbin-meet.aix)

![机制绘制图：冰雪大世界冰城堡塔楼群与冰滑梯斜坡前，六处集合点是冰雕小景，选中防洪塔的光束穿过冰墙指向它](../../screenshots/china-harbin-meet/proposal-china-harbin-meet-drawn.png)

> *冰城就是界面，光穿冰墙走。* DI97 · 中国在地 × 指向性 GPS × 路缘坡（年长游客）。v1.1.0 界面画成哈尔滨冰雪大世界本身：冰城堡塔楼群剖面与冰滑梯斜坡在后，六处集合点是前排冰雕小景（正门冰拱、雪博会雪屋与雪人、防洪纪念塔、圣索菲亚洋葱顶、摩天轮、松花江索道缆车），选中的一座亮起、光束穿冰墙指向它；指引页测到位置后光束按真实八方位射出并带距离刻度；记录页每回到达点亮一盏冰灯。

## 为什么做它 — 走散发生在扶栏看冰灯的时候

在冰雪大世界走散，从来不是站在空地上、空着手的时候。是年长游客在冰滑梯边扶着栏杆，在摩天轮下的人流里被挤散，在零下二十度的夜里手套摘不下来、手机掏不出来——那一刻解锁手机、眯着眼看地图图钉，要的正是没有的那只手和那份注意力。

这个智能体把顺序倒过来。集合点不是走散之后在地图上找的，是出发前站在那里用 GPS 登记的。之后无论被挤到哪座冰雕旁，一次测位置就给出八方位（北/东北/东/东南/南/西南/西/西北）与距离，语音播报，光束画在眼前。双手继续扶栏，手套不用摘。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准也要一只手、一次解锁、一次低头，冰天雪地里还要摘手套。
- **手表**：抬腕能看距离，却指不了方向，小箭头还要另一只手操作。
- **耳机**：能念「东北方向约 120 米」，但念出来的方位没有参照系，东北还得自己找。
- **眼镜**：显示就在视线轴上，方位光束画在正看着的方向上，登记与测位置靠镜腿滑动、点按或点头。方向信息出现在方向本身所在的地方。

独占性同样直白：没登记就没有光束；测不到 GPS 就给裸错误码，绝不编一个位置安慰人。

## 功能

哈尔滨冰雪大世界年长游客与家人走散，双手扶栏不用掏手机，凭 GPS 方位距离回到登记的集合点，到达记一次。选点、登记、测位置、记到达，四步闭环可整晚反复用。

## 场景

哈尔滨冰雪大世界年长游客与家人走散，双手扶栏不用掏手机，凭 GPS 方位距离回到登记的集合点。

## 方向构成

中国在地 × 指向性 GPS × 路缘坡（年长游客）。指向性承载 GPS 八方位＋距离指引；路缘坡承载双手扶栏、戴手套时无手机可用的返程场景。

## 眼镜独占能力

锚定地点的方向：GPS cardinal 方位＋距离的返程指引，手机放口袋里看不到眼前指引。接线：app.json 声明 GEOLOCATION，guide 页调用 navigator.geolocation.getCurrentPosition（存在性守卫），_calc 做八方位换算与 haversine 距离（R=6371000，10 米取整）；拒绝报 E7003，其他定位失败报 E7002；未登记或定位不可用时不编造位置。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 冰城堡塔楼群与冰滑梯，六处集合点是冰雕小景，选中一座亮起、光束穿冰墙指向它 |
| pages/guide | 同一座冰城；未登记时只有冰雕，测位置后光束按真实八方位射出，带距离刻度并标方位与米数 |
| pages/record | 冰灯列：每回到达点亮一盏冰灯，灯下写集合点名 |

## 内容集

集合点 6 处：冰雪大世界正门、太阳岛雪博会入口、中央大街防洪纪念塔、圣索菲亚教堂广场、冰雪大世界摩天轮下、松花江索道站。

## 跨会话持久化

存储键 `chinaHarbinMeetV1`（已选集合点、已登记集合点、到达记录、lastError）。

## 权限

声明 GEOLOCATION（登记集合点与测位置）。相机与媒体权限不用；语音播报不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开指引/下一个/登记集合点/测位置等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选点页打开指引，指引页测位置） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7002` 定位不可用
- `E7003` 定位被拒绝

## 判定说明

哈尔滨一地一台：六处集合点均为哈尔滨真实地点，与其他城市 meet 台地点不同、集合点无同名，按多地 meet 共存先例建。机制为 GPS 登记返程集合，未登记不指引。

## 诚实边界

- 距离为估算值，按 10 米取整；屋内或 GPS 弱区如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。
- 光束是方位示意（集合点画在光束末端），不是地图；真实路线仍沿园区步道走。
- 预览宿主无 GPS：登记如实失败报 E7002；已登记与已测状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-harbin-meet-index.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-index.png)
![preview-china-harbin-meet-guide.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-guide.png)
![preview-china-harbin-meet-record.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-record.png)

## 提审资料

### Feature Description

哈尔滨冰雪大世界年长游客与家人走散，双手扶栏不用掏手机，凭 GPS 八方位与距离回到登记的集合点。六处真实集合点（冰雪大世界正门、太阳岛雪博会入口、中央大街防洪纪念塔、圣索菲亚教堂广场、冰雪大世界摩天轮下、松花江索道站）画成冰城前的冰雕小景，滑动移焦点、点按或点头确认。站在集合点登记，走散后测位置，光束按方位画在眼前并语音播报距离，到达跨会话记录。没登记不指引，测不到 GPS 给裸错误码，绝不编造位置。

### Opening Message

哈尔滨集合点已备好！选一处集合点站在那里登记，走散了凭方位光束与距离走回去。

### Preview Media

[preview-china-harbin-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-harbin-meet/preview-china-harbin-meet-video.mp4)
![preview-china-harbin-meet-index.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-index.png)
![preview-china-harbin-meet-guide.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-guide.png)
![preview-china-harbin-meet-record.png](../../screenshots/china-harbin-meet/preview-china-harbin-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版冰雪大世界界面（三页 canvas：冰雕选点、方位光束指引、冰灯记录）；机制绘制图 proposal-china-harbin-meet-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、GPS 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处哈尔滨集合点、GPS 登记、八方位加距离指引、到达记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
