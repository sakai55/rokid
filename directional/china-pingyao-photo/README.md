# 平遥拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-pingyao-photo
```

**AIX 直链下载**（最新 v1.1.0）：[china-pingyao-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-pingyao-photo.aix)

![机制绘制图：平遥城墙俯视，矩形城墙与四角角楼框住古城，十二处拍照点是城门、票号、县衙屋顶上的光点，核对一处亮一处](../../screenshots/china-pingyao-photo/proposal-china-pingyao-photo-drawn.png)

> *城墙就是界面，核对一处亮一处。* DI98 · 中国在地 × 指向性（视线拍照核对）× 注意力。v1.1.0 界面画成平遥古城俯视图本身：矩形城墙、四角角楼、南门瓮城与北门箭楼框住全城，十二处拍照点是城门与票号、县衙、城隍庙、明清街屋顶上的光点，打勾一处亮一处；拍照页把当前景点放大进取景框，两处拍照点是檐下灯笼；记录页看城墙光点的完成度。

## 为什么做它 — 差一处，不算走完

平遥古城值得慢慢走：城墙、票号、县衙、城隍庙、明清街，一处挨着一处。问题是走着走着就记不清哪几处真正停下来看过、拍过——导览册在手里，手机在口袋里，每核对一次就要腾一只手、掏一次手机、翻一次清单。

这个智能体把核对搬到视线里。双手继续拿导览册，看向景点、点头拍照，十二处逐个打勾，差一处不算走完；没拍照不能确认完成。城墙俯视图上哪几处已经亮起，一眼就知道还差哪里。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：拍照核对在手机上是打开相机、拍、切回清单、勾一格——四步都要手和低头。
- **手表**：没有第一视角相机，拍不了眼前这处景点，清单也缩成小字。
- **耳机**：能念地名，念不出「这处拍过了没有」，更替不了拍照本身。
- **眼镜**：相机就在视线轴上，看向哪里拍哪里；点头触发，取景框画在眼前，城墙光点随打勾逐个亮起。拍照是走完放行的必经步，这一步只有眼镜能免手完成。

独占性同样直白：不声称自动识别景点，照片只作本人核对；预览无相机时拍照如实失败，绝不伪造成成功。

## 功能

平遥古城参观者双手拿导览册，看向景点、点头触发拍照核对 12 个拍照点，差一处不算走完。选景点、拍照、逐个打勾、确认走完，四步闭环可反复用。

## 场景

平遥古城参观者双手拿导览册，看向景点、点头触发拍照核对 12 个拍照点。

## 方向构成

中国在地 × 指向性（视线拍照核对）× 注意力。指向性承载看向景点、转头换景点与点头拍照；注意力承载十二处逐个核对、差一处不放行的完成判定。

## 眼镜独占能力

解放双手的第一视角即时捕获：双手拿导览册，看向景点、点头触发拍照，拍照是走完放行的必经步。接线：app.json 声明 CAMERA，photo 页 photoTap（getUserMedia＋ImageCapture.takePhoto，存在性守卫），Blob 转 data URL 用 arrayBuffer＋分块 btoa，FileReader＝0；头部朝向传感器（AbsoluteOrientationSensor）转头换景点，传感器失败报 E7001；拍照接口缺失报 E8004，takePhoto 抛错报 E2001，编码失败报 E2013；没拍照不能确认走完。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 城墙俯视：矩形城墙与四角角楼，十二处光点分布在城门与各景点屋顶，打勾的亮起，选中景点光束相连 |
| pages/photo | 当前景点放大进取景框：重檐屋顶、匾额、檐下两盏灯笼是两处拍照点，右侧城墙光点进度与拍照状态 |
| pages/record | 同一面城墙，光点完成度与走完次数一并显示 |

## 内容集

景点 6 处×拍照点 12 个：古城墙（南门瓮城／北门箭楼）、日升昌票号（票号正厅／票号后院）、县衙（县衙大堂／县衙监狱）、城隍庙（城隍庙正殿／城隍庙戏台）、协同庆票号（协同庆正厅／协同庆账房）、明清街（明清街牌坊／明清街老铺）。

## 跨会话持久化

存储键 `chinaPingyaoPhotoV1`（已选景点、已打勾拍照点、拍照时间与字节数、走完记录、lastError）。照片本身只在会话内保留，不持久化。

## 权限

CAMERA（拍照核对）。语音播报不需要清单权限，定位与媒体权限不用。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开拍照/下一个/拍照/打勾/确认走完等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选景点页打开拍照，拍照页拍照） |
| 双击 | Backspace | 返回上一页 |

标签画在 canvas 上、不是按钮：模拟器滑动（只有 keyup）只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败
- `E8004` 拍照接口缺失（相机接口不存在）
- `E2001` 拍照失败（takePhoto 抛错）
- `E2013` 照片编码失败（arrayBuffer／分块 btoa 转码抛错）

## 判定说明

十二处拍照点均为平遥真实景点与其内部点位，与其他拍照核对台的地点与点位无逐字重复，按多地拍照核对共存先例建。

## 诚实边界

- 照片只作本人核对，不识别他人正脸，不声称自动识别景点。
- 没拍照不能确认走完，未打勾的拍照点只提醒，不写记录。
- 城墙俯视图是示意（光点位置为构图安排），不是测绘地图。
- 预览无相机时拍照如实失败（E8004 等裸码），绝不伪造成成功；已拍照状态在预览中不可达，不硬造。真机验证待完成。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704）：

![preview-china-pingyao-photo-index.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-index.png)
![preview-china-pingyao-photo-photo.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-photo.png)
![preview-china-pingyao-photo-photo-s2.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-photo-s2.png)
![preview-china-pingyao-photo-record.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-record.png)

## 提审资料

### Feature Description

平遥古城参观者双手拿导览册，看向景点、点头拍照核对十二处拍照点。古城墙、日升昌票号、县衙、城隍庙、协同庆票号、明清街画成城墙俯视图，十二处光点打勾一处亮一处，滑动移焦点、点按或点头确认。转头换景点，拍照页把当前景点放大进取景框；没拍照不能确认走完，差一处不算走完，走完记录跨会话保存。照片只作本人核对，不识别他人正脸；无相机时如实报裸错误码，绝不伪造成功。

### Opening Message

导览册拿好，看向景点、点头拍照，12 处拍完才算走完。

### Preview Media

[preview-china-pingyao-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-pingyao-photo/preview-china-pingyao-photo-video.mp4)
![preview-china-pingyao-photo-index.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-index.png)
![preview-china-pingyao-photo-photo.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-photo.png)
![preview-china-pingyao-photo-record.png](../../screenshots/china-pingyao-photo/preview-china-pingyao-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版城墙俯视界面（三页 canvas：城墙光点选景点、取景框拍照核对、光点完成度记录）；机制绘制图 proposal-china-pingyao-photo-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；6 处景点 12 个拍照点、点头拍照、逐个打勾、走完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
