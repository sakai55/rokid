# 长城集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-greatwall-meet
```

**AIX 直链下载**（最新 v1.1.0）：[china-greatwall-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-greatwall-meet.aix)

![机制绘制图：城墙垛口沿山势蜿蜒起伏，六个集合点是六座烽火台，选中的一座点起烽火、烟气上卷，墙下松林点缀山坡](../../screenshots/china-greatwall-meet/proposal-china-greatwall-meet-drawn.png)

> *集合点是烽火台，选中的那座先点火。* DI67 · 中国在地 × 指向性 GPS × 路缘坡（年长游客）。v1.1.0 界面画成长城本身：垛口锯齿沿山势起伏，六个集合点是六座烽火台，选中的一座点起烽火；指引页测到位置后光束沿城墙按真实八方位射出；记录页每回到达在对应烽火台上多插一面旗。

## 为什么做它 — 走散发生在城墙上

长城上走散，从来不是站在平地上、空着手的时候。是在陡峭的台阶上扶着墙，在烽火台的人流里被挤散，年长游客与家人一回头就找不到彼此——那一刻掏手机、解锁、眯着眼看地图图钉，要的正是你没有的那只手和那份注意力。

这个智能体把顺序倒过来。集合点不是走散之后在地图上找的，是出发前站在那里用 GPS 登记的。之后无论被挤到哪一段城墙，一次测位置就给出八方位（北/东北/东/东南/南/西南/西/西北）与距离，语音播报，光束沿城墙方向画在眼前。双手继续扶墙。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准也要一只手、一次解锁、一次低头，在陡峭台阶上这三样都危险，年长游客更甚。
- **手表**：抬腕能看距离，却指不了方向，小箭头还要另一只手操作。
- **耳机**：能念「东北方向约 120 米」，但念出来的方位没有参照系，东北还得你自己找。
- **眼镜**：显示就在视线轴上，方位光束画在你正看着的方向上，登记与测位置靠镜腿滑动、点按或点头。方向信息出现在方向本身所在的地方——这正是这台机器的全部论点。

这也是本件的指向性哲学：**方向不是读的数据，是沿城墙射出的光束。** 独占性同样直白：没登记就没有光束；测不到 GPS 就给裸错误码，绝不编一个位置安慰人。

## 功能

长城上走散的年长游客与家人不用掏手机，凭 GPS 方位距离回到登记的集合点，到达记一次。选点、登记、测位置、记到达，四步闭环可全天反复用。

## 场景

中国长城上年长游客与家人走散后不用掏手机，凭 GPS 方位距离回到登记的集合点。

## 方向构成

中国在地 × 指向性 GPS × 路缘坡（年长游客）。指向性承载 GPS 八方位＋距离指引；路缘坡承载年长游客双手扶墙、不用掏手机的返程场景。

## 眼镜独占能力

锚定地点的方向：登记集合点时存下此刻 GPS 位置，测位置时换算八方位与 haversine 距离（10 米取整），光束按方位画在视线里。接线：app.json 声明 GEOLOCATION，guide 页调用 navigator.geolocation.getCurrentPosition（存在性守卫），_calc 做八方位换算；拒绝报 E7003，其他定位失败报 E7002；未登记或定位不可用时不编造位置。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 城墙沿山势蜿蜒：六个集合点是六座烽火台，选中台点起烽火、烟气上卷，行者在墙上 |
| pages/guide | 同一段城墙；未登记时只有烽火台，测位置后光束按真实八方位射出并标方位与米数 |
| pages/record | 城墙与烽火台，每回到达在对应台上多插一面旗 |

## 内容集

集合点 6 处：八达岭长城入口、居庸关售票处、慕田峪索道站、金山岭东门、司马台东门、箭扣山下停车场。

## 跨会话持久化

存储键 `chinaGreatwallMeetV1`（已选集合点、已登记集合点、到达记录、lastError）。

## 权限

GEOLOCATION（登记集合点与测位置）。相机与媒体权限不用；语音播报不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开指引/下一个/登记集合点/测位置等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选点页打开指引，指引页测位置） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7002` 定位不可用
- `E7003` 定位被拒绝

## 判定说明

与同系列 meet 台机制相同（GPS 返程集合）、地点不同（长城六处入口与关口），6 个集合点无逐字重复，按多地 meet 共存先例建。

## 诚实边界

- 距离为估算值，按 10 米取整；屋内或 GPS 弱区如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。
- 光束是方位示意，不是地图；真实路线仍沿城墙走。
- 预览宿主无 GPS：登记如实失败报 E7002；已登记与已测状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选点 → 指引 → 登记（预览无 GPS，如实失败）→ 记录：

![preview-china-greatwall-meet-index.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-index.png)
![preview-china-greatwall-meet-guide.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-guide.png)
![preview-china-greatwall-meet-record.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-record.png)

## 提审资料

### Feature Description

长城上走散的年长游客与家人不用掏手机，凭 GPS 八方位与距离回到登记的集合点。六个集合点（八达岭、居庸关、慕田峪、金山岭、司马台、箭扣）画成城墙上的六座烽火台，选中台点起烽火，滑动移焦点、点按或点头确认。站在集合点登记，走散后测位置，光束按方位画在眼前并语音播报距离，到达跨会话记录。没登记不指引，测不到 GPS 给裸错误码，绝不编造位置。

### Opening Message

长城集合点已备好！选一处集合点站在那里登记，走散了凭方位光束与距离走回去。

### Preview Media

[preview-china-greatwall-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-greatwall-meet/preview-china-greatwall-meet-video.mp4)
![preview-china-greatwall-meet-index.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-index.png)
![preview-china-greatwall-meet-guide.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-guide.png)
![preview-china-greatwall-meet-record.png](../../screenshots/china-greatwall-meet/preview-china-greatwall-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版城墙烽火台界面（三页 canvas：烽火台选点、方位光束指引、台上插旗记录）；机制绘制图 proposal-china-greatwall-meet-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六个长城集合点、GPS 登记、八方位加距离指引、到达记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
