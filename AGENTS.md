# 峨眉集合点 - Agent Notes

DI118. 中国在地 × 指向性 GPS × 路缘坡（峨眉山登山游客）。

## Design contract

峨眉山登山游客双手扶栏走散，凭 GPS 方位距离回到登记的集合点。

## Counts

集合点 6 处：报国寺、伏虎寺、清音阁、万年寺、洗象池、金顶。

## Storage

存储键 `chinaEmeiMeetV1`（已选集合点、已登记集合点、到达记录、lastError）。

## Gesture map

| 单指点按 | Enter | 主确认 |
| 上滑／下滑 | ArrowUp / ArrowDown | 切换选项 |
| 点头 | onHeadGesture('nod') | 等同主确认 |
| 双击 | Backspace | 返回上一页 |

## Honest boundaries

- 距离为估算值，按 10 米取整；屋内或 GPS 弱区如实显示测不到，不编造位置。
- 未登记集合点时不给方位指引。
- 集合点位置只在登记时由 GPS 实测存下，不写死经纬度。

## Validation

- 中文纯度：假名与韩文字符数为 0（静态机检）。
- 禁用名单 grep：0 命中。
- GPS 接线：app.json GEOLOCATION＋getCurrentPosition＋_calc 八方位换算（R=6371000，10 米取整）。
- 截图按 3 张交付（guide-s2 须先登记且预览无 GPS 而不可达，不硬造）。
- 判定：与 china-mountain-meet（黄山）、china-huashan-meet（华山）机制相同、地点不同，6 个集合点无逐字重复（见 README 判定说明）。

## 反俗套改造记录（v1.1.0）

这个机制画出来长什么样？——一条从报国寺爬到金顶的峨眉山脊剖面：之字山路盘上山坡、云海横在半山，六处集合点是山脊上六座小庙，选中的一座亮起光柱；指引页把集合点画成山顶灯塔，测到位置后一道视线光束按真实八方位从佩戴者射向它，距离写在光束旁；记录页是云海里的石阶，每次到达在阶上留一枚脚印。没有极坐标环、没有雷达、没有选择框与条目行。
