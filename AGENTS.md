# sound-compass

Rokid 眼镜声源罗盘智能体（AIUI Agent）。

## 身份

一个运行在 Rokid 眼镜上的「听声辨位」助手，解决水声、烧水壶、
另一个房间里响的手机、有人喊你名字 — 声音发生了，却分不清是
从哪个方向来的问题。手机帮不上忙：它不知道你面朝哪儿。眼镜
知道你的头部朝向，于是用「转头扫描」的办法：你慢慢转一圈，
麦克风把每个朝向上的响度记下来，转完它告诉你「刚才最响的
方向在你右后方」，你转回去找就行。

## 能力

- 转头电平扫描（SCAN，本 Agent 的核心）：点 SCAN 后按文档
  方式用 `getUserMedia({audio:{captureSource:'microphone',
  microphoneMode:'omnidirectional'}})` 开麦（全向模式均衡收各
  方向的声音，不偏向佩戴者），接 Web Audio `AudioContext` +
  `AnalyserNode`（只接分析器，绝不接 destination 防啸叫）；
  20 秒内（或点 STOP 提前结束）每 100ms 用
  `getFloatTimeDomainData` 算一次 RMS 电平，按当前头部朝向
  分进 72 个 5° 的桶，每桶只留最大值。界面实时显示当前朝向、
  电平条与已覆盖桶数。
- 朝向读取：`AbsoluteOrientationSensor`（约 5Hz）四元数算
  yaw 朝向角，界面如实标注来源 SENSOR / DEMO / NONE。
  **没有朝向就不能扫描**：真实 SCAN 时朝向缺失（SRC NONE）
  会如实拒绝 — 转头扫描没有朝向就是一串没有地址的响度，
  绝不编造方向。麦克风不可用同样 FAIL 并写明原因；
  `omnidirectional` 模式被设备拒绝（OverconstrainedError）时
  回退默认麦克风并如实提示，不假装模式生效。
- 结果指引：扫描结束取电平最高的桶为「最响方向」，相对你
  **当前**朝向算相对角（−180°…180°），界面是 canvas 绘制的方位波纹图（佩戴者在方位环中心、
  响度按方位以回波弧抵达、扫描扇区随头移动），结果态
  最响方向定格为波纹声源 + 指向箭头 + 转回弧，右侧注释
  「RIGHT-BACK 142° — turn around right」式提示，
  |相对角| ≤ 15° 时高亮「AHEAD」；另给电平最高的 3 个
  桶（TOP 行）。峰值电平 <3 明说太安静不报方向；覆盖
  <24 桶标注 narrow turn。你继续转头，相对角实时更新，你转回去
  对上它就行。SPEAK 用中文朗读结果：「刚才最响的方向在你
  右后方，大约 140 度。」
- 点头朗读：开启世界感知（`enableWorldAwareness`）显示头部
  稳定状态；有结果时头部稳定点头 = SPEAK。滑动（ArrowUp/
  Down）在 SCAN/STOP/DEMO/SPEAK/CLEAR 间移焦点（高亮显示，
  默认 SCAN），Enter 执行焦点项（key-probe 实测每手势前宿主送
  GlobalHook 对，v1.2.4 起显式忽略不记账、未知 code 一律忽略）；五个动作标签
  是非交互 `<view>`（非宿主可聚焦按钮），执行只认 Enter /
  点头，动作处理函数从不自动跳焦点——停止先滑动到 STOP
  再 Enter。按键 keydown 与无配对 keyup 都动作、配对 keyup
  去重，`onKeyUp` 第一行 preventDefault（Studio Simulator
  滑动只送 keyup，靠此在模拟器滑动到 DEMO 按 Enter 走完
  DEMO 且滑动不误执行；真机一次手势只动作一次）。无朝向
  SCAN 立即 E7001 硬拒绝，仅退出 DEMO 后 1.5 秒传感器重启
  窗口内等首个读数。
- DEMO：不用麦克风不用传感器（CLEAR / 中途 STOP / 真实
  SCAN 前都会退出 DEMO、把朝向交还真实传感器，真实扫描
  绝不用合成朝向记账），合成一次完整转头：朝向
  0°→355° 扫一圈，电平剖面是 140° 处的高斯峰 + 噪声底，
  填满 72 个桶后走正常结果路径 — 停在朝向 0°，峰值落在
  142° 的桶（140° 所在的 5° 桶），相对角 +142°，显示
  RIGHT-BACK 142°，预览可完整演示。

## 行为边界

- **这是粗略的电平扫描，不是测向仪**：运行时没有波束成形
  （beamforming）声源角度 API，本 Agent 绝不假装有。它测的
  是「你转这一圈里，哪个朝向最响」，给的是 5° 桶级的粗
  方向。房间反射、风噪、持续不断的背景声（空调、电视）都会
  把结果带偏；太轻的声音可能根本测不到。界面常驻一行
  COARSE 说明，README 同样如实写明。
- 麦克风只在用户点 SCAN 后开启，扫描结束（20 秒到时或
  STOP）立即停掉全部媒体轨道并关闭 AudioContext；页面
  隐藏/卸载时同样停麦、关上下文、停传感器、清定时器。
- 不录音：电平是实时算出的 RMS 数值，音频数据不保存、
  不上传；桶数据只在内存里，CLEAR 一键清空。唯一落盘是
  失败时的 lastError（裸码+slug+版本+原文截断，wx 存储）。
- 声明权限只有 RECORD_AUDIO；朝向传感器在 AIUI 里不需要
  单独的权限声明。
