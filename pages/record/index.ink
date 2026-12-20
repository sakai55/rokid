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
    this._recompute();
    this._draw();
    var self = this;
    L.startAlerts(this, function () { self._recompute(); self._draw(); });
  },
  onReady() { this._draw(); },
  onShow() { var self = this; L.startAlerts(this, function () { self._recompute(); self._draw(); }); this._recompute(); this._draw(); },
  onHide() { L.stopAlerts(this); },
  onUnload() { L.stopAlerts(this); },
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
    if (this._sensorOk === false) d.evt += ' E7001';
    this._status = d.status; this._info = d.info; this._evt = d.evt;
    this.setData(d);
  },
  _draw() {
    try {
      var ctx = wx.createCanvasContext('recCv');
      if (!ctx) { L.fail(this, 'E2002', 'canvas'); return; }
      L.chrome(ctx, '기록 · 지난 설정', this._status, this._info, this._evt);
      var st = L.load(this);
      var counts = this._counts(st);
      // 상차림 쟁반: 타원 쟁반 위에 종류별 tally (7종 전부, 두 줄)
      ctx.beginPath(); ctx.ellipse(240, 140, 222, 70, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(4,20,10,0.55)'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(240, 140, 204, 57, 0, 0, Math.PI * 2);
      ctx.strokeStyle = L.C_FAINT; ctx.lineWidth = 1; ctx.stroke();
      L.textC(ctx, '낸 상', 240, 98, 'bold 12px sans-serif', L.C_HI);
      var shown = 0;
      for (var j = 0; j < L.MEATS.length; j++) {
        var m = L.MEATS[j];
        var n = counts[m.id] || 0;
        if (!n) continue;
        var colX = shown % 2 === 0 ? 66 : 256;
        var y = 120 + Math.floor(shown / 2) * 26;
        L.drawMeat(ctx, m.id, colX + 14, y, 11, 1);
        ctx.fillStyle = L.C_MD; ctx.font = '12px sans-serif';
        ctx.fillText(m.name, colX + 34, y + 4);
        ctx.strokeStyle = L.C_HI; ctx.lineWidth = 2;
        var groups = Math.floor(n / 5), rem = n % 5, gx = colX + 92;
        for (var g = 0; g < groups && g < 2; g++) {
          for (var t1 = 0; t1 < 4; t1++) { ctx.beginPath(); ctx.moveTo(gx + t1 * 6, y - 7); ctx.lineTo(gx + t1 * 6, y + 7); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(gx - 3, y + 6); ctx.lineTo(gx + 24, y - 6); ctx.stroke();
          gx += 34;
        }
        for (var t2 = 0; t2 < rem && gx + t2 * 6 < colX + 160; t2++) { ctx.beginPath(); ctx.moveTo(gx + t2 * 6, y - 7); ctx.lineTo(gx + t2 * 6, y + 7); ctx.stroke(); }
        ctx.fillStyle = L.C_HI; ctx.font = 'bold 13px sans-serif';
        ctx.fillText(String(n), colX + 168, y + 4);
        shown++;
      }
      // 젓가락 두 짝
      ctx.strokeStyle = L.C_DIM; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(398, 84); ctx.lineTo(300, 150); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(412, 92); ctx.lineTo(312, 156); ctx.stroke();
      if (!shown) L.textC(ctx, '아직 낸 점이 없어요', 240, 146, '13px sans-serif', L.C_DIM);
      // 아래: 고기별 지난 설정 (7종 전부, 상자 없이 그림과 글자만)
      L.textC(ctx, '지난 설정', 48, 226, 'bold 12px sans-serif', L.C_HI);
      var chips = [];
      for (var k = 0; k < L.MEATS.length; k++) {
        var pf = st.prefs[L.MEATS[k].id];
        if (pf) chips.push({ m: L.MEATS[k], pf: pf });
      }
      if (!chips.length) L.textC(ctx, '아직 없어요', 130, 226, '11px sans-serif', L.C_DIM);
      for (var c = 0; c < chips.length && c < 7; c++) {
        var chx = 42 + c * 64;
        L.drawMeat(ctx, chips[c].m.id, chx, 246, 12, 0.5);
        L.textC(ctx, chips[c].m.name, chx, 266, '10px sans-serif', L.C_MD);
        L.textC(ctx, L.THICKS[chips[c].pf.thick].name + '·' + L.DONES[chips[c].pf.done].name, chx, 278, '9px sans-serif', L.C_DIM);
      }
      if (ctx.flush) ctx.flush();
    } catch (e) { L.fail(this, 'E2002', 'canvas draw'); }
  },
  primaryTap() { L.nav(this, '/pages/index/index'); },
  grillTap() { L.nav(this, '/pages/grill/index'); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._handleKey(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._handleKey(event, 'up');
  },
  _handleKey(event, phase) {
    var key = L.keyGate(this, event, phase);
    if (!key) { if (event && event.preventDefault) event.preventDefault(); return; }
    if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; }
    if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; }
  },
};
</script>

<page>
  <view class="page">
    <canvas id="recCv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow">
      <view class="btn main">새 판 시작</view><view class="btn">불판</view><view class="btn">돌아가기</view>
    </view>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#000000;}
.btnrow{position:absolute;left:14px;top:304px;width:452px;display:flex;flex-direction:row;}
.btn{display:block;flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
</style>
