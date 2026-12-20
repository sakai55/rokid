# 故宫拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-forbidden-city-photo
```

**AIX 直链下载**（最新 v1.1.0）：[china-forbidden-city-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-forbidden-city-photo.aix)

![机制绘制图：故宫中轴线俯视平面，六座殿宇沿轴排开，每座屋脊两端各一盏脊兽光点，已核对的亮起](../../screenshots/china-forbidden-city-photo/proposal-axis-beasts.png)

> *中轴线就是清单，脊兽就是勾。* DI113 · 中国在地 × 指向性 × 注意力。v1.1.0 界面画成故宫中轴线俯视平面：六处展厅是轴上六座殿宇的屋顶平面，每座屋脊两端各站一只脊兽光点——十二个拍照点，核对一处亮一脊，十二脊全亮才算走完。

## 为什么做它 — 差一处，等于没走完

故宫的参观路线沿中轴线一座殿一座殿往北走。午门、太和殿、中和殿、保和殿、乾清宫、御花园，每座殿都有值得拍的细节：丹陛石雕、正大光明匾、堆秀山。双手拿着导览册和水，走到御花园才发现漏了中和殿的匾——回头逆着人流走回去，或者带着遗憾出神武门。

这个智能体把核对挂在视线上。看向展厅、点头拍照，逐个打勾十二个拍照点。进度不用数：俯视平面上亮起的脊兽有几只，就核对了几处。没拍照不能确认走完，差一处不放行。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：拍照核对要在导览册和手机之间换手，每座殿前低头勾清单，眼睛离开建筑本身。
- **手表**：能显示进度数字，却拍不了照，也画不下中轴线全貌。
- **耳机**：能念还差哪几处，但念完就忘，十二处听成一团。
- **眼镜**：第一视角点头即拍，双手不离导览册；中轴线平面就在眼前，亮起的脊兽与脚下走到的殿一一对应。指向性在这里是站位本身：你站在轴上哪一段，平面上哪座殿就亮着。

## 功能

故宫参观者双手拿导览册，看向展厅点头拍照，逐个核对 12 个拍照点，十二脊全亮且已拍照才记走完。

## 场景

故宫中轴线参观，双手拿导览册不用掏手机，拍照核对不漏一处。

## 方向构成

中国在地 × 指向性（视线拍照核对）× 注意力。指向性承载第一视角点头拍照；注意力承载十二处逐个核对、差一处不放行。

## 眼镜独占能力

解放双手的第一视角即时捕获：双手拿导览册，看向展厅、点头触发拍照，拍照是走完放行的必经步。接线：app.json 声明 CAMERA，photo 页 photoTap（getUserMedia 加 ImageCapture.takePhoto），Blob 转 data URL 用 arrayBuffer 加分块 btoa；没拍照不能确认走完。换成手机 App 拍照核对要换手低头，独占性在第一视角与双手不离册。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 中轴线俯视平面：六座殿宇屋顶沿轴排开，选中殿亮起，已核对的脊兽发光 |
| pages/photo | 同一平面放大屋脊，当前拍照点的脊兽套圈，快门盘标已拍/未拍 |
| pages/record | 中轴线平面与亮起的脊兽，走完次数记在轴旁 |

## 内容集

展厅 6 处乘拍照点 12 个：午门（午门城楼/雁翅楼）、太和殿（金銮宝座/丹陛石雕）、中和殿（允执厥中匾/中和殿宝座）、保和殿（保和殿宝座/保和殿丹陛）、乾清宫（正大光明匾/乾清宫宝座）、御花园（千秋亭/堆秀山）。

## 跨会话持久化

存储键 `chinaForbiddenCityPhotoV1`（已选展厅、已打勾拍照点、拍照时间与字节数、走完记录、lastError）。照片本身只在会话内保留，不持久化。

## 权限

CAMERA（拍照核对用）。定位与媒体权限不用，语音播报不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开拍照/拍照/打勾/确认走完等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（拍照页触发拍照） |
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
- `E2013` 照片编码失败（arrayBuffer/分块 btoa 转码抛错）

## 诚实边界

- 照片只作本人核对，不识别他人正脸，不声称自动识别景点。
- 没拍照不能确认走完，未打勾的拍照点只提醒，不写记录。
- 预览无相机时拍照如实失败，绝不伪造成成功；预览无传感器时如实报 E7001。
- 脊兽光点是核对进度的画法，不声称与真实脊兽数量对应。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选殿 → 拍照页 → 打勾一处 → 记录：

![preview-china-forbidden-city-photo-index.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-index.png)
![preview-china-forbidden-city-photo-index-s2.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-index-s2.png)
![preview-china-forbidden-city-photo-photo.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-photo.png)
![preview-china-forbidden-city-photo-photo-s2.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-photo-s2.png)
![preview-china-forbidden-city-photo-record.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-record.png)

## 提审资料

### Feature Description

故宫参观者双手拿导览册，沿中轴线看向展厅点头拍照，逐个核对 12 个拍照点。中轴线俯视平面上六座殿宇沿轴排开，每座屋脊两端各一盏脊兽光点，核对一处亮一脊，进度一眼看完。滑动移焦点，点按或点头确认；没拍照不能确认走完，十二脊全亮才记一次，记录跨会话保存。照片只作本人核对，不识别他人正脸。

### Opening Message

导览册拿好，看向展厅、点头拍照，十二脊全亮才算走完故宫中轴线。

### Preview Media

[preview-china-forbidden-city-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-video.mp4)
![preview-china-forbidden-city-photo-index.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-index.png)
![preview-china-forbidden-city-photo-photo.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-photo.png)
![preview-china-forbidden-city-photo-record.png](../../screenshots/china-forbidden-city-photo/preview-china-forbidden-city-photo-record.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版中轴线平面界面（三页 canvas：殿宇屋顶选殿、脊兽光点核对、轴旁记录）；机制绘制图 proposal-axis-beasts.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处展厅十二个拍照点、点头拍照、逐个打勾、走完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
