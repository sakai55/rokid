<script def>
{
  "title": "삼겹살 정밀 굽기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

var SLOTS = [];
for (var si = 0; si < 6; si++) {
  var sa = -Math.PI / 2 + si * Math.PI / 3;
  SLOTS.push({ x: 186 + Math.cos(sa) * 60, y: 100 + Math.sin(sa) * 60 });
}

export default {
  data: { status: '', info: '', evt: 'EVT: ready' },

  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    this._selPid = null;
    this._blink = 0;
    var st = L.load(this);
    var evs = L.syncPieces(st, Date.now());
    if (evs.length) L.save(this, st);
    if (st.pieces.length) this._selPid = st.pieces[0].pid;
    L.attachYaw(this);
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
    this._blink = 1 - this._blink;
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
  _selPiece(st) {
    for (var i = 0; i < st.pieces.length; i++) if (st.pieces[i].pid === this._selPid) return st.pieces[i];
    return st.pieces.length ? st.pieces[0] : null;
  },
  _yawStep(dir) {
    var st = L.load(this);
    if (!st.pieces.length) return;
    var idx = 0;
    for (var i = 0; i < st.pieces.length; i++) if (st.pieces[i].pid === this._selPid) idx = i;
    idx = (idx + dir + st.pieces.length) % st.pieces.length;
    this._selPid = st.pieces[idx].pid;
    this._recompute(); this._draw();
  },
  _remain(p) {
    var now = Date.now();
    if (p.phase === 'cook') return Math.max(0, p.sideSec - Math.floor((now - p.t0) / 1000));
    if (p.phase === 'rest') return Math.max(0, p.restSec - Math.floor((now - p.t0) / 1000));
    return 0;
  },
  _phaseText(p) {
    if (p.phase === 'cook') return p.side + '면째 굽는 중';
    if (p.phase === 'due') return p.side + '면 다 구워짐 - 뒤집기!';
    if (p.phase === 'rest') return '레싱 중';
    return '빼기 가능';
  },
  _phaseShort(p) {
    if (p.phase === 'cook') return p.side + '면째 굽는 중';
    if (p.phase === 'due') return p.side + '면 다 구워짐';
    if (p.phase === 'rest') return '레싱 중';
    return '레싱 끝';
  },
  _recompute() {
    var st = L.load(this);
    var due = 0, i;
    for (i = 0; i < st.pieces.length; i++) if (st.pieces[i].phase === 'due' || st.pieces[i].phase === 'restdue') due++;
    var p = this._selPiece(st);
    var d = {};
    if (!st.pieces.length) {
      d.status = '불판이 비어 있습니다 - 도감에서 고기를 골라 올리세요';
      d.info = '점 추가는 설정에서 고른 대로 올립니다';
    } else if (due > 0) {
      d.status = '뒤집을 시간! 대기 ' + due + '점 - 끄덕이면 뒤집습니다';
      d.info = p ? (p.pid + '번 ' + L.meatById(p.meat).name + ' - ' + this._phaseText(p)) : '';
    } else {
      d.status = '불판 ' + st.pieces.length + '점 굽는 중 - 고개를 돌려 점을 고릅니다';
      d.info = p ? (p.pid + '번 ' + L.meatById(p.meat).name + ' - ' + this._phaseText(p) + (p.phase === 'cook' || p.phase === 'rest' ? ' - ' + this._remain(p) + '초 남음' : '')) : '';
    }
    d.evt = 'EVT: grill ' + st.pieces.length + ' due ' + due;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('grillCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      var W = 452, H = 200;
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
      var st = L.load(this);
      var now = Date.now();
      var cx = 186, cy = 100, R = 94;
      // 불판 몸통: 겹원 + 석쇠 살
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = '#04140a'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      var ring;
      for (ring = 1; ring <= 3; ring++) {
        ctx.beginPath(); ctx.arc(cx, cy, R * ring / 4, 0, Math.PI * 2); ctx.stroke();
      }
      for (var b = 0; b < 12; b++) {
        var ba = b * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ba) * 10, cy + Math.sin(ba) * 10);
        ctx.lineTo(cx + Math.cos(ba) * (R - 4), cy + Math.sin(ba) * (R - 4));
        ctx.stroke();
      }
      // 손잡이
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - R - 12, cy); ctx.lineTo(cx - R + 2, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + R - 2, cy); ctx.lineTo(cx + R + 12, cy); ctx.stroke();
      // 빈 자리
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.2;
      for (var e = st.pieces.length; e < 6; e++) {
        var es = SLOTS[e];
        for (var ds = 0; ds < 8; ds++) {
          ctx.beginPath(); ctx.arc(es.x, es.y, 27, ds * Math.PI / 4, ds * Math.PI / 4 + Math.PI / 8); ctx.stroke();
        }
        L.textC(ctx, String(e + 1), es.x, es.y + 4, '11px sans-serif', L.C_FAINT);
      }
      // 고기 점들
      for (var i = 0; i < st.pieces.length; i++) {
        var p = st.pieces[i];
        var s = SLOTS[i];
        var isSel = (p.pid === this._selPid);
        var cook = 0;
        if (p.phase === 'cook') cook = Math.min(1, (now - p.t0) / (p.sideSec * 1000));
        else if (p.phase === 'due') cook = 1;
        else cook = 1;
        var frac = (p.phase === 'cook') ? cook : (p.phase === 'rest' ? Math.min(1, (now - p.t0) / (p.restSec * 1000)) : 1);
        L.progArc(ctx, s.x, s.y, 27, frac);
        L.drawMeat(ctx, p.meat, s.x, s.y, isSel ? 20 : 18, cook);
        if (p.phase === 'due' && this._blink === 0) L.sizzle(ctx, s.x, s.y, 27, 8);
        if (p.phase === 'restdue') L.sizzle(ctx, s.x, s.y, 27, 6);
        L.badge(ctx, s.x - 20, s.y - 20, p.pid);
        if (isSel) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(s.x, s.y, 31, 0, Math.PI * 2); ctx.stroke();
        }
        L.sidePips(ctx, s.x, s.y + 35, p.sides, p.phase === 'cook' ? p.side - 1 : p.side);
      }
      // 오른쪽 상세 칸
      var px = 306, pw = 140;
      L.rr(ctx, px, 8, pw, 184, 8);
      ctx.fillStyle = '#04140a'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.4; ctx.stroke();
      var sp = this._selPiece(st);
      if (sp) {
        var sm = L.meatById(sp.meat);
        L.textC(ctx, sp.pid + '번 ' + sm.name, px + pw / 2, 30, 'bold 14px sans-serif', L.C_HI);
        var scook = sp.phase === 'cook' ? Math.min(1, (now - sp.t0) / (sp.sideSec * 1000)) : 1;
        L.drawMeat(ctx, sp.meat, px + pw / 2, 76, 40, scook);
        L.sidePips(ctx, px + pw / 2, 122, sp.sides, sp.phase === 'cook' ? sp.side - 1 : sp.side);
        L.textC(ctx, this._phaseShort(sp), px + pw / 2, 146, '12px sans-serif', L.C_MD);
        if (sp.phase === 'cook' || sp.phase === 'rest') {
          L.textC(ctx, this._remain(sp) + '초', px + pw / 2, 176, 'bold 22px sans-serif', L.C_HI);
        } else if (sp.phase === 'due') {
          L.textC(ctx, '뒤집기!', px + pw / 2, 176, 'bold 20px sans-serif', L.C_HI);
        } else {
          L.textC(ctx, '빼세요', px + pw / 2, 176, 'bold 20px sans-serif', L.C_HI);
        }
      } else {
        L.textC(ctx, '빈 불판', px + pw / 2, 100, 'bold 15px sans-serif', L.C_DIM);
        L.textC(ctx, '도감에서 고르기', px + pw / 2, 124, '11px sans-serif', L.C_DIM);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    var st = L.load(this);
    var p = this._selPiece(st);
    if (!p) { L.nav(this, '/pages/index/index'); return; }
    if (p.phase === 'due') { this._doFlip(st, p); return; }
    if (p.phase === 'restdue') {
      var m = L.meatById(p.meat);
      L.servePiece(st, p); L.save(this, st);
      L.speak(this, m.name + ' 냈습니다. 기록했습니다.');
      this._selPid = st.pieces.length ? st.pieces[0].pid : null;
      this._recompute(); this._draw(); return;
    }
    // 굽는 중이면 뒤집기 대기 중인 점으로 이동
    for (var i = 0; i < st.pieces.length; i++) {
      if (st.pieces[i].phase === 'due') { this._selPid = st.pieces[i].pid; this._recompute(); this._draw(); return; }
    }
    L.speak(this, p.pid + '번 아직 ' + this._remain(p) + '초 남았습니다.');
  },
  _doFlip(st, p) {
    var m = L.meatById(p.meat);
    var r = L.flipPiece(st, p);
    L.save(this, st);
    if (r === 'cook') L.speak(this, '뒤집었습니다. ' + p.side + '면째 굽습니다.');
    else if (r === 'rest') L.speak(this, m.name + ' 다 구웠습니다. 레싱하세요.');
    else L.speak(this, m.name + ' 다 구웠습니다. 바로 빼세요.');
    this._recompute(); this._draw();
  },
  earlyTap() {
    var st = L.load(this);
    var p = this._selPiece(st);
    if (!p || p.phase !== 'cook') return;
    this._doFlip(st, p);
  },
  addTap() {
    var st = L.load(this);
    if (!st.cfg) { L.nav(this, '/pages/index/index'); return; }
    if (st.pieces.length >= 6) { L.speak(this, '불판이 가득 찼습니다.'); return; }
    var p = L.addPiece(st, st.cfg.meat, st.cfg.thick, st.cfg.done);
    this._selPid = p.pid;
    L.save(this, st);
    L.speak(this, L.meatById(p.meat).name + ' 한 점 더 올렸습니다.');
    this._recompute(); this._draw();
  },
  flipTap() { L.nav(this, '/pages/flip/index'); },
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
    <div class="band">불판 - 굽는 중</div>
    <div class="status">{{ status }}</div>
    <canvas id="grillCv" width="452" height="200" class="cv"></canvas>
    <div class="info">{{ info }}</div>
    <div class="btnrow">
      <button class="btn main" bindtap="primaryTap">뒤집기 확인</button><button class="btn" bindtap="earlyTap">일찍 뒤집기</button><button class="btn" bindtap="addTap">점 추가</button><button class="btn" bindtap="flipTap">빼기·레싱</button><button class="btn" bindtap="backTap">돌아가기</button>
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
