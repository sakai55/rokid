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
    this._meat = L.meatById(st.selMeat || 'samgyeop');
    var pf = st.prefs[this._meat.id];
    this._thick = pf ? pf.thick : 1;
    this._done = pf ? pf.done : 1;
    this._phase = 0;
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
  _yawStep(dir) { this._cycle(dir); },
  _cycle(dir) {
    if (this._phase === 0) this._thick = (this._thick + dir + 3) % 3;
    else this._done = (this._done + dir + 3) % 3;
    this._recompute(); this._draw();
  },
  _formula() {
    var ss = L.sideSeconds(this._meat, this._thick, this._done);
    var rs = L.restSeconds(this._meat, this._thick);
    return '면당 ' + this._meat.side + '초 × 두께 ' + L.THICKS[this._thick].f + ' × 익힘 ' + L.DONES[this._done].f +
      ' = ' + ss + '초 · ' + this._meat.sides + '면 · 레싱 ' + rs + '초';
  },
  _recompute() {
    var st = L.load(this);
    var pf = st.prefs[this._meat.id];
    var d = {};
    d.status = this._phase === 0 ? '1단계 두께 고르기 - 머리를 돌려 바꾸고 끄덕여 확정' : '2단계 익힘 정도 고르기 - 머리를 돌려 바꾸고 끄덕여 굽기 시작';
    d.info = this._meat.name + ' - ' + this._formula() + (pf ? ' - 지난번 ' + pf.uses + '번 굽기' : '');
    d.evt = 'EVT: setup ' + this._meat.id + ' phase ' + this._phase;
    if (this._sensorOk === false) d.evt += ' E7001';
    this._status = d.status; this._info = d.info; this._evt = d.evt;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('setupCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      L.chrome(ctx, '설정 - 두께와 익힘', this._status, this._info, this._evt);
      // 단계 표식: 두께 → 익힘, 지금 단계를 채운다
      for (var ph = 0; ph < 2; ph++) {
        var phx = 414 + ph * 34;
        ctx.beginPath(); ctx.arc(phx, 20, 9, 0, Math.PI * 2);
        if (ph === this._phase) { ctx.fillStyle = L.C_HI; ctx.fill(); }
        else { ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 1.4; ctx.stroke(); }
        L.textC(ctx, String(ph + 1), phx, 24, 'bold 10px sans-serif', ph === this._phase ? '#04140a' : L.C_DIM);
      }
      var centers = [90, 240, 390];
      var baseY = 232;
      var selIdx = this._phase === 0 ? this._thick : this._done;
      L.sightCone(ctx, centers[selIdx], this._phase === 0 ? baseY - [40, 74, 112][selIdx] / 2 : 146, 58, true, false);
      // 도마 받침선
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(24, baseY); ctx.lineTo(456, baseY); ctx.stroke();
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(24, baseY + 7); ctx.lineTo(456, baseY + 7); ctx.stroke();
      var i, cx, sel;
      if (this._phase === 0) {
        var hs = [40, 74, 112];
        for (i = 0; i < 3; i++) {
          cx = centers[i]; sel = (i === this._thick);
          var h = hs[i], w = 112;
          L.rr(ctx, cx - w / 2, baseY - h, w, h, 5);
          ctx.fillStyle = sel ? 'rgba(64,255,94,0.30)' : 'rgba(64,255,94,0.14)'; ctx.fill();
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = sel ? 2.4 : 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(125,255,158,0.8)'; ctx.lineWidth = 2.4;
          var layers = i + 2;
          for (var ly = 1; ly < layers; ly++) {
            var yy = baseY - h + (h / layers) * ly;
            ctx.beginPath(); ctx.moveTo(cx - w / 2 + 6, yy); ctx.lineTo(cx + w / 2 - 6, yy); ctx.stroke();
          }
          if (sel) {
            ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(cx + w / 2 + 14, baseY); ctx.lineTo(cx + w / 2 + 14, baseY - h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + w / 2 + 9, baseY - h + 7); ctx.lineTo(cx + w / 2 + 14, baseY - h); ctx.lineTo(cx + w / 2 + 19, baseY - h + 7); ctx.stroke();
          }
          L.textC(ctx, L.THICKS[i].name, cx, baseY + 26, 'bold 14px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '×' + L.THICKS[i].f, cx, baseY + 42, '11px sans-serif', L.C_DIM);
        }
        L.textC(ctx, '두께', 372, 24, 'bold 13px sans-serif', L.C_HI);
      } else {
        for (i = 0; i < 3; i++) {
          cx = centers[i]; sel = (i === this._done);
          ctx.beginPath(); ctx.ellipse(cx, 146, 62, 46, 0, 0, Math.PI * 2);
          ctx.fillStyle = sel ? 'rgba(64,255,94,0.26)' : 'rgba(64,255,94,0.13)'; ctx.fill();
          ctx.strokeStyle = sel ? L.C_HI : L.C_MD; ctx.lineWidth = sel ? 2.4 : 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(125,255,158,0.85)';
          if (i === 0) {
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(cx - 28, 146); ctx.lineTo(cx + 28, 146); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, 146, 15, 0, Math.PI * 2); ctx.stroke();
          } else if (i === 1) {
            ctx.lineWidth = 1.8;
            for (var a1 = 0; a1 < 5; a1++) {
              ctx.beginPath(); ctx.moveTo(cx - 36 + a1 * 17, 164); ctx.lineTo(cx - 24 + a1 * 17, 130); ctx.stroke();
            }
            ctx.beginPath(); ctx.ellipse(cx, 146, 62, 46, 0, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(125,255,158,0.6)'; ctx.lineWidth = 3; ctx.stroke();
          } else {
            ctx.lineWidth = 2;
            for (var a2 = 0; a2 < 7; a2++) {
              ctx.beginPath(); ctx.moveTo(cx - 45 + a2 * 15, 168); ctx.lineTo(cx - 32 + a2 * 15, 126); ctx.stroke();
              ctx.beginPath(); ctx.moveTo(cx - 32 + a2 * 15, 168); ctx.lineTo(cx - 45 + a2 * 15, 126); ctx.stroke();
            }
            ctx.fillStyle = L.C_HI;
            for (var t = 0; t < 10; t++) {
              var ang = t * Math.PI / 5 + 0.2;
              ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 62, 146 + Math.sin(ang) * 46, 2.2, 0, Math.PI * 2); ctx.fill();
            }
          }
          if (sel) {
            ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(cx, 146, 72, -0.5, Math.PI * 1.2); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, 146, 72, Math.PI * 1.4, Math.PI * 1.9); ctx.stroke();
          }
          L.textC(ctx, L.DONES[i].name, cx, baseY + 26, 'bold 14px sans-serif', sel ? L.C_HI : L.C_MD);
          L.textC(ctx, '×' + L.DONES[i].f, cx, baseY + 42, '11px sans-serif', L.C_DIM);
        }
        L.textC(ctx, '익힘', 372, 24, 'bold 13px sans-serif', L.C_HI);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() {
    if (this._phase === 0) { this._phase = 1; this._recompute(); this._draw(); return; }
    var st = L.load(this);
    var pf = st.prefs[this._meat.id] || { uses: 0 };
    pf.thick = this._thick; pf.done = this._done; pf.uses = (pf.uses || 0) + 1;
    st.prefs[this._meat.id] = pf;
    if (st.pieces.length >= 6) {
      L.save(this, st);
      L.speak(this, '불판이 가득 찼습니다.');
      this._info = '불판이 가득 찼습니다(6점). 먼저 굽던 점을 빼세요.';
      this.setData({ info: this._info });
      this._draw();
      return;
    }
    var p = L.addPiece(st, this._meat.id, this._thick, this._done);
    L.save(this, st);
    L.speak(this, this._meat.name + ' 올렸습니다. 면당 ' + p.sideSec + '초입니다.');
    L.nav(this, '/pages/grill/index');
  },
  prevOptTap() { this._cycle(-1); },
  nextOptTap() { this._cycle(1); },
  prevPhaseTap() {
    if (this._phase === 1) { this._phase = 0; this._recompute(); this._draw(); }
    else L.back(this);
  },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._handleKey(event, 'down'); },
  onKeyUp(event) { this._handleKey(event, 'up'); },
  _handleKey(event, phase) {
    var key = L.keyGate(this, event, phase);
    if (!key) { if (event && event.preventDefault) event.preventDefault(); return; }
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'ArrowDown') { event.preventDefault(); this._cycle(1); return; }
    if (key === 'ArrowUp') { event.preventDefault(); this._cycle(-1); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
};
</script>

<page>
  <view class="page">
    <canvas id="setupCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <button class="btn" bindtap="prevOptTap">항목 이전</button><button class="btn main" bindtap="primaryTap">확정</button><button class="btn" bindtap="nextOptTap">항목 다음</button><button class="btn" bindtap="prevPhaseTap">이전 단계</button><button class="btn" bindtap="backTap">돌아가기</button>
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
