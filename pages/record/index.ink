<script def>
{
  "title": "中药煎药守候",
  "navigationBarTitleText": "中药煎药守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// WA49 china-herbal-watch - record 出锅记录（灶边一排药碗：最近一碗最大、
// 还冒着余汽，往前依次变小变凉；无记录是倒扣的空碗）
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recompute() {
    var st = L.load(this);
    var recs = st.records || [];
    this._recs = recs;
    this.setData({
      status: '出锅记录 — 只有到时后确认出锅才记',
      info: '记录共 ' + recs.length + ' 条 · 每组中药出锅记一条',
      evt: 'EVT: record ' + recs.length + ' v' + L.VERSION
    });
  },
  _bowl(ctx, cx, rimY, w, steamAmt, phase, hot, herbIdx) {
    var rx = w / 2, depth = w * 0.42;
    if (steamAmt > 0) {
      L.steam(ctx, cx - w * 0.16, rimY - 4, depth * 1.15 * steamAmt + 10, w * 0.07, phase, 'rgba(125,255,158,0.65)', 1.8);
      L.steam(ctx, cx + w * 0.16, rimY - 4, depth * 0.9 * steamAmt + 8, w * 0.06, phase + 1.6, 'rgba(64,255,94,0.5)', 1.5);
    }
    ctx.beginPath();
    ctx.moveTo(cx - rx, rimY);
    ctx.bezierCurveTo(cx - rx * 0.92, rimY + depth * 0.95, cx - rx * 0.34, rimY + depth, cx, rimY + depth);
    ctx.bezierCurveTo(cx + rx * 0.34, rimY + depth, cx + rx * 0.92, rimY + depth * 0.95, cx + rx, rimY);
    ctx.closePath();
    ctx.fillStyle = hot ? 'rgba(64,255,94,0.22)' : 'rgba(64,255,94,0.10)';
    ctx.fill();
    ctx.strokeStyle = hot ? L.C_HI : L.C_MD; ctx.lineWidth = hot ? 2.6 : 1.8; ctx.stroke();
    // 碗中药液面
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.94, rimY + depth * 0.16);
    ctx.quadraticCurveTo(cx, rimY + depth * 0.3, cx + rx * 0.94, rimY + depth * 0.16);
    ctx.strokeStyle = hot ? L.C_HI : L.C_MD; ctx.lineWidth = 1.8; ctx.stroke();
    if (herbIdx >= 0) L.herbGlyph(ctx, herbIdx, cx, rimY + depth * 0.52, Math.min(15, w * 0.13), hot ? L.C_HI : L.C_DIM, 1.4);
    // 碗足
    L.line(ctx, cx - rx * 0.3, rimY + depth + 3, cx + rx * 0.3, rimY + depth + 3, 2.2, hot ? L.C_MD : L.C_DIM);
  },
  _draw() {
    var ctx = L.canvas(this, 'potCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var recs = this._recs || [];
    var shelfY = 188;
    L.stove(ctx, 8, 444, shelfY, true);
    if (!recs.length) {
      // 倒扣的空碗 + 冷灶
      var cx = 226, rimY = shelfY - 6, w = 150;
      ctx.beginPath();
      ctx.moveTo(cx - w / 2, rimY);
      ctx.bezierCurveTo(cx - w * 0.42, rimY - w * 0.42, cx + w * 0.42, rimY - w * 0.42, cx + w / 2, rimY);
      ctx.closePath();
      ctx.fillStyle = 'rgba(64,255,94,0.08)'; ctx.fill();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 16, rimY - w * 0.4 + 7); ctx.lineTo(cx + 16, rimY - w * 0.4 + 7);
      ctx.lineTo(cx + 11, rimY - w * 0.4 - 2); ctx.lineTo(cx - 11, rimY - w * 0.4 - 2);
      ctx.closePath();
      ctx.strokeStyle = L.C_MD; ctx.lineWidth = 2; ctx.stroke();
      L.pot(ctx, 62, shelfY - 52, 52, 36, { level: 0.9, lid: 0, fire: 0, steamAmt: 0, phase: 0, herb: -1, hot: false, bubbles: 0 });
      L.pot(ctx, 390, shelfY - 52, 52, 36, { level: 0.9, lid: 0, fire: 0, steamAmt: 0, phase: 0, herb: -1, hot: false, bubbles: 0 });
      L.textC(ctx, '还没有出锅记录', cx, 62, 'bold 19px sans-serif', L.C_HI);
      L.textC(ctx, '煎好一锅、到时点头确认，药碗就会摆上灶边', cx, 86, '12px sans-serif', L.C_MD);
      L.textC(ctx, '记录 0 条', cx, shelfY + 24, '13px sans-serif', L.C_DIM);
    } else {
      var show = Math.min(6, recs.length);
      for (var k = show - 1; k >= 0; k--) {
        var r = recs[recs.length - 1 - k];
        var hot = k === 0;
        var bx = 76 + k * 62 + (hot ? -8 : 14);
        var bw = hot ? 128 : 76 - k * 4;
        var brimY = shelfY - bw * 0.42 - 8 - (hot ? 6 : 0);
        var herbIdx = -1;
        for (var j = 0; j < L.ITEMS.length; j++) if (L.ITEMS[j][0] === r.item) herbIdx = j;
        this._bowl(ctx, bx, brimY, bw, hot ? 1 : Math.max(0, 0.55 - k * 0.14), 1 + k, hot, herbIdx);
        L.textC(ctx, r.item, bx, shelfY + 22, (hot ? 'bold 16px' : '12px') + ' sans-serif', hot ? L.C_HI : L.C_DIM);
        if (hot) L.textC(ctx, r.kind, bx, brimY - bw * 0.42 - 18, '12px sans-serif', L.C_DIM);
      }
      if (recs.length > 6) L.text(ctx, '共 ' + recs.length + ' 条，只画最近 6 碗', 10, 18, '11px sans-serif', L.C_DIM);
    }
    if (ctx.flush) ctx.flush();
  },
  primaryTap() { this._recompute(); this._draw(); },
  nextTap() { this._recompute(); this._draw(); },
  prevTap() { this._recompute(); this._draw(); },
  speakTap() { var st = L.load(this); L.speak(this, '记录共 ' + (st.records ? st.records.length : 0)); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};

</script>

<page>
  <view class="page">
    <text class="band">中药煎药守候 · 出锅记录</text>
    <text class="status">{{ status }}</text>
    <canvas id="potCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="backTap">返回</button>
      <button class="btn" bindtap="speakTap">播报</button>
    </view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{display:block;background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-bottom:5px double #40ff5e;border-radius:16px 16px 5px 5px;text-align:center;}
.status{display:block;color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:224px;margin-top:2px;background-color:#000000;}
.info{display:block;color:#40ff5e;font-size:12px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.btnrow{display:flex;flex-direction:row;margin-top:4px;}
.btn{flex:1;margin-right:6px;background-color:#0a2a12;color:#7dff9e;border:1px solid #40ff5e;border-top:4px solid #40ff5e;border-radius:15px 15px 5px 5px;font-size:13px;padding:5px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:#1d6b33;color:#7dff9e;font-weight:bold;}
.foot{display:block;position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
