# 兵马俑拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-terracotta-photo
```

**AIX 直链下载**（最新 v1.1.0）：[china-terracotta-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-terracotta-photo.aix)

![机制绘制图：兵马俑坑俯视坑道，六处展厅是六列纵向坑道，十二个拍照点是坑道里站着的陶俑，核对过的一俑亮起](../../screenshots/china-terracotta-photo/proposal-china-terracotta-photo-drawn.png)

> *坑道就是界面，核对一处，一俑亮起。* DI110 · 中国在地 × 指向性（视线拍照核对）× 注意力。v1.1.0 界面画成兵马俑坑的俯视坑道本身：六处展厅是六列纵向坑道，夯土纵墙与横隔梁围着坑道，十二个拍照点是坑道里站着的十二尊陶俑剪影，俑位光点悬在发髻上方，核对过的一处光点点亮、陶俑整尊亮起；拍照页当前一俑放大居中站在自己的坑道里、取景框罩着它，已核对的俑列在两侧坑道中；记录页看整座坑道点亮了几分之几。

## 为什么做它 — 双手拿着导览册的时候

参观兵马俑，手里通常已经有东西了：导览册、讲解器、孩子的书包带。六处展厅、十二个拍照点，走到哪一处、还差哪一处，掏手机打开清单核对，要的正是你没有的那只手，还要把视线从俑坑里拔出来低头看屏幕。

这个智能体把核对搬到视线里。看向展厅、点头拍照，拍完逐个打勾，眼前的坑道图里对应的那尊陶俑随之亮起。十二处全亮、且拍过照，才算走完并记一条记录；差一处，坑道里就有一尊俑还暗着，不用记、不用数，抬眼就知道漏了哪。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：拍照核对它都能做，但要一只手、一次解锁、一次低头，导览册就得先找地方放。
- **手表**：能打勾，却拍不了第一视角的照片，核对的证据不在它手里。
- **耳机**：能念「还差三处」，但念出来的进度没有形状，哪一尊俑还暗着说不清。
- **眼镜**：相机就在视线轴上，看向哪里拍哪里；坑道图画在眼前，进度是亮起来的俑；点头拍照、转头切展厅，双手继续拿导览册。

这也是本件的指向性哲学：**核对不是勾掉的条目，是点亮的俑。** 独占性同样直白：拍照是走完放行的必经步，没拍照不能确认完成；照片只作本人核对，不识别他人正脸，也不声称自动识别景点。

## 功能

兵马俑参观者双手拿导览册，看向展厅、点头触发拍照核对 12 个拍照点，差一处不算走完。选展厅、拍照、逐个打勾、确认走完，四步闭环，记录跨会话保存。

## 场景

兵马俑参观者双手拿导览册，看向展厅、点头触发拍照核对 12 个拍照点。

## 方向构成

中国在地 × 指向性（视线拍照核对）× 注意力。指向性承载看向展厅、点头拍照与转头切换展厅；注意力承载十二处逐个核对、差一处不放行的完整性。

## 眼镜独占能力

解放双手的第一视角即时捕获：双手拿导览册，看向展厅、点头触发拍照，拍照是走完放行的必经步。接线：app.json 声明 CAMERA，photo 页 photoTap（getUserMedia＋ImageCapture.takePhoto，mode 为 wide），Blob 转 data URL 用 arrayBuffer＋分块 btoa，FileReader＝0；头部朝向传感器（AbsoluteOrientationSensor）读 yaw，转头越过阈值切换展厅，点头（onHeadGesture nod）在拍照页等同拍照。没拍照不能确认走完，12 处未全打勾也不能确认，两种情况都如实提示缺什么。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 俯视坑道全图：六处展厅是六列纵向坑道，选中一列纵墙亮起、光束沿坑道落下，十二尊陶俑站在坑道里，已核对的亮着 |
| pages/photo | 当前一俑放大居中站在自己的坑道里，取景框罩着它（拍过照取景框亮起），其余五处展厅的坑道列在两侧，已核对的俑亮着，当前处在侧坑道里带取景角标 |
| pages/record | 同一座坑道全图，顶部进度光带随点亮数推进，十二处全亮时整坑通明，下方记走完次数与最近一次 |

## 内容集

展厅 6 处×拍照点 12 个：一号坑（俑坑全景／将军俑）、二号坑（曲尺形坑／骑兵俑）、三号坑（指挥部／军幕）、铜车马展厅（一号铜车马／二号铜车马）、文物陈列厅（彩绘陶俑／青铜兵器）、百戏俑坑（百戏俑／青铜鼎）。

## 跨会话持久化

存储键 `chinaTerracottaPhotoV1`（已选展厅、已打勾拍照点、拍照时间与字节数、走完记录、lastError）。照片本身只在会话内保留，不持久化。

## 权限

声明 CAMERA（拍照核对用）。定位与媒体权限不用。语音播报不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开拍照/下一个/拍照/打勾/确认走完等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选厅页打开拍照，拍照页拍照） |
| 转头 | AbsoluteOrientationSensor yaw | 拍照页切换展厅 |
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

判定只认两件事：拍过照，且 12 处全部打勾。没拍照点确认走完，只提醒先拍照；有未打勾处点确认，只报还差几处；两种情况都不写记录。打勾是本人核对的声明，拍照是放行的必经步，本台不声称自动识别拍到的是哪一处。

## 诚实边界

- 照片只作本人核对，不识别他人正脸，不声称自动识别景点。
- 没拍照不能确认走完，未打勾的拍照点只提醒，不写记录。
- 预览无相机时拍照如实失败（E8004），绝不伪造成成功；已拍照状态在预览中不可达，不硬造。
- 转头切展厅依赖头部朝向传感器，预览中可能不可用，真机验证待完成。
- 坑道图是核对进度的示意，不是展厅平面图；六列坑道对应六处展厅的核对顺序，不对应真实方位。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选厅 → 拍照页 → 记录；预览无相机，拍照如实失败：

![preview-china-terracotta-photo-index.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-index.png)
![preview-china-terracotta-photo-photo.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-photo.png)
![preview-china-terracotta-photo-photo-s2.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-photo-s2.png)
![preview-china-terracotta-photo-record.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-record.png)

## 提审资料

### Feature Description

兵马俑参观者双手拿导览册，看向展厅、点头拍照核对 12 个拍照点。六处展厅（一号坑、二号坑、三号坑、铜车马展厅、文物陈列厅、百戏俑坑）画成俯视坑道，十二个拍照点是坑道里的陶俑，核对一处一俑亮起。滑动移焦点、点按或点头确认，转头切换展厅。没拍照不能确认走完，差一处不算走完，走完记录跨会话保存。照片只作本人核对，不识别他人正脸。

### Opening Message

导览册拿好，看向展厅、点头拍照，12 处拍完才算走完。

### Preview Media

[preview-china-terracotta-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-terracotta-photo/preview-china-terracotta-photo-video.mp4)
![preview-china-terracotta-photo-index.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-index.png)
![preview-china-terracotta-photo-photo.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-photo.png)
![preview-china-terracotta-photo-photo-s2.png](../../screenshots/china-terracotta-photo/preview-china-terracotta-photo-photo-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版俯视坑道界面（三页 canvas：坑道选厅、当前俑放大拍照核对、坑道点亮进度记录）；机制绘制图 proposal-china-terracotta-photo-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处展厅、十二个拍照点、点头拍照、逐个打勾、走完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
