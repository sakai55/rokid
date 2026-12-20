<script def>
{
  "title": "삼겹살 정밀 굽기",
  "navigationBarTitleText": "삼겹살 정밀 굽기"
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
    var st = L.load(this);
    var evs = L.syncPieces(st, Date.now());
    L.speakEvents(this, evs);
    if (evs.length) L.save(this, st);
    this._recompute();
    this._draw();
  },
  _yawStep(dir) {
    var st = L.load(this);
    var items = this._items(st);
    if (!items.length) return;
    this._focus = (this._focus + dir + items.length) % items.length;
    this._recompute(); this._draw();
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
    if (this._sensorOk === false) d.evt += ' E7001';
    this._status = d.status; this._info = d.info; this._evt = d.evt;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('flipCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      L.chrome(ctx, '뒤집기 · 레싱', this._status, this._info, this._evt);
      var st = L.load(this);
      var now = Date.now();
      var cur = this._cur(st);
      // 왼쪽 무대: 석쇠 동심원 위에 지금 대상인 점을 크게
      if (cur) L.sightCone(ctx, 138, 162, 66, cur.phase === 'due');
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1.2;
      for (var ring = 1; ring <= 3; ring++) {
        ctx.beginPath(); ctx.arc(138, 162, ring * 30, 0, Math.PI * 2); ctx.stroke();
      }
      for (var b = 0; b < 12; b++) {
        var ba = b * Math.PI / 6;
        ctx.beginPath();
        ctx.moveTo(138 + Math.cos(ba) * 12, 162 + Math.sin(ba) * 12);
        ctx.lineTo(138 + Math.cos(ba) * 88, 162 + Math.sin(ba) * 88);
        ctx.stroke();
      }
      if (cur) {
        var cm = L.meatById(cur.meat);
        L.textC(ctx, cur.pid + '번 ' + cm.name, 138, 66, 'bold 15px sans-serif', L.C_HI);
        L.drawMeat(ctx, cur.meat, 138, 162, 56, 1);
        if (cur.phase === 'due') L.sizzle(ctx, 138, 162, 66, 10);
        L.badge(ctx, 138 - 58, 162 - 58, cur.pid);
        L.sidePips(ctx, 138, 240, cur.sides, cur.phase === 'cook' ? cur.side - 1 : cur.side);
        if (cur.phase === 'due') L.textC(ctx, cur.side + '면 다 구워짐 - 뒤집으세요', 138, 266, 'bold 13px sans-serif', L.C_HI);
        else if (cur.phase === 'restdue') L.textC(ctx, '레싱 끝 - 빼세요', 138, 266, 'bold 13px sans-serif', L.C_HI);
        else L.textC(ctx, '레싱 중 ' + this._remain(cur) + '초', 138, 266, 'bold 13px sans-serif', L.C_MD);
      } else {
        L.textC(ctx, '대기 없음', 138, 156, 'bold 15px sans-serif', L.C_DIM);
        L.textC(ctx, '불판에서 굽는 중', 138, 180, '11px sans-serif', L.C_DIM);
      }
      // 오른쪽 도마: 판자 결 위에 레싱 중인 점들 (최대 6점)
      var bx = 268, bw = 196;
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, 62); ctx.lineTo(bx + bw, 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, 278); ctx.lineTo(bx + bw, 278); ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      for (var ln = 1; ln < 6; ln++) {
        var gy = 62 + ln * 36;
        ctx.beginPath(); ctx.moveTo(bx + 6, gy);
        ctx.quadraticCurveTo(bx + bw / 2, gy + (ln % 2 ? 5 : -5), bx + bw - 6, gy);
        ctx.stroke();
      }
      // 도마 손잡이 구멍
      ctx.beginPath(); ctx.arc(bx + bw - 18, 80, 7, 0, Math.PI * 2); ctx.stroke();
      L.textC(ctx, '레싱 도마', bx + bw / 2, 56, 'bold 12px sans-serif', L.C_MD);
      var rests = [];
      for (var i = 0; i < st.pieces.length; i++) {
        if (st.pieces[i].phase === 'rest' || st.pieces[i].phase === 'restdue') rests.push(st.pieces[i]);
      }
      if (!rests.length) L.textC(ctx, '비어 있음', bx + bw / 2, 176, '12px sans-serif', L.C_DIM);
      for (var r = 0; r < rests.length && r < 6; r++) {
        var rp = rests[r];
        var rx = bx + 36, ry = 88 + r * 36;
        var frac = rp.phase === 'restdue' ? 1 : Math.min(1, (now - rp.t0) / (rp.restSec * 1000));
        L.progArc(ctx, rx, ry, 15, frac);
        L.drawMeat(ctx, rp.meat, rx, ry, 10, 1);
        L.badge(ctx, rx - 14, ry - 14, rp.pid);
        var rm = L.meatById(rp.meat);
        ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
        ctx.fillText(rm.name, bx + 62, ry + 1);
        ctx.fillStyle = rp.phase === 'restdue' ? L.C_HI : L.C_DIM; ctx.font = '11px sans-serif';
        ctx.fillText(rp.phase === 'restdue' ? '빼기 가능' : this._remain(rp) + '초 남음', bx + 62, ry + 15);
        if (cur && cur.pid === rp.pid) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(rx, ry, 20, 0, Math.PI * 2); ctx.stroke();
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
    <canvas id="flipCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn main" bindtap="primaryTap">실행</button><button class="btn" bindtap="cycleTap">다음 대상</button><button class="btn" bindtap="grillTap">불판</button><button class="btn" bindtap="recordTap">기록</button><button class="btn" bindtap="backTap">돌아가기</button>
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
