# 华山集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-huashan-meet
```

**AIX 直链下载**（最新 v1.1.0）：[china-huashan-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-huashan-meet.aix)

![机制绘制图：长空栈道横贯崖壁剖面，六处集合点是栈道木板段，铁链垂在木板上方，光束沿铁链指向选中的百尺峡段](../../screenshots/china-huashan-meet/proposal-plank-chain.png)

> *栈道就是界面，光沿铁链走。* DI116 · 中国在地 × 指向性 GPS × 路缘坡。v1.1.0 界面画成华山长空栈道本身：六处集合点是横贯崖壁的六段木板，铁链在木板上方垂成弧线，选中的一段亮起、光束沿铁链指过去；指引页测到位置后光束按真实八方位射出；记录页每回到达在铁链上多系一个结。

## 为什么做它 — 走散发生在双手扶栏的时候

在华山走散，从来不是站在平地上、空着手的时候。是在千尺幢的石阶上双手扶着铁链，在长空栈道上贴着崖壁挪步，在北峰的人流里被挤散——那一刻掏手机、解锁、眯着眼看地图图钉，要的正是你没有的那只手和那份注意力。

这个智能体把顺序倒过来。集合点不是走散之后在地图上找的，是出发前站在那里用 GPS 登记的。之后无论被挤到哪一段栈道，一次测位置就给出八方位（北/东北/东/东南/南/西南/西/西北）与距离，语音播报，光束沿铁链方向画在眼前。双手继续扶栏。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：地图再准也要一只手、一次解锁、一次低头，在栈道上这三样都危险。
- **手表**：抬腕能看距离，却指不了方向，小箭头还要另一只手操作。
- **耳机**：能念「东北方向约 120 米」，但念出来的方位没有参照系，东北还得你自己找。
- **眼镜**：显示就在视线轴上，方位光束画在你正看着的方向上，登记与测位置靠镜腿滑动、点按或点头。方向信息出现在方向本身所在的地方——这正是这台机器的全部论点。

这也是本件的指向性哲学：**方向不是读的数据，是看的光束。** 独占性同样直白：没登记就没有光束；测不到 GPS 就给裸错误码，绝不编一个位置安慰人。

## 功能

华山游客双手扶栏走散后，凭 GPS 八方位与距离回到登记的集合点并记录到达。选点、登记、测位置、记到达，四步闭环可全天反复用。

## 场景

华山登山游客双手扶栏、不用掏手机，凭方位距离走回集合点。

## 方向构成

中国在地 × 指向性 GPS × 路缘坡（登山游客返程集合）。指向性承载 GPS 八方位＋距离指引；路缘坡承载双手扶栏时无手机可用的返程场景。

## 眼镜独占能力

GPS 方位锚定：登记集合点时存下此刻 GPS 位置，测位置时换算八方位与 haversine 距离（10 米取整），光束按方位画在视线里。接线：app.json 声明 GEOLOCATION，guide 页调用 navigator.geolocation.getCurrentPosition（存在性守卫），_calc 做八方位换算；拒绝报 E7003，其他定位失败报 E7002；未登记或定位不可用时不编造位置。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 崖壁剖面与长空栈道：六处集合点是木板段，铁链垂弧，选中段亮起、光束沿铁链指向它 |
| pages/guide | 同一面崖壁；未登记时只有木板段，测位置后光束按真实八方位射出并标方位与米数 |
| pages/record | 栈道与铁链，每回到达在链上多系一个结 |

## 内容集

集合点 6 处，均为真实华山地点：玉泉院、华山门、千尺幢、百尺峡、北峰、东峰。与 china-mountain-meet（黄山：迎客松、光明顶、天都峰、莲花峰、西海大峡谷、玉屏楼）0 重叠；与其他中国集合点无同名集合点。

## 跨会话持久化

存储键 `chinaHuashanMeetV1`（已选集合点、已登记集合点、到达记录、lastError）。

## 权限

GEOLOCATION（登记集合点与测位置）。语音播报不需要清单权限，相机不用。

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
- `E7002` 定位失败
- `E7003` 定位权限未给

## 判定说明

与 china-mountain-meet 机制相同（GPS 返程集合）、地点不同（华山 vs 黄山），6 个集合点无逐字重复，按多地 meet 共存先例建。

## 诚实边界

- 距离为估算值，按 10 米取整；屋内或 GPS 弱区如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。
- 光束是方位示意（集合点画在光束末端），不是地图；真实路线仍沿步道走。
- 预览宿主无 GPS：登记如实失败报 E7002（见 guide-error 截图）；已登记与已测状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选点 → 指引 → 登记（预览无 GPS，如实失败）→ 记录：

![preview-china-huashan-meet-index.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-index.png)
![preview-china-huashan-meet-index-s2.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-index-s2.png)
![preview-china-huashan-meet-guide.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-guide.png)
![preview-china-huashan-meet-guide-error.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-guide-error.png)
![preview-china-huashan-meet-record.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-record.png)

## 提审资料

### Feature Description

华山游客双手扶栏走散后凭 GPS 八方位与距离回到登记的集合点。六处真实集合点（玉泉院、华山门、千尺幢、百尺峡、北峰、东峰）画成长空栈道的六段木板，铁链垂在上方，滑动移焦点、点按或点头确认。站在集合点登记，走散后测位置，光束按方位画在眼前并语音播报距离，到达跨会话记录。没登记不指引，测不到 GPS 给裸错误码，绝不编造位置。

### Opening Message

华山集合点已备好！选一处集合点站在那里登记，走散了凭方位光束与距离走回去。

### Preview Media

[preview-china-huashan-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-huashan-meet/preview-china-huashan-meet-video.mp4)
![preview-china-huashan-meet-index.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-index.png)
![preview-china-huashan-meet-guide.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-guide.png)
![preview-china-huashan-meet-record.png](../../screenshots/china-huashan-meet/preview-china-huashan-meet-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版长空栈道界面（三页 canvas：木板段选点、方位光束指引、铁链结记录）；机制绘制图 proposal-plank-chain.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处华山集合点、GPS 登记、八方位加距离指引、到达记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
