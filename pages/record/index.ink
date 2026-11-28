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
    this._recompute();
    this._draw();
  },
  onReady() { this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  _counts(st) {
    var c = {};
    for (var i = 0; i < st.records.length; i++) {
      var item = st.records[i].item || '';
      for (var j = 0; j < L.MEATS.length; j++) {
        if (item.indexOf(L.MEATS[j].name) === 0) { c[L.MEATS[j].id] = (c[L.MEATS[j].id] || 0) + 1; break; }
      }
    }
    return c;
  },
  _recompute() {
    var st = L.load(this);
    var d = {};
    d.status = '굽기 기록 - 낸 점 ' + st.served + '점, 기록 ' + st.records.length + '건';
    var rec = st.records;
    var last = rec[rec.length - 1];
    var le = st.lastError;
    d.info = (last ? ('최근: ' + last.item + ' (' + String(last.at).slice(5, 10) + ' ' + String(last.at).slice(11, 16) + ')') : '아직 기록이 없습니다') +
      (le ? ' · 최근 오류 ' + le.code : '');
    d.evt = 'EVT: record served ' + st.served;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('recCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      var W = 452, H = 200;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      var st = L.load(this);
      var counts = this._counts(st);
      // 상차림 쟁반: 낸 고기를 종류별로 tally 막대로
      L.rr(ctx, 8, 6, 436, 114, 10);
      ctx.fillStyle = '#04140a'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.6; ctx.stroke();
      L.rr(ctx, 16, 14, 420, 98, 8);
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1; ctx.stroke();
      L.textC(ctx, '낸 상', 40, 30, 'bold 12px sans-serif', L.C_HI);
      var shown = 0;
      for (var j = 0; j < L.MEATS.length; j++) {
        var m = L.MEATS[j];
        var n = counts[m.id] || 0;
        if (!n) continue;
        var y = 56 + shown * 22;
        L.drawMeat(ctx, m.id, 52, y, 11, 1);
        ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
        ctx.fillText(m.name, 74, y + 4);
        // tally: 5개씩 묶는 작대기
        ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
        var groups = Math.floor(n / 5), rem = n % 5, gx = 150;
        for (var g = 0; g < groups; g++) {
          for (var t1 = 0; t1 < 4; t1++) { ctx.beginPath(); ctx.moveTo(gx + t1 * 6, y - 7); ctx.lineTo(gx + t1 * 6, y + 7); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(gx - 3, y + 6); ctx.lineTo(gx + 24, y - 6); ctx.stroke();
          gx += 36;
        }
        for (var t2 = 0; t2 < rem; t2++) { ctx.beginPath(); ctx.moveTo(gx + t2 * 6, y - 7); ctx.lineTo(gx + t2 * 6, y + 7); ctx.stroke(); }
        ctx.fillStyle = L.C_HI; ctx.font = 'bold 13px sans-serif';
        ctx.fillText(String(n), 400, y + 4);
        shown++;
        if (shown >= 3) break;
      }
      if (!shown) L.textC(ctx, '아직 낸 점이 없어요', 226, 68, '13px sans-serif', L.C_DIM);
      // 아래: 고기별 지난 설정 칩
      L.textC(ctx, '지난 설정', 48, 134, 'bold 12px sans-serif', L.C_HI);
      var chips = [];
      for (var k = 0; k < L.MEATS.length; k++) {
        var pf = st.prefs[L.MEATS[k].id];
        if (pf) chips.push({ m: L.MEATS[k], pf: pf });
      }
      if (!chips.length) L.textC(ctx, '아직 없어요', 120, 134, '11px sans-serif', L.C_DIM);
      for (var c = 0; c < chips.length && c < 4; c++) {
        var chx = 14 + c * 110, chy = 146;
        L.rr(ctx, chx, chy, 102, 44, 7);
        ctx.fillStyle = '#071f0d'; ctx.fill();
        ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.2; ctx.stroke();
        L.drawMeat(ctx, chips[c].m.id, chx + 18, chy + 22, 10, 0.5);
        ctx.fillStyle = L.C_MD; ctx.font = '11px sans-serif';
        ctx.fillText(chips[c].m.name, chx + 34, chy + 18);
        ctx.fillStyle = L.C_DIM;
        ctx.fillText(L.THICKS[chips[c].pf.thick].name + '·' + L.DONES[chips[c].pf.done].name, chx + 34, chy + 34);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() { L.nav(this, '/pages/index/index'); },
  grillTap() { L.nav(this, '/pages/grill/index'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) {
    var key = event.key;
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">기록 · 지난 설정</div>
    <div class="status">{{ status }}</div>
    <canvas id="recCv" width="452" height="200" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn main" bindtap="primaryTap">새 판 시작</button><button class="btn" bindtap="grillTap">불판</button><button class="btn" bindtap="backTap">돌아가기</button>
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
