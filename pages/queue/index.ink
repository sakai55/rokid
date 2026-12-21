<script def>
{
  "title": "並び確認",
  "navigationBarTitleText": "並び確認"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["mainTap", "nextTap", "arrivalTap", "backTap"];
const LABELS = ["決定・確定", "次へ", "到着守候", "戻る"];


// JP24 home-narabi - queue check (two phases).
// Phase A: pick one of six Yamanote stations (ArrowUp/ArrowDown cycles,
// Enter confirms). Phase B: confirm the queue side - head yaw from
// AbsoluteOrientationSensor (left/right beyond ~20 deg) moves the choice,
// ArrowUp/ArrowDown also cycles it, Enter or nod locks it: TTS announces
// e.g. "左側の列です。ドアは3号車・前寄りです" and the choice is saved to
// wx storage 'homeNarabiV1' for the arrival page. Sensor absent -> keys
// only, said honestly. Segmented motion only: turn, then return to centre.
const KEY = 'homeNarabiV1';
const STATIONS = [
  { name: '新宿', side: '左側', door: '3号車・前寄り' },
  { name: '渋谷', side: '右側', door: '5号車・中央' },
  { name: '池袋', side: '左側', door: '2号車・後寄り' },
  { name: '東京', side: '右側', door: '7号車・中央' },
  { name: '品川', side: '左側', door: '4号車・前寄り' },
  { name: '上野', side: '右側', door: '6号車・後寄り' }
];
const SIDES = ['左側の列', '右側の列'];

export default {
  data: { status: '', big: '', info: '', guide: '', evt: 'EVT: ready' },

  onLoad() {
    try { this.enableWorldAwareness(); } catch (e) {}
    this._phase = 'A'; this._stIdx = 0; this._side = 0; this._locked = false;
    this._yaw = null; this._yaw0 = null; this._zone = 'C'; this._sensorOk = false; this._sensor = null;
    const st = this._load();
    if (typeof st.station === 'number' && STATIONS[st.station]) this._stIdx = st.station;
    this._startSensor();
    this._recompute();
  },
  onUnload() { if (this._sensor) { try { this._sensor.stop(); } catch (e) {} this._sensor = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { station: 0, queue: null, boards: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _startSensor() {
    try {
      if (typeof AbsoluteOrientationSensor === 'undefined') { this._sensorOk = false; return; }
      const s = new AbsoluteOrientationSensor({ frequency: 30 });
      const self = this;
      s.addEventListener('reading', function () {
        const q = s.quaternion; if (!q) return;
        const x = q[0], y = q[1], z = q[2], w = q[3];
        self._yaw = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
        self._zoneTick();
      });
      s.addEventListener('error', function () {});
      s.start(); this._sensor = s; this._sensorOk = true;
    } catch (e) { this._sensorOk = false; }
  },
  _angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; },
  _zoneTick() {
    if (this._phase !== 'B' || this._locked || this._yaw === null || this._yaw0 === null) return;
    const dy = this._angDiff(this._yaw, this._yaw0);
    let z = 'C';
    if (dy <= -0.35) z = 'L'; else if (dy >= 0.35) z = 'R';
    if (z !== 'C' && this._zone === 'C') { this._side = (z === 'L') ? 0 : 1; this._recompute(); }
    this._zone = z;
  },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'queue', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const stn = STATIONS[this._stIdx];
    if (this._phase === 'A') {
      this.setData({
        status: '駅を選んでください（上下で移動・Enter で決定）',
        big: stn.name,
        info: 'ホーム側 ' + stn.side + ' ／ ドア ' + stn.door,
        guide: 'センサー： ' + (this._sensorOk ? '頭センサー使用可' : 'センサーなし（キーで確認できます）')
      });
    } else if (!this._locked) {
      this.setData({
        status: stn.name + '： 並ぶ列を確認します',
        big: SIDES[this._side],
        info: 'ドア ' + stn.door + ' ／ 頭を左右に向けて列を選び、点头で確定',
        guide: 'センサー： ' + (this._sensorOk ? '頭センサー使用中' : 'センサーなし（上下キーで選べます）')
      });
    } else {
      this.setData({
        status: stn.name + '： 列を確定しました',
        big: SIDES[this._side] + ' 確定',
        info: 'ドア ' + stn.door + ' ／ 到着守候へ進めます',
        guide: '確定内容は端末に保存済みです'
      });
    }
  },
  mainTap() {
    const stn = STATIONS[this._stIdx];
    if (this._phase === 'A') {
      this._phase = 'B';
      this._side = (stn.side === '左側') ? 0 : 1;
      this._yaw0 = this._yaw; this._zone = 'C';
      this._speak(stn.name + 'です。ホーム側は' + stn.side + '、ドアは' + stn.door + 'です。頭を左右に向けて、並ぶ列を確認してください。');
      this.setData({ evt: 'EVT: station picked - ' + stn.name });
      this._recompute();
      return;
    }
    if (this._locked) { this.setData({ evt: 'EVT: already locked' }); return; }
    this._locked = true;
    const st = this._load();
    st.station = this._stIdx;
    st.queue = { station: stn.name, side: SIDES[this._side], door: stn.door, at: new Date().toISOString() };
    this._save(st);
    this._speak(SIDES[this._side] + 'です。ドアは' + stn.door + 'です。');
    this.setData({ evt: 'EVT: locked - ' + stn.name + ' ' + SIDES[this._side] });
    this._recompute();
  },
  nextTap() {
    if (this._phase === 'A') { this._stIdx = (this._stIdx + 1) % STATIONS.length; }
    else if (!this._locked) { this._side = (this._side + 1) % SIDES.length; }
    this._recompute();
  },
  prevTap() {
    if (this._phase === 'A') { this._stIdx = (this._stIdx + STATIONS.length - 1) % STATIONS.length; }
    else if (!this._locked) { this._side = (this._side + SIDES.length - 1) % SIDES.length; }
    this._recompute();
  },
  arrivalTap() { try { wx.navigateTo({ url: '/pages/arrival/index' }); } catch (e) {} },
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
    if (g === 'nod') this.mainTap();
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
    <text class="band">並び確認</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ detail }}</text>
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
