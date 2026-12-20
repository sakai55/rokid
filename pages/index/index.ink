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
    var st = L.load(this);
    this._sel = Math.min(st.sel || 0, 7);
    L.attachYaw(this);
    this._recompute();
    this._draw();
    var self = this;
    L.startAlerts(this, function () { self._recompute(); self._draw(); });
  },
  onReady() { this._draw(); },
  onShow() { var self = this; L.startAlerts(this, function () { self._recompute(); self._draw(); }); this._recompute(); this._draw(); },
  onHide() { L.stopAlerts(this); },
  onUnload() { L.stopAlerts(this); },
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
    if (this._sensorOk === false) d.evt += ' E7001';
    this._status = d.status; this._info = d.info; this._evt = d.evt;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('atlasCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      L.chrome(ctx, '삼겹살 정밀 굽기 - 도감', this._status, this._info, this._evt);
      var cols = [66, 182, 298, 414], rows = [104, 204];
      var selX = cols[this._sel % 4], selY = rows[Math.floor(this._sel / 4)];
      L.sightCone(ctx, selX, selY, 44, true, false);
      for (var i = 0; i < 8; i++) {
        var cx = cols[i % 4], cy = rows[Math.floor(i / 4)];
        var sel = (i === this._sel);
        if (sel) {
          ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, 44, -0.4, Math.PI * 1.25); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, 44, Math.PI * 1.45, Math.PI * 1.9); ctx.stroke();
        }
        if (i < 7) {
          var m = L.MEATS[i];
          L.drawMeat(ctx, m.id, cx, cy, sel ? 32 : 27, 0.35);
          L.textC(ctx, m.name, cx, cy + 56, 'bold 13px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, m.side + '초 · ' + m.sides + '면', cx, cy + 70, '10px sans-serif', L.C_DIM);
        } else {
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.stroke();
          var st2 = L.load(this);
          ctx.fillStyle = L.C_HI;
          for (var q = 0; q < st2.pieces.length && q < 6; q++) {
            var a = q * Math.PI / 3 + 0.5;
            ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17, 3, 0, Math.PI * 2); ctx.fill();
          }
          L.textC(ctx, '불판 ' + st2.pieces.length + '점', cx, cy + 56, 'bold 13px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '굽는 중 보기', cx, cy + 70, '10px sans-serif', L.C_DIM);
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
    <canvas id="atlasCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn" bindtap="prevTap">이전</button><button class="btn main" bindtap="primaryTap">고르기</button><button class="btn" bindtap="nextTap">다음</button><button class="btn" bindtap="grillTap">불판</button><button class="btn" bindtap="recordTap">기록</button>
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
