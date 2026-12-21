<script def>
{
  "title": "Seoul Transfer",
  "navigationBarTitleText": "Seoul Transfer"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["startTap", "upTap", "backTap"];
const LABELS = ["카운트다운", "분 올리기", "뒤로"];

// KR16 lasttrain: a manually started last-train countdown.
// ArrowUp/ArrowDown changes the minutes (5/10/15/20/30) while idle,
// Enter starts the setInterval countdown, reaching zero speaks once and
// records one guarded last train in storage.
const KEY = 'seoulTransferV1';
const MINUTES = [5, 10, 15, 20, 30];

export default {
  data: { pick: '', clock: '', status: '', records: '', evt: 'EVT: ready' },

  onLoad() {
    this._mi = 2; this._left = 0; this._timer = null; this._running = false; this._announced = false;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onHide() { this._stopTimer(); },
  onUnload() { this._stopTimer(); },
  _stopTimer() { if (this._timer) { try { clearInterval(this._timer); } catch (e) {} this._timer = null; } },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { transfers: [], lastTrainDone: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _fmt(sec) { const m = Math.floor(sec / 60); const s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'lasttrain', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const last = st.transfers.length ? st.transfers[st.transfers.length - 1] : null;
    this.setData({
      pick: '막차까지: ' + MINUTES[this._mi] + '분' + (this._running ? ' · 지키는 중' : ' · 위·아래 키로 분 선택'),
      clock: this._running ? this._fmt(this._left) : this._fmt(MINUTES[this._mi] * 60),
      status: this._running ? '막차를 기다리는 중입니다. 시간이 되면 알려드립니다.' : '확인 키를 누르면 카운트다운이 시작됩니다.',
      records: '확인한 환승 ' + st.transfers.length + '건' + (last ? (' · 최근: ' + last.station + ' ' + last.side + ' ' + last.at) : '') + ' · 막차 지킨 횟수 ' + st.lastTrainDone + '번'
    });
  },
  startTap() {
    if (this._running) return;
    this._running = true; this._announced = false; this._left = MINUTES[this._mi] * 60;
    const self = this;
    this._timer = setInterval(function () {
      self._left--;
      if (self._left <= 0) { self._finish(); return; }
      self._recompute();
    }, 1000);
    this._speak('막차 카운트다운을 시작합니다. ' + MINUTES[this._mi] + '분 남았습니다.');
    this.setData({ evt: 'EVT: countdown started ' + MINUTES[this._mi] + ' min' });
    this._recompute();
  },
  _finish() {
    this._stopTimer(); this._running = false;
    if (!this._announced) {
      this._announced = true;
      const st = this._load();
      st.lastTrainDone = (st.lastTrainDone || 0) + 1;
      this._save(st);
      this._speak('막차 시간입니다. 지금 타는 곳으로 가세요.');
      this.setData({ evt: 'EVT: last train time reached' });
    }
    this._recompute();
  },
  upTap() { if (this._running) return; this._mi = (this._mi + 1) % MINUTES.length; this._recompute(); },
  downTap() { if (this._running) return; this._mi = (this._mi + MINUTES.length - 1) % MINUTES.length; this._recompute(); },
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
    <text class="band">Seoul Transfer</text>
    <text class="status">{{ pick }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ status }}</text>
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
