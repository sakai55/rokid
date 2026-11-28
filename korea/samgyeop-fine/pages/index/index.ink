<script def>
{
  "title": "삼겹살 정밀 굽기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    var st = L.load(this);
    this._sel = Math.min(st.sel || 0, 7);
    L.attachYaw(this);
    this._recompute();
    this._draw();
  },
  onReady() { this._draw(); },
  _yawStep(dir) {
    this._sel = (this._sel + dir + 8) % 8;
    var st = L.load(this); st.sel = this._sel; L.save(this, st);
    this._recompute(); this._draw();
  },
  _cur() {
    if (this._sel < 7) return L.MEATS[this._sel];
    return null;
  },
  _recompute() {
    var st = L.load(this);
    var d = {};
    if (this._sel < 7) {
      var m = L.MEATS[this._sel];
      var pf = st.prefs[m.id];
      d.status = '고기 도감 - 머리를 돌려 고르고 끄덕여 설정으로';
      d.info = m.name + ' - 면당 ' + m.side + '초, ' + m.sides + '면, 레싱 ' + m.rest + '초' +
        (pf ? ' - 지난번: ' + L.THICKS[pf.thick].name + '·' + L.DONES[pf.done].name : ' - 처음 굽는 고기');
    } else {
      d.status = '불판 보기 - 지금 굽는 점 ' + st.pieces.length + '점';
      d.info = st.pieces.length ? '불판에 ' + st.pieces.length + '점이 있습니다. 끄덕이면 불판으로 갑니다.' : '불판이 비어 있습니다. 고기부터 고르세요.';
    }
    d.evt = 'EVT: atlas ' + this._sel + ' onpan ' + st.pieces.length;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('atlasCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      var W = 452, H = 200;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      // 도감 판: 가는 격자와 모서리 장식
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
      var cw = 108, ch = 92, x0 = 6, y0 = 4, gx = 4, gy = 8;
      for (var i = 0; i < 8; i++) {
        var cx0 = x0 + (i % 4) * (cw + gx), cy0 = y0 + Math.floor(i / 4) * (ch + gy);
        var sel = (i === this._sel);
        if (sel) { ctx.fillStyle = '#0a2a12'; ctx.fillRect(cx0, cy0, cw, ch); }
        ctx.strokeStyle = sel ? L.C_HI : L.C_FAINT; ctx.lineWidth = sel ? 2 : 1;
        ctx.strokeRect(cx0 + 0.5, cy0 + 0.5, cw - 1, ch - 1);
        if (sel) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2.6;
          var L1 = 13;
          ctx.beginPath();
          ctx.moveTo(cx0 + 2, cy0 + 2 + L1); ctx.lineTo(cx0 + 2, cy0 + 2); ctx.lineTo(cx0 + 2 + L1, cy0 + 2);
          ctx.moveTo(cx0 + cw - 2 - L1, cy0 + 2); ctx.lineTo(cx0 + cw - 2, cy0 + 2); ctx.lineTo(cx0 + cw - 2, cy0 + 2 + L1);
          ctx.moveTo(cx0 + 2, cy0 + ch - 2 - L1); ctx.lineTo(cx0 + 2, cy0 + ch - 2); ctx.lineTo(cx0 + 2 + L1, cy0 + ch - 2);
          ctx.moveTo(cx0 + cw - 2 - L1, cy0 + ch - 2); ctx.lineTo(cx0 + cw - 2, cy0 + ch - 2); ctx.lineTo(cx0 + cw - 2, cy0 + ch - 2 - L1);
          ctx.stroke();
        }
        if (i < 7) {
          var m = L.MEATS[i];
          L.drawMeat(ctx, m.id, cx0 + cw / 2, cy0 + 34, sel ? 30 : 26, 0.35);
          L.textC(ctx, m.name, cx0 + cw / 2, cy0 + 74, 'bold 13px sans-serif', sel ? L.C_HI : L.C_MD);
          var sub = m.side + '초 · ' + m.sides + '면';
          L.textC(ctx, sub, cx0 + cw / 2, cy0 + 87, '10px sans-serif', L.C_DIM);
        } else {
          // 여덟 번째 칸: 불판 미니 그림
          var px = cx0 + cw / 2, py = cy0 + 34;
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(px, py, 24, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.stroke();
          var st2 = L.load(this);
          ctx.fillStyle = L.C_HI;
          for (var p = 0; p < st2.pieces.length && p < 6; p++) {
            var a = p * Math.PI / 3 + 0.5;
            ctx.beginPath(); ctx.arc(px + Math.cos(a) * 16, py + Math.sin(a) * 16, 3, 0, Math.PI * 2); ctx.fill();
          }
          var t = '불판 ' + st2.pieces.length + '점';
          L.textC(ctx, t, cx0 + cw / 2, cy0 + 74, 'bold 13px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '굽는 중 보기', cx0 + cw / 2, cy0 + 87, '10px sans-serif', L.C_DIM);
        }
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    var st = L.load(this);
    if (this._sel < 7) {
      st.sel = this._sel; st.selMeat = L.MEATS[this._sel].id; L.save(this, st);
      L.nav(this, '/pages/setup/index');
    } else {
      L.nav(this, '/pages/grill/index');
    }
  },
  prevTap() { this._yawStep(-1); },
  nextTap() { this._yawStep(1); },
  grillTap() { L.nav(this, '/pages/grill/index'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) {
    var key = event.key;
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'ArrowDown') { event.preventDefault(); this._yawStep(1); return; }
    if (key === 'ArrowUp') { event.preventDefault(); this._yawStep(-1); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">삼겹살 정밀 굽기 - 도감</div>
    <div class="status">{{ status }}</div>
    <canvas id="atlasCv" width="452" height="200" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn" bindtap="prevTap">이전</button><button class="btn main" bindtap="primaryTap">고르기</button><button class="btn" bindtap="nextTap">다음</button><button class="btn" bindtap="grillTap">불판</button><button class="btn" bindtap="recordTap">기록</button>
    </div>
    <div class="foot">{{ evt }}</div>
  </div>
</template>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:10px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:19px;font-weight:bold;padding:6px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:200px;margin-top:4px;background-color:#04140a;border:1px solid rgba(64,255,94,0.4);}
.info{color:#40ff5e;font-size:12px;margin-top:4px;white-space:nowrap;overflow:hidden;}
.btnrow{position:absolute;left:14px;top:296px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid #40ff5e;border-radius:8px;font-size:13px;padding:7px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
