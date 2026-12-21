<script def>
{
  "title": "Seoul Transfer",
  "navigationBarTitleText": "Seoul Transfer"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["openTap", "upTap"];
const LABELS = ["들어가기", "다음"];

// KR16 index: line-band overview of 8 transfer stations + last-train status.
// Home-page key contract: ArrowUp/ArrowDown cycles the two sub-pages,
// Enter opens the selected sub-page. Status counts come from real storage.
const KEY = 'seoulTransferV1';
const STATIONS = [
  { name: '서울역', lines: '1호선 · 4호선 · 공항철도' },
  { name: '시청', lines: '1호선 · 2호선' },
  { name: '종로3가', lines: '1호선 · 3호선 · 5호선' },
  { name: '동대문역사문화공원', lines: '2호선 · 4호선 · 5호선' },
  { name: '강남', lines: '2호선 · 신분당선' },
  { name: '잠실', lines: '2호선 · 8호선' },
  { name: '홍대입구', lines: '2호선 · 공항철도 · 경의중앙선' },
  { name: '고속터미널', lines: '3호선 · 7호선 · 9호선' }
];

export default {
  data: { band: '', stations: '', status: '', m0: '', m1: '', hint: '', evt: 'EVT: ready' },

  onLoad() {
    this._sel = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { transfers: [], lastTrainDone: 0 }; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const band = STATIONS.map(function (s) { return '● ' + s.name; }).join('  ');
    const list = STATIONS.map(function (s, i) { return (i + 1) + '. ' + s.name + ' — ' + s.lines; }).join('  |  ');
    this.setData({
      band: band,
      stations: list,
      status: '환승역 8곳 · 확인한 환승 ' + st.transfers.length + '건 · 막차 지킨 횟수 ' + st.lastTrainDone + '번',
      m0: (this._sel === 0 ? '▶ ' : '· ') + '환승 확인하기',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '막차 지키기',
      hint: '위·아래 키로 고르고 확인 키로 들어갑니다'
    });
  },
  _open() {
    try { wx.navigateTo({ url: this._sel === 0 ? '/pages/transfer/index' : '/pages/lasttrain/index' }); } catch (e) { this.setData({ evt: 'EVT: navigate failed' }); if (this._draw) this._draw(); }
  },
  openTap() { this._open(); },
  upTap() { this._sel = (this._sel + 1) % 2; this._recompute(); },
  downTap() { this._sel = (this._sel + 1) % 2; this._recompute(); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod') this._open();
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
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ hint }}</text>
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
