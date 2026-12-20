<script def>
{
  "title": "中药煎药守候",
  "navigationBarTitleText": "中药煎药守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// WA49 china-herbal-watch - watch 守候（大砂锅剖面：水位=剩余时间，
// 火苗/蒸汽=煎煮阶段，到时蒸汽顶盖；两侧小锅是其余五味的状态）
export default {
  data: { status: '', info: '', evt: 'EVT: ready' },
  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    this._idx = 0;
    var sel = L.load(this);
    if (typeof sel.selected === 'number') this._idx = sel.selected;
    this._armed = true;
    this._phase = 0;
    this._startSensor();
    var self = this;
    this._timer = setInterval(function () { self._tick(); }, 500);
    this._recompute(); this._draw();
  },
  onShow() {
    if (!this._timer) { var self = this; this._timer = setInterval(function () { self._tick(); }, 500); }
    this._recompute(); this._draw();
  },
  onHide() { if (this._timer) { clearInterval(this._timer); this._timer = null; } },
  onUnload() { if (this._timer) { clearInterval(this._timer); this._timer = null; } },
  onReady() { this._draw(); },
  _tick() { this._phase += 0.5; this._recompute(); this._draw(); },
  _startSensor() { try { if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; } var s = new AbsoluteOrientationSensor({ frequency: 30 }); var self = this; s.addEventListener('reading', function () { var q = s.quaternion; if (!q) return; var yaw = Math.atan2(2 * (q[3] * q[2] + q[0] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); self._onYaw(yaw); }); s.addEventListener('error', function () { self._sensorOk = false; L.fail(self, 'E7001', 'sensor error'); }); s.start(); this._sensor = s; this._sensorOk = true; } catch (e) { this._sensorOk = false; L.fail(this, 'E7001', 'sensor'); } },
  _onYaw(yaw) { if (Math.abs(yaw) < 0.15) { this._armed = true; } else if (this._armed && yaw < -0.35) { this._idx = (this._idx + L.ITEMS.length - 1) % L.ITEMS.length; this._armed = false; } else if (this._armed && yaw > 0.35) { this._idx = (this._idx + 1) % L.ITEMS.length; this._armed = false; } this._recompute(); this._draw(); },
  _recompute() {
    var st = L.load(this);
    var timers = st.timers || {};
    var now = Date.now();
    var changed = false;
    for (var k in timers) {
      var t = timers[k];
      if (!t.reminded && now - t.startAt >= t.secs * 1000) {
        t.reminded = true; changed = true;
        L.speak(this, L.ITEMS[Number(k)][0] + '可以出锅了。');
      }
    }
    if (changed) L.save(this, st);
    this._st = st;
    var cur = timers[String(this._idx)];
    var sg = L.stageOf(cur, now);
    var stageWord = sg.state === 'idle' ? '冷锅待点火 — 点头登记计时' : (sg.state === 'due' ? '蒸汽顶盖 — 可以出锅，点头确认' : '煎煮中 — 水位即剩余时间');
    this.setData({
      status: '看向锅位，点头登记计时，到时提醒出锅',
      info: L.ITEMS[this._idx][0] + ' · ' + L.stateText(cur, now) + ' · ' + stageWord,
      evt: 'EVT: watch ' + this._idx + ' v' + L.VERSION
    });
  },
  _draw() {
    var ctx = L.canvas(this, 'potCv'); if (!ctx) return;
    ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, 452, 224);
    var st = this._st || L.load(this);
    var timers = st.timers || {};
    var now = Date.now();
    var phase = this._phase || 0;
    // 两侧小锅：六味全在灶上，选中那味同时放大在中央
    var slots = [[52, 42], [52, 106], [52, 170], [400, 42], [400, 106], [400, 170]];
    for (var i = 0; i < 6; i++) {
      var sg = L.stageOf(timers[String(i)], now);
      var hot = i === this._idx;
      L.pot(ctx, slots[i][0], slots[i][1] - 14, 44, 27, {
        level: sg.level, lid: sg.lid, fire: sg.fire * 0.8, steamAmt: sg.steamAmt * 0.8,
        phase: phase + i * 1.1, herb: -1, hot: hot, bubbles: 0
      });
      L.textC(ctx, L.ITEMS[i][0], slots[i][0], slots[i][1] + 24, (hot ? 'bold 13px' : '12px') + ' sans-serif', hot ? L.C_HI : L.C_MD);
      if (sg.state !== 'idle') {
        L.textC(ctx, sg.state === 'due' ? '到时' : Math.ceil(sg.left / 60) + '分', slots[i][0], slots[i][1] + 37, '10px sans-serif', sg.state === 'due' ? L.C_HI : L.C_DIM);
      }
    }
    // 中央大锅剖面
    var cur = L.stageOf(timers[String(this._idx)], now);
    L.stove(ctx, 120, 332, 202, true);
    L.pot(ctx, 226, 96, 196, 82, {
      level: cur.level, lid: cur.lid, fire: cur.fire, steamAmt: cur.steamAmt,
      phase: phase, herb: this._idx, hot: true, bubbles: cur.bubbles
    });
    L.tag(ctx, 358, 100, L.ITEMS[this._idx][0], true);
    // 水位刻线：液面旁标注剩余
    if (cur.state === 'brew') {
      var liqY = 96 + 82 * (1 - cur.level * 0.86);
      L.line(ctx, 130, liqY, 226 - 92, liqY, 2, L.C_HI);
      ctx.fillStyle = 'rgba(4,20,10,0.78)'; ctx.fillRect(176, liqY + 5, 100, 19);
      L.textC(ctx, '还剩 ' + cur.left + ' 秒', 226, liqY + 19, 'bold 13px sans-serif', L.C_HI);
    } else if (cur.state === 'due') {
      L.textC(ctx, '可以出锅', 226, 30, 'bold 24px sans-serif', L.C_HI);
    } else {
      L.textC(ctx, '点头点火登记', 226, 28, 'bold 17px sans-serif', L.C_DIM);
      L.textC(ctx, '预设 ' + L.ITEMS[this._idx][1] + ' 秒', 226, 46, '12px sans-serif', L.C_DIM);
    }
    L.textC(ctx, '左转上一种 · 右转下一种 · 回中再切', 226, 219, '10px sans-serif', L.C_DIM);
    if (ctx.flush) ctx.flush();
  },
  primaryTap() { var st = L.load(this); if (!st.timers) st.timers = {}; var t = st.timers[String(this._idx)]; if (!t) { st.timers[String(this._idx)] = { item: L.ITEMS[this._idx][0], secs: L.ITEMS[this._idx][1], startAt: Date.now(), reminded: false }; L.save(this, st); L.speak(this, L.ITEMS[this._idx][0] + '开始计时，' + L.ITEMS[this._idx][1] + '秒。'); } else if (Date.now() - t.startAt >= t.secs * 1000) { if (!st.records) st.records = []; st.records.push({ kind: '中药出锅', item: L.ITEMS[this._idx][0], at: new Date().toISOString() }); delete st.timers[String(this._idx)]; L.save(this, st); L.speak(this, L.ITEMS[this._idx][0] + '已出锅，记录好了。'); } else { var left = t.secs - Math.floor((Date.now() - t.startAt) / 1000); L.speak(this, L.ITEMS[this._idx][0] + '还剩' + left + '秒，不记录。'); } this._recompute(); this._draw(); },
  nextTap() { this._idx = (this._idx + 1) % L.ITEMS.length; this._recompute(); this._draw(); },
  prevTap() { this._idx = (this._idx + L.ITEMS.length - 1) % L.ITEMS.length; this._recompute(); this._draw(); },
  speakTap() { var st = L.load(this); L.speak(this, L.ITEMS[this._idx][0] + ' ' + L.stateText((st.timers || {})[String(this._idx)], Date.now())); },
  backTap() { L.back(this); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { var key = event.key; if (key === 'Enter' || key === 'GlobalHook') { event.preventDefault(); this.primaryTap(); return; } if (key === 'ArrowUp') { event.preventDefault(); this.prevTap(); return; } if (key === 'ArrowDown') { event.preventDefault(); this.nextTap(); return; } if (key === 'Backspace') { event.preventDefault(); this.backTap(); return; } },
  onKeyUp(event) { if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(event.key) >= 0) event.preventDefault(); }
};

</script>

<page>
  <view class="page">
    <text class="band">中药煎药守候 · 守候</text>
    <text class="status">{{ status }}</text>
    <canvas id="potCv" width="452" height="224" class="cv"></canvas>
    <text class="info">{{ info }}</text>
    <view class="btnrow">
      <button class="btn main" bindtap="primaryTap">登记计时</button>
      <button class="btn" bindtap="nextTap">下一个</button>
      <button class="btn" bindtap="backTap">返回</button>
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
