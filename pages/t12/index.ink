<script def>
{
  "title": "부산타워",
  "navigationBarTitleText": "부산타워"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["backTap", "prevTap", "stepTap", "nextTap", "speakTap"];
const LABELS = ["돌아가기", "이전", "완료", "다음", "음성"];

// KR20 busan-trip-hub - t12
const KEY = "busanTripHubV1";
const DEF = {"selected": 0, "checked": {}, "records": []};
const STEPS = ["입구에서 표 확인", "전망대 오르기", "전망 구경하기", "기념 사진 찍기"];
const REC_KIND = "t12";
const STATUS = "단계별 진행";
const GUIDE = "다음 단계로 이동 · 단계 완료로 확인 · 고개 끄덕임은 주 확인";
const ALLDONE = "이 도구의 단계가 모두 끝났습니다.";

export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._idx = 0; this._done = {}; this._recompute(); },
  onShow() { this._idx = 0; this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't12', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var done = 0; var i; for (i = 0; i < STEPS.length; i++) if (this._done[i]) done++; var d = {}; d.status = STATUS + ': ' + done + ' / ' + STEPS.length + ' 단계 끝냈습니다'; for (i = 0; i < STEPS.length; i++) { d['r' + i] = ((i === this._idx ? '▶ ' : '· ') + (i + 1) + '단계 ' + (this._done[i] ? '☑ ' : '☐ ') + STEPS[i]); } d.big = STEPS[this._idx]; d.detail = (done >= STEPS.length) ? ALLDONE : ('지금 단계: ' + (this._idx + 1) + ' / ' + STEPS.length); d.guide = GUIDE; d.evt = 'EVT: ' + done + '/' + STEPS.length; this.setData(d); },
  stepTap() { this._done[this._idx] = true; var done = 0; var i; for (i = 0; i < STEPS.length; i++) if (this._done[i]) done++; if (done >= STEPS.length) { var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: REC_KIND, at: new Date().toISOString() }); this._save(st); this._speak(ALLDONE); } else { this._speak(STEPS[this._idx]); this._idx = (this._idx + 1) % STEPS.length; } this._recompute(); },
  primaryTap() { this.stepTap(); },
  nextTap() { this._idx = (this._idx + 1) % STEPS.length; this._recompute(); },
  prevTap() { this._idx = (this._idx + STEPS.length - 1) % STEPS.length; this._recompute(); },
  speakTap() { this._speak(STEPS[this._idx]); },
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
    <text class="band">부산타워</text>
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
