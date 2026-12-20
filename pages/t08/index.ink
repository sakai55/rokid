<script def>
{
  "title": "날씨 복장",
  "navigationBarTitleText": "날씨 복장"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "prevTap", "pickTap", "nextTap", "doneTap"];
const LABELS = ["돌아가기", "이전", "복장 고르기", "다음", "기록"];

// KR20 busan-trip-hub - t08
const KEY = "busanTripHubV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const CHOICES = ["맑음 · 가벼운 옷", "비 · 우산 챙기기", "바람 · 겉옷 챙기기", "추움 · 두꺼운 옷"];
const REC_KIND = "t08";
const STATUS = "오늘 날씨에 맞는 복장 고르기";
const GUIDE = "다음으로 선택 바꾸기 · 확인으로 기록 · 고개 끄덕임은 주 확인";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._picked = -1; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't08', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var d = {}; d.status = STATUS; var i; for (i = 0; i < CHOICES.length; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + (i === this._picked ? '☑ ' : '☐ ') + CHOICES[i]); } d.big = CHOICES[this._idx]; d.detail = (this._picked >= 0) ? ('고른 복장: ' + CHOICES[this._picked]) : '아직 고르지 않았습니다.'; d.guide = GUIDE; d.evt = 'EVT: ' + CHOICES[this._idx]; this.setData(d); },
  pickTap() { this._picked = this._idx; this._speak(CHOICES[this._idx]); this._recompute(); },
  primaryTap() { this.pickTap(); },
  doneTap() { if (this._picked < 0) { this._picked = this._idx; } var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, text: CHOICES[this._picked], at: new Date().toISOString() }); this._save(st); this._speak('기록했습니다. ' + CHOICES[this._picked]); this._recompute(); },
  nextTap() { this._idx = (this._idx + 1) % CHOICES.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + CHOICES.length - 1) % CHOICES.length; this._recompute(); },
  speakTap() { this._speak(CHOICES[this._idx]); },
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
    <text class="band">날씨 복장</text>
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
