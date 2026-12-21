<script def>
{
  "title": "Seoul Transfer",
  "navigationBarTitleText": "Seoul Transfer"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["lockTap", "nextTap", "backTap"];
const LABELS = ["방향 잠금", "다음 역", "뒤로"];

// KR16 transfer: confirm the platform direction at one of 8 stations.
// ArrowUp/ArrowDown moves between stations, Enter (or nod) locks the
// direction verdict and saves it. Head yaw comes from
// AbsoluteOrientationSensor vs the centre calibrated at page load;
// sensor absent -> the note sentence is still shown and Enter still locks,
// and the evt line says so honestly.
const KEY = 'seoulTransferV1';
const STATIONS = [
  { name: '서울역', lines: '1호선 · 4호선 · 공항철도', dir: '공항철도 타는 곳은 지하 2층 왼쪽 승강장입니다' },
  { name: '시청', lines: '1호선 · 2호선', dir: '2호선 외선순환 방향 승강장으로 가세요' },
  { name: '종로3가', lines: '1호선 · 3호선 · 5호선', dir: '5호선 타는 곳은 지하 3층입니다' },
  { name: '동대문역사문화공원', lines: '2호선 · 4호선 · 5호선', dir: '4호선 타는 곳은 가장 깊은 층입니다' },
  { name: '강남', lines: '2호선 · 신분당선', dir: '신분당선 타는 곳은 지하 4층입니다' },
  { name: '잠실', lines: '2호선 · 8호선', dir: '8호선 타는 곳은 2호선 승강장 끝쪽입니다' },
  { name: '홍대입구', lines: '2호선 · 공항철도 · 경의중앙선', dir: '공항철도 타는 곳은 지하 3층입니다' },
  { name: '고속터미널', lines: '3호선 · 7호선 · 9호선', dir: '9호선 급행 타는 곳은 가운데 승강장입니다' }
];

export default {
  data: { station: '', lines: '', dir: '', verdict: '', sensor: '', evt: 'EVT: ready' },

  onLoad() {
    this._idx = 0; this._yaw = null; this._yaw0 = null; this._zone = 'C'; this._sensorOk = false; this._sensor = null; this._locked = '';
    try { this.enableWorldAwareness(); } catch (e) {}
    this._startSensor();
    this._recompute();
  },
  onHide() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { transfers: [], lastTrainDone: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _time() { const d = new Date(); const p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getHours()) + ':' + p(d.getMinutes()); },

  _startSensor() {
    try {
      if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; }
      const s = new AbsoluteOrientationSensor({ frequency: 30 });
      const self = this;
      s.addEventListener('reading', function () {
        const q = s.quaternion; if (!q) return;
        const x = q[0], y = q[1], z = q[2], w = q[3];
        self._yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
        if (self._yaw0 === null) self._yaw0 = self._yaw;
        self._zoneTick();
      });
      s.addEventListener('error', function () {});
      s.start(); this._sensor = s; this._sensorOk = true;
    } catch (e) { this._sensorOk = false; }
  },
  _angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; },
  _zoneTick() {
    if (this._yaw === null || this._yaw0 === null) return;
    const dy = this._angDiff(this._yaw, this._yaw0);
    let z = 'C';
    if (dy <= -0.35) z = 'L'; else if (dy >= 0.35) z = 'R';
    if (z !== this._zone) { this._zone = z; this._recompute(); }
  },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'transfer', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const s = STATIONS[this._idx];
    const zoneText = this._zone === 'L' ? '◀ 왼쪽을 보고 있습니다' : (this._zone === 'R' ? '오른쪽을 보고 있습니다 ▶' : '정면을 보고 있습니다');
    this.setData({
      station: (this._idx + 1) + ' / 8 · ' + s.name,
      lines: s.lines,
      dir: s.dir,
      verdict: this._locked || zoneText,
      sensor: this._sensorOk ? '머리 방향 감지기 사용 중' : '감지기 없음 · 확인 키로 방향을 잠글 수 있습니다'
    });
  },
  _lock() {
    const s = STATIONS[this._idx];
    const side = this._zone === 'L' ? '왼쪽' : (this._zone === 'R' ? '오른쪽' : '정면');
    const st = this._load();
    st.transfers.push({ station: s.name, side: side, at: this._time() });
    this._save(st);
    this._locked = '잠금 완료: ' + s.name + ' · ' + side + ' 방향 · ' + this._time();
    this._speak(s.name + '역, ' + side + ' 방향으로 확인했습니다. ' + s.dir);
    this.setData({ evt: 'EVT: locked - ' + s.name + ' ' + side });
    this._recompute();
  },
  lockTap() { this._lock(); },
  nextTap() { this._idx = (this._idx + 1) % STATIONS.length; this._locked = ''; this._recompute(); },
  prevTap() { this._idx = (this._idx + STATIONS.length - 1) % STATIONS.length; this._locked = ''; this._recompute(); },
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
    if (g === 'nod') this._lock();
  },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix and is ignored outright; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};
</script>

<page>
  <view class="page">
    <text class="band">Seoul Transfer</text>
    <text class="status">{{ station }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ dir }}</text>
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
