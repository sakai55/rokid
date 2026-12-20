# KR49 samgyeop-fine 发布说明（中文）

KR49 samgyeop-fine（烤肉精细版）是一款为 Rokid 眼镜打造的韩国烤肉助手。烤肉时双手拿着夹子，无暇看手机——它把五花、牛舌、里脊、牛排、鸡腿、香肠、蔬菜 7 种肉的烤法做成一张手绘图鉴：每种肉的基准时间，结合厚度与目标熟度，算出每一面该烤多少秒；最多 6 片肉同盘并行计时，每一片都绕着自己的进度弧，到点出声喊你翻面，烤完提醒静置再入口。它的界面不用清单模板，而是把烤盘、肉片、静置木板一块块画在眼前——俯视的圆烤盘上，每片肉烤到哪一步，一眼看清。你惯用的厚度与熟度会被记住，下次开烤直接带出来。

v1.1.0：五页改为 480×352 全屏手绘，视线锥指向选中的肉与该翻的那一片；翻面/静置语音提醒在任何页面都会响；按键同时处理 keydown/keyup 并做 300ms 去重，Studio Simulator 里滑动（只送 keyup）也能移焦点、Enter 确认。Studio 导入的 Draft 同名 sakai55/rokid，导入后须在 Studio 内改名为 Samgyeop Fine 再打包。

发布材料：
- 高清演示视频（1920×1408）：`screenshots/samgyeop-fine/preview-samgyeop-fine-video-hd.mp4`
- 普通版演示视频（960×704）：`screenshots/samgyeop-fine/preview-samgyeop-fine-video.mp4`
- Studio 导入地址：https://github.com/sakai55/rokid/tree/agent-samgyeop-fine
