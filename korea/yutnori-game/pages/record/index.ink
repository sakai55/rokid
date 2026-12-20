<script def>
{
  "title": "Yutnori Game",
  "navigationBarTitleText": "Yutnori Game"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["speakTap", "nextTap", "backTap"];
const LABELS = ["기록 읽기", "다음 줄", "뒤로"];

// KR17 record: wins, throw counts and best record, all read from the
// same storage key the throw page writes. Enter (or nod) speaks the
// summary aloud; ArrowUp/ArrowDown moves between the record rows.
const KEY = 'yutnoriV1';

export default {
  data: { r0: '', r1: '', r2: '', r3: '', summary: '', evt: 'EVT: ready' },

  onLoad() {
    this._idx = 0;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { pos: [0, 0], turn: 0, gameThrows: 0, wins: [0, 0], totalThrows: 0, best: 0 }; },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'record', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() {
    const st = this._load();
    const rows = [
      '나 승리: ' + st.wins[0] + '승',
      '가족 승리: ' + st.wins[1] + '승',
      '전체 던진 횟수: ' + st.totalThrows + '번',
      '최소 던짐 승리 기록: ' + (st.best ? st.best + '번' : '아직 없음')
    ];
    const marked = rows.map(function (r, i) { return (i === this._idx ? '▶ ' : '· ') + r; }.bind(this));
    this.setData({
      r0: marked[0], r1: marked[1], r2: marked[2], r3: marked[3],
      summary: st.wins[0] + st.wins[1] > 0 ? '지금까지 ' + (st.wins[0] + st.wins[1]) + '판이 끝났습니다.' : '아직 끝난 판이 없습니다. 윷 던지기 페이지에서 시작하세요.'
    });
  },
  speakTap() {
    const st = this._load();
    this._speak('기록입니다. 나 ' + st.wins[0] + '승, 가족 ' + st.wins[1] + '승, 전체 ' + st.totalThrows + '번 던졌습니다.');
    this.setData({ evt: 'EVT: record spoken' }); this._draw();
  },
  nextTap() { this._idx = (this._idx + 1) % 4; this._recompute(); },
  prevTap() { this._idx = (this._idx + 3) % 4; this._recompute(); },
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
    if (g === 'nod') this.speakTap();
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
    <text class="band">기록</text>
    <text class="status">{{ summary }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ r3 }}</text>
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
