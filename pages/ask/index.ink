<script def>
{
  "title": "Sijang Ask",
  "navigationBarTitleText": "Sijang Ask"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "speakTap", "nextTap", "phraseTap", "confirmTap", "backTap"];
const LABELS = ["이전", "읽어주기", "다음", "문장", "완료", "뒤로"];

// KR15 ask page: help-phrase card for high stalls.
// Pick a high item, cycle 4 phrase templates, read the big card aloud with
// TTS or show it large; a steady-head nod (or CONFIRM) records the request.
const KEY = 'sijangShoppingV1';
const HIGH = [
  { item: '사과', where: '과일가게 높은 선반' },
  { item: '수세미', where: '잡화가게 높은 선반' },
  { item: '멸치볶음', where: '반찬가게 높은 선반' },
  { item: '송편', where: '떡집 높은 진열대' }
];
const PHRASES = [
  '죄송하지만, 저 위에 있는 {item} 좀 내려 주시겠어요?',
  '휠체어에 앉아 있어서 손이 닿지 않아요. {item} 하나만 꺼내 주세요.',
  '저 선반의 {item}이 필요한데, 도와주실 수 있나요?',
  '{item}을 사고 싶은데 손이 닿지 않아요. 부탁드립니다.'
];

export default {
  data: { status: '', where: '', card: '', guide: '', evt: 'EVT: ready' },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'ask', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() {
    this._hi = 0; this._ph = 0; this._steady = false;
    try { this.enableWorldAwareness(); } catch (e) {}
    this._recompute();
  },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { checked: [], askDone: [], trips: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },
  _phrase() { return PHRASES[this._ph].replace('{item}', HIGH[this._hi].item); },

  _recomputeRaw() {
    const st = this._load();
    const done = (st.askDone || []).indexOf(HIGH[this._hi].item) >= 0;
    this.setData({
      status: '도움 요청 카드: ' + (this._hi + 1) + ' / ' + HIGH.length + ' · 문장 ' + (this._ph + 1) + ' / ' + PHRASES.length + (done ? ' · 요청 완료 기록 있음' : ''),
      where: HIGH[this._hi].where + ' · ' + HIGH[this._hi].item,
      card: this._phrase(),
      guide: '고개를 끄덕이면 요청 완료로 기록합니다. SPEAK은 문장을 읽어 줍니다.'
    });
  },
  nextTap() { this._hi = (this._hi + 1) % HIGH.length; this._recompute(); },
  prevTap() { this._hi = (this._hi + HIGH.length - 1) % HIGH.length; this._recompute(); },
  phraseTap() { this._ph = (this._ph + 1) % PHRASES.length; this._recompute(); },
  speakTap() { this._speak(this._phrase()); this.setData({ evt: 'EVT: phrase spoken' }); },
  confirmTap() {
    const st = this._load();
    st.askDone = st.askDone || [];
    if (st.askDone.indexOf(HIGH[this._hi].item) < 0) st.askDone.push(HIGH[this._hi].item);
    this._save(st);
    this._speak('도움 요청을 완료로 기록했습니다.');
    this.setData({ evt: 'EVT: ask confirmed - ' + HIGH[this._hi].item });
    this._recompute();
  },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
  },
  onOrientationStabilityChange(event) { const d = (event && event.detail) || {}; this._steady = d.isStable === true || d.stable === true; },
  onHeadGesture(event) {
    const d = (event && event.detail) || {}; const g = d.gesture || d.type || d.name || '';
    if (g === 'nod' && this._steady) this.confirmTap();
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
    <text class="band">도움 카드</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ guide }}</text>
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
