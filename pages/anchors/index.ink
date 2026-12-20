<script def>
{
  "title": "锚点落点",
  "navigationBarTitleText": "锚点落点"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';

// CC12 anchors: drop a breadcrumb anchor with a nod at each turn or
// landmark. The anchor stores its sequence number, the current relative
// yaw from AbsoluteOrientationSensor when available, and the time.
// Sensor absent -> the anchor is still stored with yawDeg null and the
// page says so honestly; the guide then falls back to pure order.
// No map, no geolocation API is used.
const KEY = 'retraceStepsV1';

export default {
  data: { sensor: '', status: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', evt: '记录: 准备完成' },

  onReady() { this._draw(); },
  onLoad() { this._focus = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._yaw = null; this._sensorOk = false; this._sensor = null; this._idx = 0;
    this._startSensor();
    this._recompute();
  },
  onHide() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { anchors: [], guides: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _time() { const d = new Date(); const p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); },
  _startSensor() {
    try {
      if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; }
      const s = new AbsoluteOrientationSensor({ frequency: 20 });
      const self = this;
      s.addEventListener('reading', function () {
        const q = s.quaternion; if (!q) return;
        const x = q[0], y = q[1], z = q[2], w = q[3];
        const yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
        self._yaw = Math.round(yaw * 180 / Math.PI);
        self._recompute();
      });
      s.addEventListener('error', function () {});
      s.start(); this._sensor = s; this._sensorOk = true;
    } catch (e) { this._sensorOk = false; }
  },
  _recompute() {
    const st = this._load();
    const anchors = st.anchors || [];
    const shown = anchors.slice(-6);
    const rows = shown.map(function (a, k) {
      const gi = anchors.length - shown.length + k;
      const yawTxt = (a.yawDeg !== null && a.yawDeg !== undefined) ? ('朝向约' + a.yawDeg + '°') : '朝向未记录';
      return (gi === this._idx ? '▶ ' : '　') + '● 锚点' + (gi + 1) + ' · ' + yawTxt + ' · ' + a.at;
    }.bind(this));
    while (rows.length < 6) rows.push('');
    if (anchors.length && this._idx >= anchors.length) this._idx = anchors.length - 1;
    this.setData({
      sensor: this._sensorOk ? '方向参考可用（当前朝向约' + (this._yaw === null ? '—' : this._yaw) + '°）' : '方向参考不可用，仍可用手动顺序引导',
      status: '已落锚点 ' + anchors.length + ' 个（只显示最近 6 个）',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3], r4: rows[4], r5: rows[5],
      detail: anchors.length ? '当前查看: 锚点' + (this._idx + 1) + ' · 点头或确定键在当前位置再落一个点。' : '还没有锚点：走到转弯/地标处，点头落第一个点。',
      evt: '记录: 锚点' + anchors.length + '个'
    }); this._draw();
  },
  dropTap() {
    const st = this._load();
    if (!st.anchors) st.anchors = [];
    const yawDeg = this._sensorOk ? this._yaw : null;
    st.anchors.push({ n: st.anchors.length + 1, yawDeg: yawDeg, at: this._time(), date: new Date().toISOString().slice(0, 10) });
    this._save(st);
    this._idx = st.anchors.length - 1;
    this._speak('锚点' + st.anchors.length + '已落下。');
    this.setData({ evt: '记录: 落点 锚点' + st.anchors.length });
    this._recompute();
  },
  delTap() {
    const st = this._load();
    if (!st.anchors || !st.anchors.length) { this.setData({ evt: '记录: 没有可删的锚点' }); return; }
    st.anchors.pop();
    this._save(st);
    if (this._idx >= st.anchors.length) this._idx = Math.max(0, st.anchors.length - 1);
    this.setData({ evt: '记录: 删除上一点，剩余' + st.anchors.length + '个' });
    this._recompute();
  },
  nextTap() { const st = this._load(); const n = (st.anchors || []).length; if (!n) return; this._idx = (this._idx + 1) % n; this._recompute(); },
  prevTap() { const st = this._load(); const n = (st.anchors || []).length; if (!n) return; this._idx = (this._idx + n - 1) % n; this._recompute(); },
  guideTap() { try { wx.navigateTo({ url: '/pages/guide/index' }); } catch (e) {} },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  _draw() { var ctx = L.canvas(this, 'cv'); if (ctx) L.drawScene(ctx, 'anchors', this); },
  _swipe(dir) { if (dir > 0) this.nextTap(); else this.prevTap(); },
  _enter() { this.dropTap(); },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.dropTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) { if (event && typeof event.preventDefault === 'function') event.preventDefault(); this._key(event, 'up'); },
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._enter(); return; } if (key === 'ArrowUp') { this._swipe(-1); return; } if (key === 'ArrowDown') { this._swipe(1); return; } if (key === 'Backspace') { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <canvas id="cv" width="480" height="352" class="cv"></canvas>
    <view class="btnrow"><view class="btn main" bindtap="dropTap">点头落点</view><view class="btn" bindtap="delTap">删除上一点</view><view class="btn" bindtap="guideTap">开始返回</view><view class="btn" bindtap="backTap">返回</view></view>
    <text class="foot">{{ evt }}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#020d05;position:relative;box-sizing:border-box;}
.cv{position:absolute;left:0;top:0;width:480px;height:352px;background-color:#020d05;}
.btnrow{position:absolute;left:14px;top:312px;width:452px;display:flex;flex-direction:row;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:12px;padding:6px 0;text-align:center;}
.btnrow .btn:last-child{margin-right:0;}
.btn.main{background-color:rgba(29,107,51,0.92);font-weight:bold;border-color:#40ff5e;}
.foot{position:absolute;left:14px;top:340px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
