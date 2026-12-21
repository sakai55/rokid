<script def>
{
  "title": "到着守候",
  "navigationBarTitleText": "到着守候"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["startTap", "stopTap", "nextTap", "backTap"];
const LABELS = ["開始", "停止", "時間切替", "戻る"];


// JP24 home-narabi - arrival watch.
// Presets 1/3/5 minutes (ArrowUp/ArrowDown cycles), Enter or nod starts a
// manual countdown (setInterval, 1 s tick). At zero, TTS announces arrival
// with the locked queue side and door car, and a boarding record
// (station, side, door, time) is appended to wx storage 'homeNarabiV1'.
// Stopping early saves nothing. Past records are counted on the board.
const KEY = 'homeNarabiV1';
const PRESETS = [60, 180, 300];
const STATIONS = [
  { name: '新宿', side: '左側', door: '3号車・前寄り' },
  { name: '渋谷', side: '右側', door: '5号車・中央' },
  { name: '池袋', side: '左側', door: '2号車・後寄り' },
  { name: '東京', side: '右側', door: '7号車・中央' },
  { name: '品川', side: '左側', door: '4号車・前寄り' },
  { name: '上野', side: '右側', door: '6号車・後寄り' }
];

export default {
  data: { status: '', clock: '', queue: '', record: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._preset = 1; this._running = false; this._left = 0; this._timer = null; this._recompute(); },
  onHide() { this._stopTimer(); },
  onUnload() { this._stopTimer(); },
  _stopTimer() { if (this._timer) { try { clearInterval(this._timer); } catch (e) {} this._timer = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { station: 0, queue: null, boards: [] }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _mmss(s) { const m = Math.floor(s / 60); const r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; },

  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'arrival', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const q = st.queue;
    const queueTxt = q ? ('並ぶ列： ' + q.station + ' ' + q.side + ' ／ ドア ' + q.door) : '並ぶ列： 未確定（先に並び確認で確定してください）';
    const boards = st.boards || [];
    const last = boards.length ? boards[boards.length - 1] : null;
    this.setData({
      status: '到着守候： 開始したら到着まで見守ります',
      clock: this._running ? this._mmss(this._left) : (PRESETS[this._preset] / 60) + '分',
      queue: queueTxt,
      record: last ? ('乗車記録 ' + boards.length + ' 件 ／ 前回 ' + last.station + ' ' + last.at) : ('乗車記録 ' + boards.length + ' 件')
    });
  },
  startTap() {
    if (this._running) return;
    this._running = true;
    this._left = PRESETS[this._preset];
    this._speak('到着まで見守ります。あと' + (PRESETS[this._preset] / 60) + '分です。');
    const self = this;
    this._timer = setInterval(function () {
      self._left--;
      if (self._left <= 0) { self._finish(); return; }
      self._recompute();
    }, 1000);
    this.setData({ evt: 'EVT: countdown started ' + PRESETS[this._preset] + 's' });
    this._recompute();
  },
  _finish() {
    this._stopTimer();
    this._running = false;
    const st = this._load();
    const q = st.queue;
    const stn = (typeof st.station === 'number' && STATIONS[st.station]) ? STATIONS[st.station] : STATIONS[0];
    const rec = {
      station: q ? q.station : stn.name,
      side: q ? q.side : stn.side,
      door: q ? q.door : stn.door,
      at: new Date().toISOString().slice(0, 16).replace('T', ' ')
    };
    const boards = st.boards || [];
    boards.push(rec);
    st.boards = boards;
    this._save(st);
    this._speak('電車が到着します。' + rec.side + '、ドアは' + rec.door + 'です。お気をつけて。');
    this.setData({ evt: 'EVT: arrived - ' + rec.station + ' ' + rec.side });
    this._recompute();
  },
  stopTap() {
    if (!this._running) return;
    this._stopTimer();
    this._running = false;
    this.setData({ evt: 'EVT: countdown stopped' });
    this._recompute();
  },
  nextTap() { if (this._running) return; this._preset = (this._preset + 1) % PRESETS.length; this._recompute(); },
  prevTap() { if (this._running) return; this._preset = (this._preset + PRESETS.length - 1) % PRESETS.length; this._recompute(); },
  backTap() { this._stopTimer(); try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this.startTap();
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
    <text class="band">到着守候</text>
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
