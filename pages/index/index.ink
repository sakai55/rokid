<script def>
{
  "title": "Yutnori Game",
  "navigationBarTitleText": "Yutnori Game"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["openTap", "upTap"];
const LABELS = ["들어가기", "다음"];

// KR17 index: board overview - 20 cells, both pieces, live score.
// Home-page key contract: ArrowUp/ArrowDown cycles the two sub-pages,
// Enter opens the selected sub-page. Positions and score are read from
// the same storage key the throw page writes.
const KEY = 'yutnoriV1';
const CELLS = 20;

export default {
  data: { row1: '', row2: '', pieces: '', score: '', m0: '', m1: '', hint: '', evt: 'EVT: ready' },

  onLoad() {
    this._sel = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onShow() { this._sel = 0; this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { pos: [0, 0], turn: 0, gameThrows: 0, wins: [0, 0], totalThrows: 0, best: 0 }; },
  _cellMark(st, i) {
    let m = '';
    if (st.pos[0] === i) m += '나';
    if (st.pos[1] === i) m += '가';
    return m;
  },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const self = this;
    const row = function (from, to) {
      const parts = [];
      for (let i = from; i <= to; i++) parts.push(i + self._cellMark(st, i));
      return parts.join(' ');
    };
    this.setData({
      row1: row(1, 10),
      row2: row(11, 20),
      pieces: '나 말: ' + st.pos[0] + '칸 · 가족 말: ' + st.pos[1] + '칸 · 차례: ' + (st.turn === 0 ? '나' : '가족'),
      score: '승리 — 나 ' + st.wins[0] + '승 · 가족 ' + st.wins[1] + '승 · 이번 판 던진 횟수 ' + st.gameThrows + '번',
      m0: (this._sel === 0 ? '▶ ' : '· ') + '윷 던지기',
      m1: (this._sel === 1 ? '▶ ' : '· ') + '기록 보기',
      hint: '위·아래 키로 고르고 확인 키로 들어갑니다'
    });
  },
  _open() {
    try { wx.navigateTo({ url: this._sel === 0 ? '/pages/throw/index' : '/pages/record/index' }); } catch (e) { this.setData({ evt: 'EVT: navigate failed' }); this._draw(); }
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
  // host prefix and is ignored; L.keyOnce ledger dedupes down/up pairs.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};
</script>

<page>
  <view class="page">
    <text class="band">윷놀이</text>
    <text class="status">{{ pieces }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ score }}</text>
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
