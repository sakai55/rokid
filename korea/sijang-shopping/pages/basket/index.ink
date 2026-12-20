<script def>
{
  "title": "Sijang Basket",
  "navigationBarTitleText": "Sijang Basket"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["prevTap", "item1Tap", "item2Tap", "nextTap", "checkoutTap", "speakTap", "backTap"];
const LABELS = ["이전", "첫째", "둘째", "다음", "계산", "읽어주기", "뒤로"];

// KR15 basket page: per-stall checklist, 6 stalls x 2 items = 12.
// Checkout stays locked while any item is missing; finishing a full basket
// records a completed trip and clears the list for the next visit.
const KEY = 'sijangShoppingV1';
const STALLS = [
  { name: '채소가게', items: ['시금치', '대파'] },
  { name: '생선가게', items: ['고등어', '오징어'] },
  { name: '과일가게', items: ['사과', '배'] },
  { name: '반찬가게', items: ['김치', '멸치볶음'] },
  { name: '잡화가게', items: ['고무장갑', '수세미'] },
  { name: '떡집', items: ['인절미', '송편'] }
];

export default {
  data: { status: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', missing: '', evt: 'EVT: ready' },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'basket', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { this._stall = 0; try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { checked: [], askDone: [], trips: 0 }; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) {} },

  _recomputeRaw() {
    const st = this._load();
    const chk = st.checked || [];
    const rows = STALLS.map(function (s, i) {
      const a = chk[i * 2] ? '●' : '○'; const b = chk[i * 2 + 1] ? '●' : '○';
      return (i === this._stall ? '▶ ' : '· ') + s.name + '  ' + s.items[0] + ' ' + a + '  ' + s.items[1] + ' ' + b;
    }.bind(this));
    const done = chk.filter(Boolean).length;
    const miss = [];
    STALLS.forEach(function (s, i) { s.items.forEach(function (it, j) { if (!chk[i * 2 + j]) miss.push(it); }); });
    const cur = STALLS[this._stall];
    this.setData({
      status: '장바구니 확인: 가게별로 하나씩 담았는지 봅니다',
      r0: rows[0], r1: rows[1], r2: rows[2], r3: rows[3], r4: rows[4], r5: rows[5],
      detail: '지금 가게: ' + cur.name + ' · ' + cur.items[0] + ' / ' + cur.items[1],
      missing: done >= 12 ? '빠진 물건이 없습니다. 계산할 수 있습니다.' : ('빠진 물건 ' + (12 - done) + '개: ' + miss.join(', '))
    });
  },
  nextTap() { this._stall = (this._stall + 1) % STALLS.length; this._recompute(); },
  prevTap() { this._stall = (this._stall + STALLS.length - 1) % STALLS.length; this._recompute(); },
  _toggle(j) {
    const st = this._load();
    st.checked = st.checked || [];
    const i = this._stall * 2 + j;
    st.checked[i] = !st.checked[i];
    this._save(st);
    this._recompute();
  },
  item1Tap() { this._toggle(0); },
  item2Tap() { this._toggle(1); },
  checkoutTap() {
    const st = this._load();
    const done = (st.checked || []).filter(Boolean).length;
    if (done < 12) { this._speak('아직 빠진 물건이 있습니다. 빠진 물건을 먼저 확인하세요.'); this.setData({ evt: 'EVT: checkout blocked - missing items' }); return; }
    st.trips = (st.trips || 0) + 1;
    st.checked = [];
    this._save(st);
    this._speak('장보기를 마쳤습니다. 열두 개를 모두 담았습니다.');
    this.setData({ evt: 'EVT: checkout done, trip recorded' });
    this._recompute();
  },
  backTap() { try { wx.navigateBack({}); } catch (e) {} },
  speakTap() { const st = this._load(); const done = (st.checked || []).filter(Boolean).length; this._speak('장바구니에 열두 개 중 ' + done + '개를 담았습니다.'); },
  _speak(text) {
    try {
      if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false;
      speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate');
      return true;
    } catch (e) { return false; }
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
    <text class="band">장바구니</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ missing }}</text>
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
