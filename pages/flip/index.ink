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
    this._focus = 0;
    var st = L.load(this);
    var evs = L.syncPieces(st, Date.now());
    if (evs.length) L.save(this, st);
    var self = this;
    this._timer = setInterval(function () { self._tick(); }, 500);
    this._recompute();
    this._draw();
  },
  onReady() { this._draw(); },
  onHide() { if (this._timer) { clearInterval(this._timer); this._timer = null; } },
  onUnload() { if (this._timer) { clearInterval(this._timer); this._timer = null; } },
  onShow() {
    if (!this._timer) { var self = this; this._timer = setInterval(function () { self._tick(); }, 500); }
    this._tick();
  },
  _tick() {
    var st = L.load(this);
    var evs = L.syncPieces(st, Date.now());
    for (var i = 0; i < evs.length; i++) {
      var p = evs[i].piece, m = L.meatById(p.meat);
      if (evs[i].type === 'flipdue') L.speak(this, p.pid + '번 ' + m.name + ' 뒤집으세요.');
      else L.speak(this, p.pid + '번 ' + m.name + ' 레싱 끝났습니다. 빼세요.');
    }
    if (evs.length) L.save(this, st);
    this._recompute();
    this._draw();
  },
  // 행동 대상 목록: 뒤집기 대기 → 빼기 가능 → 레싱 중 순
  _items(st) {
    var due = [], ready = [], rest = [];
    for (var i = 0; i < st.pieces.length; i++) {
      var p = st.pieces[i];
      if (p.phase === 'due') due.push(p);
      else if (p.phase === 'restdue') ready.push(p);
      else if (p.phase === 'rest') rest.push(p);
    }
    return due.concat(ready).concat(rest);
  },
  _cur(st) {
    var items = this._items(st);
    if (!items.length) return null;
    if (this._focus >= items.length) this._focus = 0;
    return items[this._focus];
  },
  _remain(p) {
    if (p.phase === 'rest') return Math.max(0, p.restSec - Math.floor((Date.now() - p.t0) / 1000));
    return 0;
  },
  _label(p) {
    var m = L.meatById(p.meat);
    if (p.phase === 'due') return p.pid + '번 ' + m.name + ' - ' + p.side + '면 다 구워짐, 뒤집기 대기';
    if (p.phase === 'restdue') return p.pid + '번 ' + m.name + ' - 레싱 끝, 빼기 가능';
    return p.pid + '번 ' + m.name + ' - 레싱 중 ' + this._remain(p) + '초 남음';
  },
  _recompute() {
    var st = L.load(this);
    var items = this._items(st);
    var cur = this._cur(st);
    var d = {};
    if (!items.length) {
      d.status = '뒤집거나 뺄 점이 없습니다 - 불판에서 굽는 중입니다';
      d.info = '면이 다 구워지면 이곳에 크게 뜹니다';
    } else {
      d.status = '뒤집기·레싱 - 대상 ' + items.length + '점, 머리를 돌려 고릅니다';
      d.info = cur ? this._label(cur) : '';
    }
    d.evt = 'EVT: flip items ' + items.length;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('flipCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      var W = 452, H = 200;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      var st = L.load(this);
      var now = Date.now();
      var cur = this._cur(st);
      // 왼쪽 무대: 지금 대상인 점을 크게
      L.rr(ctx, 6, 6, 236, 188, 8);
      ctx.fillStyle = '#04140a'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.4; ctx.stroke();
      if (cur) {
        var cm = L.meatById(cur.meat);
        L.textC(ctx, cur.pid + '번 ' + cm.name, 124, 30, 'bold 15px sans-serif', L.C_HI);
        var cook = cur.phase === 'cook' ? 0 : 1;
        L.drawMeat(ctx, cur.meat, 124, 92, 52, cook);
        if (cur.phase === 'due') L.sizzle(ctx, 124, 92, 62, 10);
        L.sidePips(ctx, 124, 152, cur.sides, cur.phase === 'cook' ? cur.side - 1 : cur.side);
        if (cur.phase === 'due') L.textC(ctx, cur.side + '면 다 구워짐 - 뒤집으세요', 124, 178, 'bold 13px sans-serif', L.C_HI);
        else if (cur.phase === 'restdue') L.textC(ctx, '레싱 끝 - 빼세요', 124, 178, 'bold 13px sans-serif', L.C_HI);
        else L.textC(ctx, '레싱 중 ' + this._remain(cur) + '초', 124, 178, 'bold 13px sans-serif', L.C_MD);
      } else {
        L.textC(ctx, '대기 없음', 124, 96, 'bold 15px sans-serif', L.C_DIM);
        L.textC(ctx, '불판에서 굽는 중', 124, 120, '11px sans-serif', L.C_DIM);
      }
      // 오른쪽 도마: 레싱 중인 점들
      var bx = 254, bw = 192;
      L.rr(ctx, bx, 6, bw, 188, 8);
      ctx.fillStyle = '#071f0d'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      for (var ln = 1; ln < 5; ln++) {
        ctx.beginPath(); ctx.moveTo(bx + 10, 6 + ln * 37); ctx.lineTo(bx + bw - 10, 6 + ln * 37); ctx.stroke();
      }
      L.textC(ctx, '레싱 도마', bx + bw / 2, 26, 'bold 12px sans-serif', L.C_MD);
      var rests = [];
      for (var i = 0; i < st.pieces.length; i++) {
        if (st.pieces[i].phase === 'rest' || st.pieces[i].phase === 'restdue') rests.push(st.pieces[i]);
      }
      if (!rests.length) {
        L.textC(ctx, '비어 있음', bx + bw / 2, 110, '12px sans-serif', L.C_DIM);
      }
      for (var r = 0; r < rests.length && r < 3; r++) {
        var rp = rests[r];
        var rx = bx + 44, ry = 62 + r * 56;
        var frac = rp.phase === 'restdue' ? 1 : Math.min(1, (now - rp.t0) / (rp.restSec * 1000));
        L.progArc(ctx, rx, ry, 20, frac);
        L.drawMeat(ctx, rp.meat, rx, ry, 13, 1);
        L.badge(ctx, rx - 16, ry - 16, rp.pid);
        var rm = L.meatById(rp.meat);
        ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
        ctx.fillText(rm.name, bx + 76, ry - 2);
        ctx.fillStyle = rp.phase === 'restdue' ? L.C_HI : L.C_DIM; ctx.font = '11px sans-serif';
        ctx.fillText(rp.phase === 'restdue' ? '빼기 가능' : this._remain(rp) + '초 남음', bx + 76, ry + 14);
        if (cur && cur.pid === rp.pid) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 1.8;
          L.rr(ctx, bx + 8, ry - 24, bw - 16, 48, 6); ctx.stroke();
        }
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    var st = L.load(this);
    var cur = this._cur(st);
    if (!cur) { L.nav(this, '/pages/grill/index'); return; }
    var m = L.meatById(cur.meat);
    if (cur.phase === 'due') {
      var r = L.flipPiece(st, cur);
      L.save(this, st);
      if (r === 'cook') L.speak(this, '뒤집었습니다. ' + cur.side + '면째 굽습니다.');
      else if (r === 'rest') L.speak(this, m.name + ' 다 구웠습니다. 레싱하세요.');
      else L.speak(this, m.name + ' 다 구웠습니다. 바로 빼세요.');
    } else if (cur.phase === 'restdue') {
      L.servePiece(st, cur);
      L.save(this, st);
      L.speak(this, m.name + ' 냈습니다. 기록했습니다.');
    } else {
      L.speak(this, m.name + ' 레싱 ' + this._remain(cur) + '초 남았습니다.');
    }
    this._recompute(); this._draw();
  },
  cycleTap() {
    var st = L.load(this);
    var items = this._items(st);
    if (items.length) this._focus = (this._focus + 1) % items.length;
    this._recompute(); this._draw();
  },
  grillTap() { L.nav(this, '/pages/grill/index'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) {
    var key = event.key;
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'ArrowDown' || key === 'ArrowUp') { event.preventDefault(); this.cycleTap(); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};
</script>

<template>
  <div class="page">
    <div class="band">뒤집기 · 레싱</div>
    <div class="status">{{ status }}</div>
    <canvas id="flipCv" width="452" height="200" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn main" bindtap="primaryTap">실행</button><button class="btn" bindtap="cycleTap">다음 대상</button><button class="btn" bindtap="grillTap">불판</button><button class="btn" bindtap="recordTap">기록</button><button class="btn" bindtap="backTap">돌아가기</button>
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
