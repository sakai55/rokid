# 校门口集合

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-school-meet
```

**AIX 直链下载**（最新 v1.1.0）：[china-school-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-school-meet.aix)

![机制绘制图：校门伸缩门菱形格栅栏横贯画面，两端门柱挂校牌，栅栏后六个集合点是校内小景，光束越过栅栏指向选中的集合点](../../screenshots/china-school-meet/proposal-china-school-meet-drawn.png)

> *伸缩门就是界面，光越过栅栏指路。* DI56 · 中国在地 × 指向性 × 路缘坡。v1.1.0 界面画成放学时的校门口本身：菱形格伸缩栅栏横贯画面、两端门柱挂着校牌，六个集合点是栅栏后的校内小景（集合柱、长椅、传达室、花坛、操场集合牌、幼儿园滑梯），选中点的光束越过栅栏指过去；方角案内页光束按真实八方位射出并带距离刻度；记录页每到校一次，门外多一个排队的书包。

## 为什么做它 — 放学的人潮里，掏手机最难

小学放学那几分钟，校门口是全天最挤的地方。年长家长接孩子，被人流冲散、找不着约好的集合柱时，一只手还拎着书包和水壶——掏手机、解锁、在地图上找图钉，要的正是那一刻没有的手和注意力，孩子还在人堆里等着。

这个智能体把顺序倒过来。集合点不是走散之后在地图上找的，是站在那里时用 GPS 登记的。之后无论被挤到哪边，一次测位置就给出八方位（北/东北/东/东南/南/西南/西/西北）与约多少米，语音播报，光束越过伸缩门画在眼前。拎书包的手不用松开。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准也要一只手、一次解锁、一次低头，在放学人潮里这三样都难。
- **手表**：抬腕能看距离，却指不了方向，小箭头还要另一只手操作。
- **耳机**：能念「东北方向约 80 米」，但念出来的方位没有参照系，东北还得自己找。
- **眼镜**：显示就在视线轴上，方位光束画在正看着的方向上，登记与测位置靠镜腿滑动、点按或点头。方向信息出现在方向本身所在的地方。

独占性同样直白：没登记就没有光束；测不到 GPS 就给裸错误码，绝不编一个位置安慰人。

## 功能

年长家长与孩子在校门口走散后，凭 GPS 八方位与距离回到登记的集合点并记录到校。选点、登记、测位置、记到校，四步闭环可每天放学反复用。

## 场景

中国小学放学时，年长家长与孩子在校门口走散后不用掏手机，凭方位距离回到登记的集合柱。

## 方向构成

中国在地 × 指向性 × 路缘坡。指向性承载 GPS 八方位＋距离指引；路缘坡承载双手拎书包、人潮里无手机可用的返程场景。

## 眼镜独占能力

GPS 方位锚定：登记集合点时存下此刻 GPS 位置，测位置时换算八方位与 haversine 距离（10 米取整），光束按方位画在视线里。接线：app.json 声明 GEOLOCATION，index 页 saveTap 与 guide 页 primaryTap 调用 navigator.geolocation.getCurrentPosition（存在性守卫），_calc 做八方位换算；拒绝报 E7003，其他定位失败报 E7002；未登记或定位不可用时不编造位置。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 教学楼与伸缩门栅栏：六个集合点是栅栏后的校内小景，选中点亮起、光束越过栅栏指向它，已登记点带标记 |
| pages/guide | 同一座校门；未登记时只有小景，测位置后光束按真实八方位射出，带距离刻度并标方位与米数 |
| pages/record | 校门与小景，门外书包列每到校一次多一个 |

## 内容集

集合点 6 处：东门集合柱、西门长椅、南门传达室旁、北门花坛边、操场入口集合牌、幼儿园门口长椅；8 方位：北／东北／东／东南／南／西南／西／西北；到校记录按实际条数计。

## 跨会话持久化

存储键 `chinaSchoolMeetV1`（已选集合点、已登记集合点及经纬度、到校记录、lastError）。

## 权限

GEOLOCATION（登记集合点与测位置）。语音播报与头部手势不需要清单权限，相机不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（登记/方角案内/测位置/我到了等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（首页进方角案内，案内页测位置） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7002` 定位失败
- `E7003` 定位权限未给

## 判定说明

与多地 meet 系列机制相同（GPS 返程集合）、场景不同（小学放学校门口），6 个集合点为校门口专属地点名，与其他集合点台无同名。

## 诚实边界

- 距离为含误差的概算，按 10 米取整；校门口 GPS 弱时如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。
- 光束是方位示意，不是地图；真实路线仍沿校门口通道走。
- 预览宿主无 GPS：登记与测位置如实失败报 E7002；已登记与已测状态在预览中不可达，不硬造。预览里从案内页记的到校记录显示为通用名「集合点」，真机上记的是已登记集合点的名字。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选点 → 方角案内 → 测位置（预览无 GPS，如实失败）→ 记录：

![preview-china-school-meet-index.png](../../screenshots/china-school-meet/preview-china-school-meet-index.png)
![preview-china-school-meet-guide.png](../../screenshots/china-school-meet/preview-china-school-meet-guide.png)
![preview-china-school-meet-guide-s2.png](../../screenshots/china-school-meet/preview-china-school-meet-guide-s2.png)
![preview-china-school-meet-record-s2.png](../../screenshots/china-school-meet/preview-china-school-meet-record-s2.png)

## 提审资料

### Feature Description

中国小学放学时年长家长与孩子走散后的集合助手：站在集合点用 GPS 登记，六处校门口集合点（东门集合柱、西门长椅、南门传达室旁、北门花坛边、操场入口集合牌、幼儿园门口长椅）画成伸缩门栅栏后的校内小景，滑动移焦点、点按或点头确认。走散后测位置，光束按八方位画在眼前并语音播报距离，到校跨会话记录。没登记不指引，测不到 GPS 给裸错误码，绝不编造位置。

### Opening Message

走散了别慌。先登记集合点，再看方位光束与距离走回去，到了就记一笔。

### Preview Media

[preview-china-school-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-school-meet/preview-china-school-meet-video.mp4)
![preview-china-school-meet-index.png](../../screenshots/china-school-meet/preview-china-school-meet-index.png)
![preview-china-school-meet-guide.png](../../screenshots/china-school-meet/preview-china-school-meet-guide.png)
![preview-china-school-meet-record-s2.png](../../screenshots/china-school-meet/preview-china-school-meet-record-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版校门口界面（三页 canvas：伸缩门小景选点、方位光束案内、书包列记录）；机制绘制图 proposal-china-school-meet-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处校门口集合点、GPS 登记、八方位加距离指引、到校记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
