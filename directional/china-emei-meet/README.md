# 峨眉集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-emei-meet
```

**AIX 直接下载**（最新版 v1.1.0）：[china-emei-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-emei-meet.aix)

![机制绘制图：峨眉山脊剖面，六处集合点是山脊上六座小庙，之字山路盘上山坡、云海横在半山，一道视线光束从走散的佩戴者射向金顶灯塔](../../screenshots/china-emei-meet/proposal-ridge-beam.png)

> *The ridge is the list; the beam is the direction.* DI118 · 中国在地 × 指向性 GPS × 路缘坡。v1.1.0 界面改为山脊剖面绘制：六处集合点沿山脊排开、选中的亮起光柱，指引页把集合点画成山顶灯塔、测到位置后一道光束按真实八方位射向它，记录页是云海石阶、每次到达留一枚脚印。

## 为什么做它 — 走散发生在手扶着栏杆的时候

峨眉山的路是一级一级的石阶，人是一队一队往上走的。走散很少发生在平地上：它发生在双手扶着栏杆、眼睛盯着脚下台阶、云雾把前后的人都吞掉的那一段。等你发现同伴不在了，你要做的第一件事是停下来、腾出一只手、掏出手机、解锁、在强光或雾气里眯着眼找地图上那个小点——而台阶还在脚下，栏杆还等着那只手。

这件作品把顺序倒过来：集合点不是走散之后在地图上找的，是走散之前站在那里登记的。站在报国寺、清音阁或金顶时点一下「登记集合点」，眼镜存下此刻的 GPS 位置；之后无论走到哪一折之字路上，点「测位置」，它用八方位（北／东北／东／东南／南／西南／西／西北）加距离告诉你集合点在哪边、还有多远，并语音播报。手不离栏杆，眼睛不离台阶太久。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准，也要腾手、掏出、解锁、低头。在石阶上低头看屏幕，正是走散和踩空共同的姿势。
- **手表**：抬腕能瞥一眼距离，但指不了方向；小屏幕上的箭头还要另一只手去点。
- **耳机**：能播报「东北方向约 120 米」，但声音没有参照系——东北是哪边，还得自己在雾里找。
- **眼镜**：显示屏与视线同轴，方位光束就画在你正看着的山路上；登记和测位置都靠镜腿滑动、点按或点头完成，双手始终扶着栏杆。方向信息出现在方向本身所在的地方，这是只有戴在视线轴上的设备才做得到的事。

这也是本作的指向性哲学：**方向不是一条要读的数据，是一道要看的光。** 集合点被登记成山顶的灯塔，测位置时光束按真实罗盘方位射出——你转身，光束所指的方位不变，你和它的关系一目了然。排他性同样直白：没有登记，就没有光束；GPS 测不到，就如实报裸码。绝不编造一个位置来安慰你。

## 功能

中国峨眉山景区游客双手扶栏不用掏手机，凭 GPS 方位距离回到登记的集合点，到达记录跨会话保存。选点、登记、测位置、到达记录四步闭环，可反复使用。

## 场景

中国峨眉山景区游客双手扶栏不用掏手机，凭 GPS 方位距离回到登记的集合点。

## 方向构成

中国在地 × 指向性 GPS × 路缘坡（登山游客返程集合）。指向性承载 GPS 八方位＋距离案内；路缘坡承载登山走散后双手扶栏返程的无障碍场景。每个方向在场景里承担不可替代的一环，非功能拼盘。

## 眼镜独占能力

GPS 方位锚定：登记集合点时存下此刻 GPS 位置，测位置时换算八方位（北／东北／东／东南／南／西南／西／西北）与 haversine 距离（10 米取整），光束按方位绘制并语音播报。接线：app.json 声明 GEOLOCATION＋navigator.geolocation.getCurrentPosition（存在性守卫）＋_calc 八方位换算；拒绝报 E7003，其他定位失败报 E7002；未登记或定位不可用时不编造位置。换成手机 App，这套流程在石阶上要腾手低头才能完成——独占性在姿势，不在算法。

## 页面

三页均为 canvas 绘制（480×352、单色绿绿色阶），每页视觉构成不同，不是框＋字列表：

| 页面 | 画面 |
|---|---|
| pages/index | 山脊剖面选点：六座小庙沿之字山路从报国寺爬到金顶，云海横在半山，选中的亮起光柱 |
| pages/guide | 光束指引：之字山路近景，集合点是山顶灯塔；未登记时庙未亮、虚线圈标待登记，测到后光束按八方位射向它 |
| pages/record | 云海石阶记录：六级石阶自左上向右下，每次到达在阶上留一枚脚印与集合点名 |

## 内容集

集合点 6 处（网上核实为真实峨眉山地点：报国寺、伏虎寺、清音阁、万年寺、洗象池、金顶；登山路线见维基导游《峨眉山国家公园》，长线自报国寺经清音阁、洗象池至金顶）。与同山岳的 china-mountain-meet（黄山点：迎客松、光明顶、天都峰、莲花峰、西海大峡谷、玉屏楼）与 china-huashan-meet（华山点）0 重叠；与其他中国集合点无同名集合点。

## 跨会话持久化

存储键 `chinaEmeiMeetV1`（已选集合点、已登记集合点、到达记录、lastError）。

## 权限

GEOLOCATION（定位：登记集合点与测位置）。语音播报不需要清单权限，相机不用。

## 手势映射

| 手势（镜腿触控板） | 键事件 | 在本 Agent 中的作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（打开指引／测位置） |
| 上滑／下滑 | ArrowUp / ArrowDown | 切换集合点（光柱沿山脊移动） |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页 |

屏上按钮为点按兜底（打开指引／下一个／看记录／播报／测位置／登记集合点／到达记录／返回），与手势等价。

## 错误码

失败时眼镜屏显裸码、最近一次错误写入持久数据的 `lastError`（含码、本台 slug、版本与原文）。本台可能出现的码：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7002` 定位失败
- `E7003` 定位权限未给

## 判定说明

峨眉集合点与 china-mountain-meet（黄山）、china-huashan-meet（华山）机制相同（GPS 返程集合），地点不同，6 个集合点无逐字重复，按泰山／丽江等多地 meet 共存先例建。

## 诚实边界

- 距离为估算值，按 10 米取整；屋内或 GPS 弱区如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引，光束不出现。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。
- 光束是方位示意（庙画在束端），不是地图；真实路线仍须沿山路走。
- 预览主机无 GPS：登记必然失败并如实显示 E7002（见截图 guide-error），已登记／已测位置两态在预览中不可达，不硬造；真机验证待 GO 一轮。

## 预览截图

以下为 v1.1.0 本地预览渲染（480×352 眼镜画布，2× 出图 960×704），脚本实走选点→指引→登记（预览无 GPS，诚实失败）→记录全流程：

![preview-china-emei-meet-index.png](../../screenshots/china-emei-meet/preview-china-emei-meet-index.png)
![preview-china-emei-meet-index-s2.png](../../screenshots/china-emei-meet/preview-china-emei-meet-index-s2.png)
![preview-china-emei-meet-guide.png](../../screenshots/china-emei-meet/preview-china-emei-meet-guide.png)
![preview-china-emei-meet-guide-error.png](../../screenshots/china-emei-meet/preview-china-emei-meet-guide-error.png)
![preview-china-emei-meet-record.png](../../screenshots/china-emei-meet/preview-china-emei-meet-record.png)

## 提审资料 (Review Submission)

### Feature Description

中国峨眉山景区游客双手扶栏不用掏手机，凭 GPS 方位距离回到登记的集合点。六处集合点（报国寺、伏虎寺、清音阁、万年寺、洗象池、金顶）沿山脊剖面排开，滑动选点、点头确认；站在集合点登记此刻 GPS，走散后测位置即得八方位与距离（10 米取整）并语音播报，光束按方位指向集合点。到达记录跨会话保存。未登记不给指引，GPS 测不到如实报码，不编造位置。

### Opening Message

峨眉集合点已备好！沿山脊选一处集合点，站在那里登记，走散时凭光束方位与距离走回去。

### Preview Media

[preview-china-emei-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-emei-meet/preview-china-emei-meet-video.mp4)
![preview-china-emei-meet-index.png](../../screenshots/china-emei-meet/preview-china-emei-meet-index.png)
![preview-china-emei-meet-guide.png](../../screenshots/china-emei-meet/preview-china-emei-meet-guide.png)
![preview-china-emei-meet-record.png](../../screenshots/china-emei-meet/preview-china-emei-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 山脊剖面绘制界面（三页 canvas 绘制：山脊选点光柱、之字山路光束指引、云海石阶脚印记录）；机制绘制图 proposal-ridge-beam.png；15 秒预览视频重录
- Improvements: 每页 def 补 navigationBarTitleText（aix check 无 AIX050）；共用绘制原语收进 lib.js；README 按叙事风格重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码裸码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首个版本；六处峨眉山集合点选点、GPS 登记、八方位＋距离指引、到达记录跨会话保存

## 设备测试信息

| 项目 | 内容 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
