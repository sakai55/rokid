<script def>
{
  "title": "환전 계산",
  "navigationBarTitleText": "환전 계산"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "amtUpTap", "amtDownTap", "rateUpTap", "rateDownTap", "calcTap", "doneTap", "speakTap"];
const LABELS = ["돌아가기", "금액+", "금액-", "환율+", "환율-", "계산", "기록", "음성"];

// KR20 busan-trip-hub - t07
const KEY = "busanTripHubV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const REC_KIND = "t07";
const STATUS = "외화 금액에 환율을 곱해 원으로 바꾸기";
const GUIDE = "금액과 환율을 버튼으로 바꾸고 계산하기로 확인 · 고개 끄덕임은 주 확인";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._amt = 50; this._rate = 1300; this._total = 0; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't07', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; d.r0 = '외화 금액: ' + this._amt; d.r1 = '환율: ' + this._rate + '원'; d.r2 = '계산 결과: ' + this._total + '원'; d.big = this._total + '원'; d.detail = '외화 ' + this._amt + '에 환율 ' + this._rate + '원을 곱하면 ' + this._total + '원입니다.'; d.guide = GUIDE; d.evt = 'EVT: ' + this._amt + ' x ' + this._rate + ' = ' + this._total; this.setData(d); },
  amtUpTap() { this._amt = this._amt + 10; this._recompute(); },
  amtDownTap() { this._amt = Math.max(0, this._amt - 10); this._recompute(); },
  rateUpTap() { this._rate = this._rate + 10; this._recompute(); },
  rateDownTap() { this._rate = Math.max(0, this._rate - 10); this._recompute(); },
  calcTap() { this._total = this._amt * this._rate; this._speak('계산 결과는 ' + this._total + '원입니다.'); this._recompute(); },
  primaryTap() { this.calcTap(); },
  doneTap() { this._total = this._amt * this._rate; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, text: this._amt + ' x ' + this._rate + ' = ' + this._total, at: new Date().toISOString() }); this._save(st); this._speak('기록했습니다. ' + this._total + '원입니다.'); this._recompute(); },
  nextTap() { this.amtUpTap(); },
  prevTap() { this.amtDownTap(); },
  speakTap() { this._speak('외화 ' + this._amt + ', 환율 ' + this._rate + '원, 결과 ' + this._total + '원입니다.'); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) {} return null; },
  _load() { var v = this._rawLoad(); if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = this._rawLoad() || DEF; st.lastError = { code: code, slug: 'busan-trip-hub', version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e2) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. GlobalHook is the
  // host prefix before every action key and is ignored, never executed.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }
};

</script>

<page>
  <view class="page">
    <text class="band">환전 계산</text>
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
