# 熊猫基地拍照核对

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-panda-photo
```

**AIX 直链下载**（最新 v1.1.0）：[china-panda-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-panda-photo.aix)

![机制绘制图：竹林竖列成林，六处馆区是六丛竹，十二个拍照点是竹节上的光点，核对一处一只熊猫从竹间探头，选中馆区的熊猫更大更亮](../../screenshots/china-panda-photo/proposal-china-panda-photo-drawn.png)

> *竹节亮一处，熊猫探一次头。* DI83 · 中国在地 × 指向性（视线拍照核对）× 注意力。v1.1.0 界面画成熊猫基地的竹林本身：六处馆区是六丛竹，十二个拍照点是竹节上的光点，核对一处、光点亮起、一只熊猫从竹间探头；拍照页当前熊猫抱着竹笋放大居中、被相机取景框框住，右侧竹丛列着十二个点；记录页竹林按已核对进度点亮、走完一次多一只探头的熊猫。

## 为什么做它 — 双手拿着导览册的时候

在成都大熊猫繁育研究基地参观，手里通常已经有导览册、相机或孩子的手。六处馆区、十二个拍照点，走到哪、漏了哪，靠记忆和翻册子对勾，漏掉一处往往是出了园才发现。

这个智能体把核对搬到视线里：看向馆区、点头拍照，十二个点逐个打勾，差一处不算走完。没拍照不能确认完成，未打勾的拍照点只提醒、不写记录——走完的判定不掺水。

## 为什么是眼镜 — 与手机、手表、耳机的区别

- **手机**：拍照核对要在每个点掏出来、解锁、打开清单再对勾，双手拿导览册时根本腾不出手。
- **手表**：能打勾，却拍不了照，核对的证据还得回到手机。
- **耳机**：能念「还差两处」，但念不出你正看着的是哪一处。
- **眼镜**：相机就在视线轴上，看向馆区、点头即拍照，竹节光点与探头的熊猫画在眼前。拍照是走完放行的必经步，这一步只有第一视角的设备能免手持完成。

这也是本件的指向性哲学：**核对不是勾的清单，是亮起的竹节。** 独占性同样直白：没拍照就不放行，预览无相机时拍照如实失败，绝不伪造成成功。

## 功能

成都大熊猫繁育研究基地参观者双手拿导览册，看向馆区、点头触发拍照核对 12 个拍照点，差一处不算走完。选馆区、拍照、逐点打勾、确认走完，四步闭环可全程反复用；头部左右转切换馆区。

## 场景

成都大熊猫繁育研究基地参观者双手拿导览册，看向馆区、点头触发拍照核对 12 个拍照点。

## 方向构成

中国在地 × 指向性（视线拍照核对）× 注意力。指向性承载第一视角拍照与头部转向切换馆区；注意力承载十二个拍照点逐个核对、不漏一处。

## 眼镜独占能力

解放双手的第一视角即时捕获：双手拿导览册时无法掏手机，看向馆区、点头即拍照，拍照是走完放行的必经步。接线：app.json 声明 CAMERA，pages/photo 页 photoTap 调用 getUserMedia＋ImageCapture.takePhoto（mode: 'wide'），Blob 转 data URL 用 arrayBuffer＋分块 btoa；头部朝向用 AbsoluteOrientationSensor 读 yaw，左右转过阈值切换馆区。相机接口缺失报 E8004，拍照失败报 E2001，编码失败报 E2013，传感器不可用报 E7001。换成手机 App 同样流程要一只手加一次低头，独占性在姿态不在算法。

## 页面

三页全 canvas 绘制（480×352，单色绿色阶），每页构图互异，没有选择框与条目行：

| 页面 | 画面 |
|---|---|
| pages/index | 竹林六丛：六处馆区是六丛竹，十二个拍照点是竹节光点，已核对的馆区有熊猫探头，选中馆区的熊猫放大亮起 |
| pages/photo | 当前熊猫抱竹笋放大居中、相机取景框框住（拍过照框变亮并标字节数），右侧竹丛列十二个点、已核对处熊猫探头、当前点带圈 |
| pages/record | 竹林按已核对竹节点亮，走完一次多一只探头的熊猫并标馆区名 |

## 内容集

馆区 6 处×拍照点 12 个：太阳产房（产房外活动场／产房内参观窗）、月亮产房（产房外活动场／产房内参观窗）、大熊猫1号别墅（别墅外竹林／别墅内活动场）、大熊猫2号别墅（别墅外竹林／别墅内活动场）、熊猫幼儿园（幼儿园外草坪／幼儿园内活动室）、成年大熊猫别墅（别墅外活动场／别墅内参观窗）。

## 跨会话持久化

存储键 `chinaPandaPhotoV1`（已选馆区、已打勾拍照点、拍照时间与字节数、走完记录、lastError）。照片本身只在会话内保留，不持久化。

## 权限

CAMERA（拍照核对）。定位与媒体权限不用；语音播报不需要清单权限。

## 手势映射

| 手势（镜腿触控板） | 按键事件 | 本台角色 |
|---|---|---|
| 单指点按 | Enter | 执行当前焦点标签（打开拍照/拍照/打勾/确认走完等） |
| 上滑/下滑 | ArrowUp / ArrowDown | 在绘制标签间移焦点，滑动永不执行 |
| 点头 | onHeadGesture('nod') | 主确认（选馆区页打开拍照，拍照页拍照） |
| 双击 | Backspace | 返回上一页 |
| 转头 | AbsoluteOrientationSensor yaw | 拍照页左右转切换馆区 |

标签画在 canvas 上、不是按钮：模拟器滑动只移焦点不触发，长按松开不二次执行，执行只认点按与点头。

## 错误码

失败时眼镜上只显示裸码，最新错误写入存储的 `lastError`（裸码、本台 slug、版本、原文）。本台可显示：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败
- `E8004` 相机接口缺失
- `E2001` 拍照失败
- `E2013` 照片编码失败

## 判定说明

拍照核对机制与同系列 photo 台共用（先拍照、逐点打勾、全勾才记走完），地点与内容集为熊猫基地独有：6 处馆区、12 个拍照点无逐字重复，按多地 photo 共存先例建。

## 诚实边界

- 照片只作本人核对，不识别他人正脸，不声称自动识别景点。
- 没拍照不能确认走完，未打勾的拍照点只提醒，不写记录。
- 预览无相机时拍照如实失败报 E8004，绝不伪造成成功；已拍照状态在预览中不可达，不硬造。真机验证待完成。
- 照片本身只在会话内保留，跨会话只存拍照时间与字节数。

## 预览截图

v1.1.0 本地预览渲染（480×352 眼镜画布，2 倍输出 960×704），脚本走完选馆区 → 拍照页 → 打勾 → 记录：

![preview-china-panda-photo-index.png](../../screenshots/china-panda-photo/preview-china-panda-photo-index.png)
![preview-china-panda-photo-photo.png](../../screenshots/china-panda-photo/preview-china-panda-photo-photo.png)
![preview-china-panda-photo-photo-s2.png](../../screenshots/china-panda-photo/preview-china-panda-photo-photo-s2.png)
![preview-china-panda-photo-record.png](../../screenshots/china-panda-photo/preview-china-panda-photo-record.png)

## 提审资料

### Feature Description

成都大熊猫繁育研究基地参观者双手拿导览册，看向馆区、点头拍照核对十二个拍照点。六处馆区画成竹林六丛，十二个拍照点是竹节光点，核对一处一只熊猫探头；滑动移焦点、点按或点头确认，转头切换馆区。没拍照不能确认走完，差一处不算走完，走完记录跨会话保存。预览无相机时拍照如实失败给裸错误码，绝不伪造成成功。

### Opening Message

熊猫基地拍照核对已备好！看向馆区点头拍照，十二个竹节点全亮才算走完。

### Preview Media

[preview-china-panda-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-panda-photo/preview-china-panda-photo-video.mp4)
![preview-china-panda-photo-index.png](../../screenshots/china-panda-photo/preview-china-panda-photo-index.png)
![preview-china-panda-photo-photo.png](../../screenshots/china-panda-photo/preview-china-panda-photo-photo.png)
![preview-china-panda-photo-photo-s2.png](../../screenshots/china-panda-photo/preview-china-panda-photo-photo-s2.png)

### Change Log

#### Build 1.1.0

- Features added: 绘制版竹林界面（三页 canvas：竹丛选馆区、取景框熊猫拍照核对、竹林点亮记录）；机制绘制图 proposal-china-panda-photo-drawn.png；15 秒预览视频重录；keyup 配对账本，模拟器滑动只移焦点、长按不二次执行
- Improvements: 每页 def 带 navigationBarTitleText（aix check 干净）；绘制原语收进 lib.js；标签画在 canvas 上取代按钮；README 按解说叙事重做
- Fixes: 无（机制、内容集、API 接线、存储键、错误码、权限与 v1.0.0 一致）

#### Build 1.0.0

- Features added: 首版；六处馆区、十二个拍照点、点头拍照、逐点打勾、走完记录跨会话保存

## 设备测试信息

| 字段 | 值 |
|---|---|
| Studio 名称 | 待填 |
| Version / Build | 1.1.0 |
| App Category | 待填 |
| Intent Description | 待填 |
| Agent ID | 待填 |
| 状态 | 未真机验证 |
