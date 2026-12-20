# 云冈拍照核对 — 崖壁龛窟墙（Rokid 眼镜 AIUI Agent）

**Studio 导入地址**（复制到 Global AIUI Studio 的 Import Project 输入框）：

```
https://github.com/sakai55/rokid/tree/agent-china-yungang-photo
```

**AIX 直接下载**（最新版）：[china-yungang-photo.aix](https://raw.githubusercontent.com/sakai55/rokid/main/aix/china-yungang-photo.aix)

DI119。站在云冈崖壁前，人是渺小的：六处石窟一字排开，每一窟
都值得看，可导览册在手、相机在包里，走完一圈回头想——第 12 窟
的乐伎浮雕到底看没看？这个 Agent 把整面崖壁搬进眼镜：它是一面
龛窟墙，六座佛龛刻在岩层里，你的视线是一束光，照到哪一窟，
哪一窟就亮起来。走近一窟，取景框与龛口轮廓对齐，点头拍照；
核对一处拍照点，龛脚的小龛就亮一盏。十二盏全亮、且真的拍过照，
才算走完——差一龛，不算。

![崖壁机制图（策划案绘制图）：左为龛窟墙与视线光束，右为取景框对齐龛口的大龛](../../screenshots/china-yungang-photo/proposal-cliff-wall.png)

## 为什么做它 — 看向即取景，点头即拍照

石窟参观的遗憾从来不是「没去」，而是「去了却漏看」。手机能列
清单，却要你低头解锁、逐项勾选，眼睛离开崖壁的那几秒，正是
参观本身被打断的几秒。这个 Agent 把核对这件事绑回视线轴上：
看向哪一窟，界面就照亮哪一窟；拍照不用掏手机，点头就是快门；
进度不是一行行勾选框，而是崖壁上逐个亮起的龛——你走过的地方，
在墙上发光。

- **手机**：能拍照、能打勾，但每一次核对都要低头、解锁、找
  条目；它不知道你正看着哪一窟，取景与核对是两件分开的事。
- **手表**：能震动提醒「还差两处」，却拍不了照，也指不出
  差的是崖壁上的哪一龛。
- **耳机**：能播报窟名，但「看向」这个动作它测不到，点头
  快门更无从谈起。
- **眼镜**：相机就在视线轴上，头朝向就是取景方向，点头
  就是确认。看向、拍照、点亮是同一个动作的三段——这是只有
  戴在视线轴上的设备才做得到的排他性：换任何设备，闭环就断。

指向性哲学在这里很具体：方向不是东南西北，而是「我正看着
它」。界面因此不画地图、不列清单，只画你面前的那面墙。

## 界面（v1.1.0 崖壁龛窟墙）

三页全 canvas 绘制（480×352、单色绿、最亮 `#7dff9e`、禁白），
每页构成不同，文字只是图上的注记：

- **崖壁页（选窟）**：岩层肌理的崖壁立面上刻着六座佛龛
  （第 5／6／12／20／13 窟与云冈石窟博物馆），每龛龛脚有两座
  小龛对应它的两个拍照点，核对过的小龛亮灯。视线光束从画面
  下方的视点射向当前目标龛，目标龛描边加亮、龛顶放光；
  崖顶一排十二盏灯报总进度。
- **大龛页（拍照核对）**：一座大龛充满取景框，框角与龛口
  轮廓对齐，十字准星落在佛面——看向即取景。龛内两侧是
  千佛小龛墙，龛脚两座小龛是本窟的两个拍照点，视线光束
  照着当前目标小龛，点亮后整龛发光。右侧石碑竖刻窟名，
  碑上相机光圈未拍照时是虚线、拍过后亮起并报字节数，
  碑面十二盏灯报全局进度。预览无相机时拍照如实报
  `E2001`／`E8004`，光圈保持虚线，绝不伪造成功。
- **小径页（记录）**：三层崖壁台地与一条虚线小径蜿蜒而上，
  走完一趟，径边亮一座龛；径尽头石碑刻着走完的趟数。
  没走完过时五座暗龛在径边等着，月亮挂在崖角。

按钮是龛形石牌，压在画面底部；主流程靠手势与点头即可走完。

## 功能流程

1. 崖壁页上下滑（或点「下一窟」）移动视线光束，选定一窟，
   点按／点头进入大龛页（大龛页转头左右摆动也可换窟）。
2. 大龛页看向佛龛，点头（或点「拍照」）触发第一视角拍照；
   没拍照不能确认走完，这是放行门，不是提醒。
3. 逐个核对龛脚两个拍照点，点「点亮小龛」亮一盏；十二处
   全亮且已拍照，「确认走完」才写一条记录。
4. 小径页看走完的趟数与最近一趟；记录与进度跨会话保存在
   本地存储键 `chinaYungangPhotoV1`。

## 内容集

石窟 6 处 × 拍照点 12 个：第 5 窟（大佛正脸／侧壁千佛）、
第 6 窟（塔柱浮雕／释迦生平）、第 12 窟（乐伎浮雕／天宫伎乐）、
第 20 窟（露天大佛／窟前遗迹）、第 13 窟（交脚弥勒／窟顶藻井）、
云冈石窟博物馆（北魏展厅／造像展品）。地点均为真实云冈地点
（第 20 窟为昙曜五窟中最著名的露天大佛，不与昙曜五窟并列）。

## 诚实边界

- 照片只作本人核对，不识别他人正脸，不声称自动识别景点；
  点亮小龛是本人确认，不是图像判定。
- 没拍照不能确认走完，未点亮的拍照点只提醒，不写记录。
- 预览无相机／无头部传感器时如实报裸错误码
  （`E2001`／`E8004`／`E7001`），绝不伪造成成功。
- 与 china-dunhuang-photo 机制同属拍照核对家族、地点不同，
  6 处地点与 12 个拍照点名无逐字重复。

## 手势映射

| 手势 | 按键 | 作用 |
|---|---|---|
| 单指点按 | Enter | 主确认（崖壁页进窟；大龛页拍照） |
| 上滑／下滑 | ArrowUp / ArrowDown | 切换石窟 |
| 点头 | onHeadGesture('nod') | 等同主确认（大龛页即点头拍照） |
| 转头左右摆 | AbsoluteOrientationSensor yaw | 大龛页换窟 |
| 双击 | Backspace | 返回上一页 |

## 错误码

屏显与日志只用裸码，原文只进 EVT 行附带诊断：

- `E5001` 存储写入失败
- `E5002` 存储读取失败
- `E3005` 语音播报失败
- `E8001` 页面跳转失败
- `E7001` 头部传感器不可用或读数失败
- `E8004` 拍照接口缺失（相机接口不存在）
- `E2001` 拍照失败（takePhoto 抛错）
- `E2013` 照片编码失败（arrayBuffer／分块 btoa 转码抛错）

## 权限

| 权限 | 用途 |
|---|---|
| CAMERA | 第一视角拍照核对拍照点（仅用户触发时启动，不做识别） |

语音播报与头部传感器不需要清单权限；本 Agent 不用定位。

## 预览截图

截图统一存放于仓库根目录 `screenshots/china-yungang-photo/`。
以下为 v1.1.0 崖壁龛窟墙的本地预览渲染（480×352 眼镜画布，
2× 出图 960×704），不是效果图。预览主机无相机与头部传感器：
大龛页如实显示 `E7001`，拍照如实失败 `E2001`，两盏点亮为
脚本真实点按状态；确认走完因未拍照被拦下并给出提示。

![崖壁页：视线光束照亮第 5 窟，六龛刻在岩层里](../../screenshots/china-yungang-photo/preview-china-yungang-photo-index.png)

![崖壁页：光束移到第 20 窟](../../screenshots/china-yungang-photo/preview-china-yungang-photo-index-s2.png)

![大龛页：取景框对齐龛口，准星落佛面，预览无传感器 E7001](../../screenshots/china-yungang-photo/preview-china-yungang-photo-photo.png)

![大龛页：龛脚两小龛点亮，拍照如实失败 E2001，光圈仍虚线](../../screenshots/china-yungang-photo/preview-china-yungang-photo-photo-s2.png)

![大龛页：未拍照确认走完被拦下，石碑给出提示](../../screenshots/china-yungang-photo/preview-china-yungang-photo-photo-s3.png)

![小径页：崖壁台地与虚线小径，暗龛等点亮，记录 0 趟](../../screenshots/china-yungang-photo/preview-china-yungang-photo-record.png)

## 打包与预览

```bash
cd directional/china-yungang-photo
~/tools/bin/aix check .
~/tools/bin/aix pack . -o ../../aix/china-yungang-photo.aix
~/tools/bin/aix preview . --html-out /tmp/yungang-8914/preview.html
```

本地预览走 Ink 0.22 本地运行时 + puppeteer，端口 8914；
脚本实走选窟（下一窟 ×3 到第 20 窟）→ 进窟 → 点亮两小龛 →
拍照（预览无相机如实 `E2001`）→ 确认走完被拦 → 返回崖壁
（两盏已亮）→ 记录页。按钮 canvas 坐标 y≈318，四键中心
x≈66／182／298／414。

## 设备测试信息

| 项目 | 值 |
|---|---|
| Studio 名称 | 待导入后回填 |
| Version / Build | 1.1.0（待导入后回填） |
| App Category | 待导入后回填 |
| Intent Description | 待导入后回填 |
| Agent ID | 待导入后回填 |
| 状态 | 本地完成，待导入 Studio 真机测试 |

## 提审资料 (Review Submission)

### Feature Description

站在云冈崖壁前，六处石窟一字排开，漏看哪一窟回头才发现。
云冈拍照核对把整面崖壁搬进眼镜：六座佛龛刻在岩层里，视线
光束照亮目标窟，取景框与龛口对齐，点头拍照，核对一处、
龛脚小龛亮一盏。6 处石窟 12 个拍照点全亮、且真的拍过照，
才算走完。双手拿着导览册也不用掏手机——看向即取景，
点头即拍照。

### Opening Message

云冈拍照核对开始！崖壁上六座佛龛，视线照到哪窟就进哪窟：
点头拍照，核对一处亮一盏，12 处全亮才算走完，差一龛不算。

### Preview Media

[preview-china-yungang-photo-video.mp4](https://raw.githubusercontent.com/sakai55/rokid/main/screenshots/china-yungang-photo/preview-china-yungang-photo-video.mp4)
![preview-china-yungang-photo-index.png](../../screenshots/china-yungang-photo/preview-china-yungang-photo-index.png)
![preview-china-yungang-photo-photo.png](../../screenshots/china-yungang-photo/preview-china-yungang-photo-photo.png)
![preview-china-yungang-photo-photo-s2.png](../../screenshots/china-yungang-photo/preview-china-yungang-photo-photo-s2.png)

（15 秒视频为本地预览脚本实走：选窟 → 进窟 → 点亮两小龛 →
拍照，预览无相机如实报 E2001 → 确认走完被拦 → 返回崖壁
两盏已亮。真机点头拍照与转头换窟不在预览呈现范围内。）

### Change Log

#### Build 1.1.0

**Features added**

- 崖壁龛窟墙界面：三页全 canvas 绘制——崖壁页六龛刻在岩层
  立面、视线光束照亮目标窟、龛脚小龛逐个亮灯；大龛页取景框
  与龛口对齐、准星落佛面、千佛小龛墙与竖刻石碑；小径页崖壁
  台地上走完一趟亮一龛。机制、内容、API、存储、错误码与
  权限与 1.0.0 完全一致，只换界面。

**Improvements**

- 页 def 的 title 与 navigationBarTitleText 并存，
  `aix check` 0 诊断（无 AIX050）；模板换 `<page>` 写法。
- 进度表达从勾选行改为崖壁亮灯，按钮改为龛形石牌。

**Fixes**

- 无。

#### Build 1.0.0

**Features added**

- 首版：6 处石窟 12 个拍照点，看向锁定、点头拍照、逐点
  核对，没拍照不能确认走完，记录跨会话保存。

**Improvements**

- 无（首版）。

**Fixes**

- 无（首版）。
