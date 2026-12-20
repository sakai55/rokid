<script def>
{
  "title": "中药煎药守候",
  "navigationBarTitleText": "中药煎药守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// WA49 china-herbal-watch - index 选药（灶台长卷：六口砂锅沿灶面排开，
// 选中那口升起、半掀盖、点火初沸，其余冷锅盖严）
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._recompute(); this._draw(); },
  onShow() { this._recompute(); this._draw(); },
  onReady() { this._draw(); },
  _recompute() {
    var st = L.load(this);
    var timers = st.timers || {};
    var now = Date.now();
    this.setData({
      status: '双手忙，看向一锅中药 — 滑动换锅，点头开始守候',
      info: L.ITEMS[this._idx][0] + ' · 预设 ' + L.ITEMS[this._idx][1] + ' 秒（' + Math.round(L.ITEMS[this._idx][1] / 60) + ' 分）· ' + L.stateText(timers[String(this._idx)], now),
      evt: 'EVT: ' + L.ITEMS[this._idx][0] + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'potCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var st = L.load(this);
    var timers = st.timers || {};
    var now = Date.now();
    var benchY = 196;
    L.stove(ctx, 8, 444, benchY, true);
    // 灶口火光只在选中锅下
    var order = [0, 1, 2, 3, 4, 5];
    var self = this;
    order.sort(function (a, b) { return (a === self._idx ? 1 : 0) - (b === self._idx ? 1 : 0); });
    for (var k = 0; k < 6; k++) {
      var i = order[k];
      var hot = i === this._idx;
      var cx = 56 + i * 68;
      var arc = Math.sin(i / 5 * Math.PI) * 10;
      var w = hot ? 84 : 56;
      var h = hot ? 62 : 40;
      var rimY = benchY - 26 - h - arc + (hot ? -16 : 0);
      var sg = L.stageOf(timers[String(i)], now);
      if (!hot) { sg = { level: sg.level, lid: sg.lid, fire: sg.fire * 0.7, steamAmt: sg.steamAmt * 0.7, bubbles: 0 }; }
      else if (sg.state === 'idle') { sg = { level: 0.9, lid: 1, fire: 0.55, steamAmt: 0.35, bubbles: 4 }; }
      L.pot(ctx, cx, rimY, w, h, {
        level: sg.level, lid: sg.lid, fire: sg.fire, steamAmt: sg.steamAmt,
        phase: 1.2 + i, herb: i, hot: hot, bubbles: sg.bubbles
      });
      L.textC(ctx, L.ITEMS[i][0], cx, benchY + 20, (hot ? 'bold 16px' : '13px') + ' sans-serif', hot ? L.C_HI : L.C_MD);
      if (hot) L.textC(ctx, Math.round(L.ITEMS[i][1] / 60) + ' 分', cx, rimY - h * 0.36 - 42, 'bold 15px sans-serif', L.C_HI);
    }
    if (ctx.flush) ctx.flush();
  },
  nextTap() { this._idx = (this._idx + 1) % L.ITEMS.length; this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + L.ITEMS.length - 1) % L.ITEMS.length; this._recompute(); this._draw(); },
  primaryTap() { this.openTap(); },
  openTap() { var st = L.load(this); st.selected = this._idx; L.save(this, st); L.nav(this, '/pages/watch/index'); },
  recordTap() { L.nav(this, '/pages/record/index'); },
  speakTap() { L.speak(this, L.ITEMS[this._idx][0]); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};

</script>

<page>
  <view class="page">
    <text class="band">中药煎药守候 · 选药</text>
    <text class="status">{{ status }}</text>
    <canvas id="potCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="openTap">开始守候</button>
      <button class="btn" bindtap="nextTap">下一个</button>
      <button class="btn" bindtap="recordTap">看记录</button>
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
