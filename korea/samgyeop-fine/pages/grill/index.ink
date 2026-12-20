<script def>
{
  "title": "삼겹살 정밀 굽기",
  "navigationBarTitleText": "삼겹살 정밀 굽기"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

var SLOTS = [];
for (var si = 0; si < 6; si++) {
  var sa = -Math.PI / 2 + si * Math.PI / 3;
  SLOTS.push({ x: 168 + Math.cos(sa) * 66, y: 168 + Math.sin(sa) * 66 });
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
    for (var di = 0; di < st.pieces.length; di++) {
      if (st.pieces[di].phase === 'due' || st.pieces[di].phase === 'restdue') { this._selPid = st.pieces[di].pid; break; }
    }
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
    L.speakEvents(this, evs);
    for (var ei = 0; ei < evs.length; ei++) this._selPid = evs[ei].piece.pid;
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
    if (this._sensorOk === false) d.evt += ' E7001';
    this._status = d.status; this._info = d.info; this._evt = d.evt;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('grillCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      L.chrome(ctx, '불판 - 굽는 중', this._status, this._info, this._evt);
      var st = L.load(this);
      var now = Date.now();
      var cx = 168, cy = 168, R = 108;
      // 시선 원뿔: 뒤집을 점이 있으면 그 점을, 없으면 고른 점을 가리킨다
      var coneIdx = -1, coneStrong = false;
      for (var ci = 0; ci < st.pieces.length; ci++) {
        if (st.pieces[ci].phase === 'due') { coneIdx = ci; coneStrong = true; break; }
      }
      if (coneIdx < 0) for (var cj = 0; cj < st.pieces.length; cj++) {
        if (st.pieces[cj].pid === this._selPid) { coneIdx = cj; break; }
      }
      if (coneIdx >= 0) L.sightCone(ctx, SLOTS[coneIdx].x, SLOTS[coneIdx].y, 34, coneStrong);
      // 불판 몸통: 겹원 + 석쇠 살
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(4,20,10,0.55)'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      for (var ring = 1; ring <= 3; ring++) {
        ctx.beginPath(); ctx.arc(cx, cy, R * ring / 4, 0, Math.PI * 2); ctx.stroke();
      }
      for (var b = 0; b < 12; b++) {
        var ba = b * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ba) * 10, cy + Math.sin(ba) * 10);
        ctx.lineTo(cx + Math.cos(ba) * (R - 4), cy + Math.sin(ba) * (R - 4));
        ctx.stroke();
      }
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - R - 12, cy); ctx.lineTo(cx - R + 2, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + R - 2, cy); ctx.lineTo(cx + R + 12, cy); ctx.stroke();
      // 빈 자리
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.2;
      for (var e = st.pieces.length; e < 6; e++) {
        var es = SLOTS[e];
        for (var ds = 0; ds < 8; ds++) {
          ctx.beginPath(); ctx.arc(es.x, es.y, 30, ds * Math.PI / 4, ds * Math.PI / 4 + Math.PI / 8); ctx.stroke();
        }
        L.textC(ctx, String(e + 1), es.x, es.y + 4, '11px sans-serif', L.C_FAINT);
      }
      // 고기 점들
      for (var i = 0; i < st.pieces.length; i++) {
        var p = st.pieces[i];
        var s2 = SLOTS[i];
        var isSel = (p.pid === this._selPid);
        var cook = p.phase === 'cook' ? Math.min(1, (now - p.t0) / (p.sideSec * 1000)) : 1;
        var frac = p.phase === 'cook' ? cook : (p.phase === 'rest' ? Math.min(1, (now - p.t0) / (p.restSec * 1000)) : 1);
        L.progArc(ctx, s2.x, s2.y, 30, frac);
        L.drawMeat(ctx, p.meat, s2.x, s2.y, isSel ? 21 : 19, cook);
        if (p.phase === 'due' && this._blink === 0) L.sizzle(ctx, s2.x, s2.y, 30, 8);
        if (p.phase === 'restdue') L.sizzle(ctx, s2.x, s2.y, 30, 6);
        L.badge(ctx, s2.x - 22, s2.y - 22, p.pid);
        if (isSel) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(s2.x, s2.y, 34, 0, Math.PI * 2); ctx.stroke();
        }
        L.sidePips(ctx, s2.x, s2.y + 38, p.sides, p.phase === 'cook' ? p.side - 1 : p.side);
      }
      // 오른쪽: 고른 점을 크게, 상자 없이
      var sp = this._selPiece(st);
      if (sp) {
        var sm = L.meatById(sp.meat);
        L.textC(ctx, sp.pid + '번 ' + sm.name, 384, 84, 'bold 15px sans-serif', L.C_HI);
        var scook = sp.phase === 'cook' ? Math.min(1, (now - sp.t0) / (sp.sideSec * 1000)) : 1;
        var sfrac = sp.phase === 'cook' ? scook : (sp.phase === 'rest' ? Math.min(1, (now - sp.t0) / (sp.restSec * 1000)) : 1);
        L.progArc(ctx, 384, 142, 52, sfrac);
        L.drawMeat(ctx, sp.meat, 384, 142, 42, scook);
        if (sp.phase === 'due' && this._blink === 0) L.sizzle(ctx, 384, 142, 52, 10);
        L.sidePips(ctx, 384, 212, sp.sides, sp.phase === 'cook' ? sp.side - 1 : sp.side);
        L.textC(ctx, this._phaseShort(sp), 384, 236, '12px sans-serif', L.C_MD);
        if (sp.phase === 'cook' || sp.phase === 'rest') {
          L.textC(ctx, this._remain(sp) + '초', 384, 268, 'bold 24px sans-serif', L.C_HI);
        } else if (sp.phase === 'due') {
          L.textC(ctx, '뒤집기!', 384, 268, 'bold 22px sans-serif', L.C_HI);
        } else {
          L.textC(ctx, '빼세요', 384, 268, 'bold 22px sans-serif', L.C_HI);
        }
      } else {
        ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(384, 142, 52, 0, Math.PI * 2); ctx.stroke();
        L.textC(ctx, '빈 불판', 384, 138, 'bold 15px sans-serif', L.C_DIM);
        L.textC(ctx, '도감에서 고르기', 384, 162, '11px sans-serif', L.C_DIM);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    var st = L.load(this);
    if (!st.pieces.length) { L.nav(this, '/pages/index/index'); return; }
    // 끄덕임은 언제나 급한 일부터: 뒤집기 대기 점을 먼저 뒤집는다
    for (var i = 0; i < st.pieces.length; i++) {
      if (st.pieces[i].phase === 'due') {
        this._selPid = st.pieces[i].pid;
        this._doFlip(st, st.pieces[i]);
        return;
      }
    }
    var p = this._selPiece(st);
    if (p && p.phase === 'restdue') {
      var m = L.meatById(p.meat);
      L.servePiece(st, p); L.save(this, st);
      L.speak(this, m.name + ' 냈습니다. 기록했습니다.');
      this._selPid = st.pieces.length ? st.pieces[0].pid : null;
      this._recompute(); this._draw(); return;
    }
    if (p) L.speak(this, p.pid + '번 아직 ' + this._remain(p) + '초 남았습니다.');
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
  onKeyDown(event) { this._handleKey(event, 'down'); },
  onKeyUp(event) { this._handleKey(event, 'up'); },
  _handleKey(event, phase) {
    var key = L.keyGate(this, event, phase);
    if (!key) { if (event && event.preventDefault) event.preventDefault(); return; }
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'ArrowDown') { event.preventDefault(); this._yawStep(1); return; }
    if (key === 'ArrowUp') { event.preventDefault(); this._yawStep(-1); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
};
</script>

<page>
  <view class="page">
    <canvas id="grillCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="primaryTap">뒤집기 확인</button><button class="btn" bindtap="earlyTap">일찍 뒤집기</button><button class="btn" bindtap="addTap">점 추가</button><button class="btn" bindtap="flipTap">빼기·레싱</button><button class="btn" bindtap="backTap">돌아가기</button>
    </view>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#000000;}
.btnrow{position:absolute;left:14px;top:304px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
</style>
