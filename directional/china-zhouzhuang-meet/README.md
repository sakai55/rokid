# 周庄集合点

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-zhouzhuang-meet
```

AIX 直链下载（v1.1.0）：[china-zhouzhuang-meet.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-zhouzhuang-meet.aix)

![绘制图](../../screenshots/china-zhouzhuang-meet/proposal-china-zhouzhuang-meet-drawn.png)

周庄井字水巷俯瞰：两纵两横河道把白墙黑瓦切成街坊，富安桥与贞丰桥双桥跨河，沈厅走马楼、张厅、全福寺塔与迷楼沿岸而立，乌篷船泊在中河；六处集合点小景，光束指向选中处。DI103，v1.1.0 反俗套重构：界面自己绘制，不要选择框与条目行；机制、内容集、存储键与错误码与 v1.0.0 一致。

## 为什么做它

周庄古镇年长游客与家人走散，双手扶栏不用掏手机，凭 GPS 八方位与距离走回登记的集合点确认到齐。把这个场景的全部步骤收进眼前一幅画里：不用低头翻列表，抬头就能选、能确认、能留下记录。

## 为什么是眼镜

手机要掏出来低头看，手表屏幕太小装不下整幅水巷，耳机只能听不能看方位与进度；眼镜把水巷画在视线正前方，双手全程空着扶栏。

## 功能

富安桥、沈厅、张厅、全福寺、贞丰桥、迷楼六处集合点：选一处登记此刻位置，之后随时测位置得八方位与距离（10 米取整估算），回到集合点记一笔到达记录。

## 场景

古镇里与家人走散、或约定集合时先在集合点登记，逛散了抬头看方位距离走回去。

## 方向构成

眼前指引用相对方位（八方位 cardinal + 距离），锚定地点的集合任务用 GPS 位置登记；光束从画面下方的人形指向选中集合点。

## 眼镜独占能力

第一视角解放双手：滑动只移焦点、单击或点头才执行；GEOLOCATION 定位接线见下，失败一律报裸码不静默，未登记或定位不可用时不编造位置。

## 页面

| page | scene |
|---|---|
| guide | 选中集合点大景 + 方位距离 |
| index | 井字水巷俯瞰，六处集合点小景 |
| record | 六处小景点亮已到达数 |

## 内容集

富安桥、沈厅、张厅、全福寺、贞丰桥、迷楼

## 跨会话持久化

`chinaZhouzhuangMeetV1`（已选集合点、已登记集合点、到达记录、lastError）

## 权限

GEOLOCATION

## 手势映射

| gesture | action |
|---|---|
| 滑动 | 移动焦点（只移焦点，不执行） |
| 单击 | 执行当前焦点 |
| 双击 | 返回上一层（只退一层） |
| 点头 | 主确认 |

## 错误码

E3005、E5001、E5002、E7002、E7003、E8001

## 判定说明

判定只认本机记录与定位读数，不编造位置、时间或结果；距离为估算值按 10 米取整，屋内或 GPS 弱区如实显示测不到。

## 诚实边界

预览截图为模拟器画面；定位、朝向传感器与真机手势未经真机验证。单色绿显示，绘制按 480×352 设计。

## 预览截图

![preview-china-zhouzhuang-meet-guide.png](../../screenshots/china-zhouzhuang-meet/preview-china-zhouzhuang-meet-guide.png)
![preview-china-zhouzhuang-meet-index.png](../../screenshots/china-zhouzhuang-meet/preview-china-zhouzhuang-meet-index.png)
![preview-china-zhouzhuang-meet-record.png](../../screenshots/china-zhouzhuang-meet/preview-china-zhouzhuang-meet-record.png)

## 提审资料

Feature Description: 周庄古镇集合点：六处地标选一处登记位置，走散后凭八方位与距离走回，井字水巷俯瞰图画在眼前，双手不用掏手机，到达自动记一笔。

Opening Message: 周庄集合点 — 先登记，再凭方位距离走回来。

Preview Media: [preview-china-zhouzhuang-meet-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-zhouzhuang-meet/preview-china-zhouzhuang-meet-video.mp4)

Change Log:
- Build 1.1.0: drawn interface (anti-cliche refactor), keyup ledger with GlobalHook ignored, proposal README. Mechanism, content, storage key and error codes unchanged.
- Build 1.0.0: first release.

## 设备测试信息

| item | value |
|---|---|
| Studio name | 周庄集合点 |
| 版本 | 1.1.0 |
| App Category | 待填 |
| Agent ID | DI103 |
| 状态 | 未真机验证 |
