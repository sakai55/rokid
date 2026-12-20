<script def>
{
  "title": "Sijang Shopping",
  "navigationBarTitleText": "Sijang Shopping"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["askTap", "basketTap", "speakTap"];
const LABELS = ["도움", "바구니", "읽어주기"];

// KR15 sijang-shopping - market home page (stall grid + progress).
// Merged boutique rebuild of CC09 high-shelf-ask + KR14 sijang-basket:
// wheelchair-first market shopping - help-phrase for high stalls plus a
// per-stall basket checklist that cannot check out while items are missing.
// State persists in wx storage 'sijangShoppingV1'.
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
  data: { status: '', s0: '', s1: '', s2: '', s3: '', s4: '', s5: '', prog: '', evt: 'EVT: ready' },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 'index', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._recompute(); },
  onShow() { this._recompute(); },
  _load() { try { const v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return { checked: [], askDone: [], trips: 0 }; },
  _recomputeRaw() {
    const st = this._load();
    const chk = st.checked || [];
    const per = STALLS.map(function (s, i) {
      const a = chk[i * 2] ? '●' : '○'; const b = chk[i * 2 + 1] ? '●' : '○';
      return s.name + ' ' + a + b;
    });
    const done = chk.filter(Boolean).length;
    this.setData({
      status: '시장 장보기: 가게 여섯 곳, 물건 열두 개',
      s0: per[0], s1: per[1], s2: per[2], s3: per[3], s4: per[4], s5: per[5],
      prog: '장바구니 ' + done + ' / 12 · 도움 요청 완료 ' + (st.askDone || []).length + '건 · 장보기 완료 ' + (st.trips || 0) + '회'
    });
  },
  askTap() { try { wx.navigateTo({ url: '/pages/ask/index' }); } catch (e) {} },
  basketTap() { try { wx.navigateTo({ url: '/pages/basket/index' }); } catch (e) {} },
  speakTap() { const st = this._load(); const done = (st.checked || []).filter(Boolean).length; this._speak('시장 장보기입니다. 장바구니에 열두 개 중 ' + done + '개를 담았습니다.'); },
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
    <text class="band">시장 장보기</text>
    <text class="status">{{ status }}</text>
    <canvas id="cv" width="452" height="252" class="cv"></canvas>
    <text class="info">{{ prog }}</text>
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
