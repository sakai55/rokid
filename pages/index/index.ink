<script def>
{
  "title": "看向代说",
  "navigationBarTitleText": "看向代说"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC16 say-by-looking - index 选场景（视线扇区：六个场景各一片扇区）
var SCENES = ['买药', '问路', '点餐', '买票', '找厕所', '求助'];
var ROWY = [24, 57, 90, 123, 156, 189];
var HALF = 15;

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); this._draw(); },
  onShow() { this._idx = 0; this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recompute() {
    var st = L.load();
    var n = st.records ? st.records.length : 0;
    this.setData({
      status: '看向场景 — 滑动换扇区，点头进入',
      info: '选中「' + SCENES[this._idx] + '」· 4句候选 · 已代说 ' + n + ' 条',
      evt: 'EVT: scene ' + SCENES[this._idx] + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'sectorCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var i;
    for (i = 0; i < 6; i++) L.wedge(ctx, ROWY[i] - HALF, ROWY[i] + HALF, i === this._idx, false);
    L.sectorFrame(ctx, ROWY[0] - HALF, ROWY[5] + HALF);
    for (i = 0; i < 6; i++) {
      var hot = i === this._idx;
      L.dot(ctx, L.TX - 18, ROWY[i], hot);
      L.sceneGlyph(ctx, i, L.TX + 24, ROWY[i], 15, hot);
      L.text(ctx, SCENES[i], L.TX + 54, ROWY[i] + (hot ? 7 : 6), (hot ? 'bold 21px' : '17px') + ' sans-serif', hot ? L.C_HI : L.C_DIM);
      L.text(ctx, '候选4句', L.TX + 132, ROWY[i] + 5, '11px sans-serif', hot ? L.C_MD : L.C_DIM);
      if (hot) L.line(ctx, L.TX + 54, ROWY[i] + 13, L.TX + 54 + SCENES[i].length * 21 + 8, ROWY[i] + 13, 2.4, L.C_HI);
    }
    L.eye(ctx, false);
    L.textC(ctx, '我看着对方', L.EYE.x, 28, '11px sans-serif', L.C_DIM);
    if (ctx.flush) ctx.flush();
  },
  nextTap() { this._idx = (this._idx + 1) % 6; this._saveSel(); this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + 5) % 6; this._saveSel(); this._recompute(); this._draw(); },
  _saveSel() { var st = L.load(); st.selected = this._idx; L.save(this, st); },
  sub0Tap() { this._saveSel(); L.nav(this, '/pages/phrases/index'); },
  sub1Tap() { this._saveSel(); L.nav(this, '/pages/record/index'); },
  primaryTap() { this.sub0Tap(); },
  speakTap() { L.speak(this, '场景：' + SCENES[this._idx] + '，候选四句。'); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace' && this.backTap) { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">看向代说 · 选场景</div>
    <div class="status">{{ status }}</div>
    <canvas id="sectorCv" width="452" height="224" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn main" bindtap="sub0Tap">选句代说</button>
      <button class="btn" bindtap="sub1Tap">看记录</button>
      <button class="btn" bindtap="nextTap">下一个</button>
      <button class="btn" bindtap="speakTap">语音播报</button>
    </div>
    <div class="foot">{{ evt }}</div>
  </div>
</template>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:224px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:12px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.btnrow{display:flex;flex-direction:row;margin-top:4px;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid #40ff5e;border-radius:8px;font-size:13px;padding:5px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
