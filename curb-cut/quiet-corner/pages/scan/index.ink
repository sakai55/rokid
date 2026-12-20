<script def>
{
  "title": "找安静方向",
  "navigationBarTitleText": "找安静方向"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["markTap", "startTap", "nextTap", "backTap"];
const LABELS = ["标记最安静", "开始扫描", "换方向", "返回"];

// CC14 quiet-corner - scan page (compass sound-pressure ring).
// HONEST BOUNDARY: no microphone measures sound pressure. The wearer
// turns slowly in a circle; AbsoluteOrientationSensor yaw (guarded,
// try/catch) gives the relative direction, and the wearer nods when a
// direction FEELS quietest. The agent then shows only that direction plus
// one action sentence, and switches everything else off.
// Sensor missing: the evt line says so honestly and manual direction
// marking still works ("方向参考不可用，仍可用手动方向标记").
// Marked direction persists in wx storage 'quietCornerV1'.
const KEY = 'quietCornerV1';
const DIRS = ['北', '东北', '东', '东南', '南', '西南', '西', '西北'];

export default {
  data: { center: '', ring1: '', ring2: '', guide: '', evt: 'EVT: ready' },

  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    this._dir = 0; this._yaw = null; this._yaw0 = null; this._sensorOk = false; this._sensor = null; this._scanning = false;
    this._startSensor();
    if (!this._sensorOk) this.setData({ evt: 'EVT: sensor unavailable - 方向参考不可用，仍可用手动方向标记' });
    this._recompute();
  },
  onHide() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { quiet: null, spots: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; },

  _startSensor() {
    try {
      if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; }
      const s = new AbsoluteOrientationSensor({ frequency: 30 });
      const self = this;
      s.addEventListener('reading', function () {
        const q = s.quaternion; if (!q) return;
        const x = q[0], y = q[1], z = q[2], w = q[3];
        self._yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
        if (self._scanning && self._yaw0 !== null) {
          const deg = self._angDiff(self._yaw, self._yaw0) * 180 / Math.PI;
          self._dir = ((Math.round((deg + 360) / 45) % 8) + 8) % 8;
          self._recompute();
        }
      });
      s.addEventListener('error', function () {});
      s.start(); this._sensor = s; this._sensorOk = true;
    } catch (e) { this._sensorOk = false; }
  },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'scan', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const ring = function (list, cur) { return list.map(function (d, i) { return (i === cur ? '▶' + d : d); }).join('  '); };
    this.setData({
      center: DIRS[this._dir],
      ring1: ring(DIRS.slice(0, 4), this._dir < 4 ? this._dir : -1),
      ring2: ring(DIRS.slice(4, 8), this._dir >= 4 ? this._dir - 4 : -1),
      guide: this._scanning ? '慢慢转，感觉到最安静时点头标记' : (this._sensorOk ? '开始扫描以当前朝向为中心，换方向可手动标记' : '方向参考不可用，仍可用手动方向标记')
    });
  },
  startTap() {
    this._scanning = true;
    this._yaw0 = this._yaw;
    this._speak('开始扫描。慢慢转一圈，感觉到最安静的方向就点头。');
    this.setData({ evt: 'EVT: scanning started' });
    this._recompute();
  },
  markTap() {
    const dir = DIRS[this._dir];
    const st = this._load();
    st.quiet = { dir: dir, at: new Date().toISOString().slice(0, 16) };
    this._save(st);
    this._scanning = false;
    this._speak('往' + dir + '走，那边最安静。');
    this.setData({ evt: 'EVT: quiet marked - ' + dir });
    this._recompute();
  },
  nextTap() { this._dir = (this._dir + 1) % DIRS.length; this._recompute(); },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.markTap();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every action and is ignored, never executed.
  _key(event, phase) { var key = event.code || event.key; if (key === 'GlobalHook') return; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } },
};
</script>

<page>
  <view class="page">
    <text class="band">找安静方向</text>
    <text class="status">{{ guide }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">当前方向 {{ center }}</text>
    <text class="foot">{{ evt }} v1.1.0</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;padding:8px 14px;box-sizing:border-box;position:relative;}
.band{background-color:#0a2a12;color:#7dff9e;font-size:17px;font-weight:bold;padding:4px 10px;border:2px solid #40ff5e;border-radius:8px;text-align:center;}
.status{color:#7dff9e;font-size:11px;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;}
.cv{width:452px;height:252px;margin-top:2px;background-color:#000000;}
.info{color:#40ff5e;font-size:11px;margin-top:2px;text-align:center;white-space:nowrap;overflow:hidden;}
.foot{position:absolute;left:14px;top:334px;width:452px;color:rgba(64,255,94,0.6);font-family:monospace;font-size:9px;white-space:nowrap;overflow:hidden;}
</style>
