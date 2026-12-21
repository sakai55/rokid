# 高铁站集合

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-rail-meet
```

**AIX 直链下载**（最新 v1.1.0）：[china-rail-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-rail-meet.aix)

![机制绘制图：高铁站穹顶剖面横贯画面，弧形站房屋顶与玻璃幕墙下六个集合点是长椅、问询台与集合柱小景，光束从天窗落到选中的集合柱上](../../screenshots/china-rail-meet/proposal-china-rail-meet-drawn.png)

> *大厅就是界面，光从穹顶落到集合点。* DI53 · 中国在地 × 指向性 × 路缘坡。v1.1.0 界面画成高铁站候车大厅本身：弧形站房屋顶与玻璃幕墙横贯画面，六个集合点是站台长椅、问询台与集合柱小景，选中处一道光束从天窗落下；指引页测到位置后方位光束射过距离环；记录页一排长椅上逐条盖到着印。

## 为什么做它 — 走散发生在人流里

中国高铁站内，年长旅客与家人走散后，要在人流里掏手机、解锁、眯着眼找家人刚发来的定位——那一刻手里往往还拖着行李，耳边是广播，身边是往检票口涌的人。

这个智能体把顺序倒过来。集合点不是走散之后在地图上找的，是出发前站在那里用 GPS 登记的。之后无论被挤到大厅哪一角，一次测当前位置就给出八方位（北／东北／东／东南／南／西南／西／西北）与距离，语音播报，光束画在眼前。不用掏手机。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准也要一只手、一次解锁、一次低头，在人流里这三样都缺。
- **手表**：抬腕能看距离，却指不了方向，小箭头还要另一只手操作。
- **耳机**：能念「东北方向约 120 米」，但念出来的方位没有参照系，东北还得你自己找。
- **眼镜**：显示就在视线轴上，方位光束画在你正看着的方向上，登记与测位置靠镜腿滑动、点按或点头。方向信息出现在方向本身所在的地方——这正是这台机器的全部论点。

这也是本件的指向性哲学：**方向不是读的数据，是看的光束。** 独占性同样直白：没登记就没有光束；测不到 GPS 就给裸错误码，绝不编一个位置安慰人。

## 功能

高铁站内走散后，凭 GPS 八方位与距离回到登记的集合点并记录到着。选点、登记、测当前位置、记到着，四步闭环可反复用。

## 场景

中国高铁站内，年长旅客与家人走散后不用掏手机，凭方位距离回到登记的集合点。

## 方向构成

中国在地 × 指向性 × 路缘坡。指向性承载 GPS 八方位＋距离指引；路缘坡承载年长旅客在人流中无手机可用的返程集合场景。

## 眼镜独占能力

GPS cardinal 锚定：登记集合点时存下此刻 GPS 位置，测当前位置时换算八方位与 haversine 距离（10 米取整），光束按方位画在视线里。接线：`app.json` 声明 `GEOLOCATION`；`pages/index/index.ink` 的 `saveTap` 与 `pages/guide/index.ink` 的 `primaryTap` 调用 `navigator.geolocation.getCurrentPosition`（存在性守卫，缺失或报错报 E7002，权限被拒报 E7003）；`pages/guide/index.ink` 的 `_calc` 由经纬度差算方位角再换算为 8 方位（北／东北／东／东南／南／西南／西／西北），haversine 距离 10 米取整。方角案内是回到集合点的必经步；未登记时明示「未登记」，不编造位置。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 穹顶剖面与玻璃幕墙：六个集合点是长椅／问询台／集合柱小景，选中处光束从天窗落下，已登记处有标记 |
| pages/guide | 同一座大厅；未登记或未测位时光束落在已登记集合点上，测到位置后方位光束射过距离环并标方位与米数 |
| pages/record | 一排长椅，最近 6 条到着记录逐条盖到着印，最新一条印最亮 |

## 内容集

集合点 6 处：北京南站·南广场东侧长椅、上海虹桥站·出发层问询处旁长椅、广州南站·东广场集合柱旁、成都东站·西进站口长椅、深圳北站·东广场长椅、武汉站·东进站口长椅；到着记录按实际条数计。

## 跨会话持久化

存储键 `chinaRailMeetV1`（已选集合点、集合点名称与经纬度、登记时间、到着记录数组、lastError）。

## 权限

`GEOLOCATION` 一个（登记集合点与测当前位置）。定位被拒或不可用时如实降级，不编造位置；TTS 与头部传感器不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（登记集合点／方角案内／测当前位置／我到了等） |
| 上滑／下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页进方角案内，指引页测当前位置，记录页回首页） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时在眼镜屏上显示裸码，TTS 只读码本身，最近一次错误写入持久化数据的 `lastError`（含码、本机 slug、版本与原文）。本机可能出现的码：

- `E5001` 记录保存失败（存储写入异常）
- `E5002` 记录读取失败（读取／解析异常）
- `E3005` 播报失败（TTS speak 异常）
- `E8001` 页面切换失败（navigateTo／navigateBack 异常）
- `E7002` 定位失败（GPS 不可用／测位报错）
- `E7003` 定位权限未给（位置利用被拒）

## 判定说明

六处集合点是真实高铁站的站内位置，名称照内容集；集合点经纬度只在登记时由 GPS 实测存下，不写死坐标。判定以登记实测为准，未登记不指引。

## 诚实边界

- 距离是含误差的概算（10 米取整），不是精确步行路线。
- 站内 GPS 信号弱时可能测不出来，测不出会如实说。
- 未登记的地点不做案内；集合点以本人登记为准，站内官方指引优先。
- 光束是方位示意（集合点画在光束末端），不是地图；真实路线仍沿站内通道走。
- 预览宿主无 GPS：登记与测位如实失败报 E7002；已登记与已测状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

![preview-china-rail-meet-index.png](../../screenshots/china-rail-meet/preview-china-rail-meet-index.png)
![preview-china-rail-meet-guide.png](../../screenshots/china-rail-meet/preview-china-rail-meet-guide.png)
![preview-china-rail-meet-record.png](../../screenshots/china-rail-meet/preview-china-rail-meet-record.png)
![preview-china-rail-meet-record-s2.png](../../screenshots/china-rail-meet/preview-china-rail-meet-record-s2.png)

## 提审资料

### Feature Description

中国高铁站内走散后的集合助手：六处真实站内集合点（北京南站、上海虹桥站、广州南站、成都东站、深圳北站、武汉站的长椅／问询台／集合柱）画在穹顶大厅剖面里，滑动移焦点、点按或点头确认。站在集合点登记，走散后测当前位置，凭 GPS 八方位光束与距离走回去，到着跨会话记录，不用掏手机。没登记不指引，测不到 GPS 给裸错误码，绝不编造位置。

### Opening Message

走散了别慌。先登记集合点，再看方角与距离走回去，到了就记一笔。

### Preview Media

[preview-china-rail-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-rail-meet/preview-china-rail-meet-video.mp4)
![preview-china-rail-meet-index.png](../../screenshots/china-rail-meet/preview-china-rail-meet-index.png)
![preview-china-rail-meet-guide.png](../../screenshots/china-rail-meet/preview-china-rail-meet-guide.png)
![preview-china-rail-meet-record.png](../../screenshots/china-rail-meet/preview-china-rail-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版穹顶大厅界面（三页 canvas：长椅／问询台／集合柱选点、方位光束与距离环指引、长椅到着印记录）；机制绘制图 proposal-china-rail-meet-drawn.png；keyup 配对账本，滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 初版；六处高铁站集合点、GPS 登记、八方位加距离指引、到着记录跨会话保存
- Improvements: 无（初版）
- Fixes: 无（初版）

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
