# 看向代说 — Agent Notes

CC16（路缘坡（CC））。交互哲学：**视线扇区**（v1.2.5：眼部原点扇形展开指向候选，选中高亮，点头收束+声波；绘制在 lib.js。按键双监听 keydown+keyup、lib.keyOnce 去重，兼容 Simulator 的 GlobalHook 前缀序列；选场景页焦点环 7 项，末项「看记录」滑动可达、Enter/点头进记录页；三页屏上标签为非交互 view、无 button/bindtap；key-probe 实测每手势前宿主送 GlobalHook 对（滑动=GlobalHook+Arrow），GlobalHook 显式忽略不记账、未知 code 一律忽略，滑动只移扇区/句子不执行，执行只认 Enter 单击/点头，onKeyUp 首行 preventDefault）。一句话场景：失语者看向场景、从4句固定候选里点头选一句、由TTS替他说出来。

## Design contract

见 README「结构与功能」一节：进入→过程→结果、可反复用；内容集逐项可数；跨会话持久化键 `sayByLookingV1`。

## 诚实边界

见 README「诚实边界」一节。

## Permissions

见 README「权限」一节。TTS 用宿主固定音色，永不设置 utterance 的 `lang`。

## Validation

- 静态校验与打包结果见精品线台账；预览截图在仓库 `screenshots/say-by-looking/`。
