<script def>
{
  "title": "记录",
  "navigationBarTitleText": "记录"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC16 say-by-looking - record 代说记录（每条记录=一道已发出的声束扇区）
var ROWY = [32, 65, 98, 131, 164, 197];
var HALF = 15;

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recent() {
    var recs = L.load().records || [];
    var out = [];
    for (var i = 0; i < 6 && i < recs.length; i++) out.push(recs[recs.length - 1 - i]);
    return { all: recs, recent: out };
  },
  _recompute() {
    var r = this._recent();
    this.setData({
      status: '代说记录 — 说过的话，留在这里',
      info: '共 ' + r.all.length + ' 条 · 保存在本机 · 点头播报条数',
      evt: 'EVT: records ' + r.all.length + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'sectorCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var r = this._recent(), i;
    if (!r.recent.length) {
      // 空扇区：视线展开，尚无声束
      L.wedge(ctx, 36, 202, false, false);
      L.sectorFrame(ctx, 36, 202);
      L.text(ctx, '还没有代说记录。', L.TX, 108, 'bold 17px sans-serif', L.C_DIM);
      L.text(ctx, '点头说出第一句，这里会出现一道声束。', L.TX, 136, '12px sans-serif', L.C_FAINT);
    } else {
      for (i = 0; i < 6; i++) L.wedge(ctx, ROWY[i] - HALF, ROWY[i] + HALF, i === 0, i === 0);
      L.sectorFrame(ctx, ROWY[0] - HALF, ROWY[5] + HALF);
      for (i = r.recent.length; i < 6; i++) L.dot(ctx, L.TX - 18, ROWY[i], false);
      for (i = 0; i < r.recent.length; i++) {
        var hot = i === 0;
        var item = r.recent[i].item || r.recent[i].kind || '';
        L.dot(ctx, L.TX - 18, ROWY[i], hot);
        L.text(ctx, item, L.TX, ROWY[i] + (hot ? 6 : 5), (hot ? 'bold 16px' : '13px') + ' sans-serif', hot ? L.C_HI : L.C_DIM);
        if (hot) {
          L.line(ctx, L.TX, ROWY[i] + 12, L.TX + item.length * 16, ROWY[i] + 12, 2.2, L.C_HI);
          L.waves(ctx, Math.min(418, L.TX + item.length * 16 + 24), ROWY[i], false);
          L.text(ctx, '最近一句', L.TX, ROWY[i] - 18, '10px sans-serif', L.C_MD);
        }
      }
    }
    L.eye(ctx, false);
    L.textC(ctx, '我看着对方', L.EYE.x, 28, '11px sans-serif', L.C_DIM);
    if (ctx.flush) ctx.flush();
  },
  primaryTap() {
    var rr = L.load().records;
    L.speak(this, rr && rr.length ? ('代说记录共' + rr.length + '条。') : '还没有记录。');
  },
  nextTap() { this._recompute(); this._draw(); },
  prevTap() { this._recompute(); this._draw(); },
  speakTap() { this.primaryTap(); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace' && this.backTap) { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">代说记录</div>
    <div class="status">{{ status }}</div>
    <canvas id="sectorCv" width="452" height="224" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn" bindtap="backTap">返回</button>
      <button class="btn main" bindtap="primaryTap">语音播报</button>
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
