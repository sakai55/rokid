<script def>
{
  "title": "강릉 기념품 목록",
  "navigationBarTitleText": "강릉 기념품 목록"
}
</script>

<script setup>
import wx from 'wx';
import * as L from '../../lib.js';
const FOCUS = ["actionTap", "secondTap", "backTap", "speakTap"];
const LABELS = ["진행", "다음", "돌아가기", "음성"];

const KEY = "gangneungTripHubV1";
const SLUG = "gangneung-trip-hub";
const GI = 17;
const GNAME = "강릉 기념품 목록";
const DEF = {"selected": 0, "best": {}, "records": []};
export default {
  data: { status: '', big: '', r0: '', r1: '', r2: '', r3: '', r4: '', r5: '', detail: '', guide: '', evt: 'EVT: ready' },

  onLoad() { try { this.enableWorldAwareness(); } catch (e) {} this._step = 0; this._done = false; this._recompute(); },
  onShow() { this._recompute(); },
  onReady() { this._ready = true; this._draw(); },
  _recompute() { this._recomputeRaw(); this._draw(); },
  _draw() { L.draw(this, 't18', LABELS); },
  _focusMove(d) { this._focus = (((this._focus || 0) + d) % FOCUS.length + FOCUS.length) % FOCUS.length; this._draw(); },
  _focusExec() { var h = FOCUS[this._focus || 0]; if (h && this[h]) this[h](); },
  _recomputeRaw() { var st = this._load(); var best = (st.best && st.best[String(GI)]) ? st.best[String(GI)] : 0; var d = {}; d.status = "끄덕이며 진행하고, 끝내면 기록이 남습니다"; var i; for (i = 0; i < 5; i++) { d['r' + i] = ((i < this._step ? '완료 ' : (i === this._step ? '> ' : '- ')) + ["닭강정을 고른다", "커피 원두를 고른다", "오징어순대를 고른다", "건어물을 고른다", "선물 목록을 마친다"][i]); } d.r5 = "최고： " + best; d.big = this._done ? "끝" : ["닭강정을 고른다", "커피 원두를 고른다", "오징어순대를 고른다", "건어물을 고른다", "선물 목록을 마친다"][this._step]; d.detail = "최고 기록은 다음에도 남습니다"; d.guide = "끄덕이거나 진행으로 세고, 다음으로 끝내고, 돌아가기로 목록으로"; d.evt = 'EVT: step ' + (this._step + 1); this.setData(d); },
  _settle() { this._done = true; var st = this._load(); if (!st.records) st.records = []; st.records.push({ kind: GNAME, item: '5 / 5', at: new Date().toISOString() }); if (!st.best) st.best = {}; if (!st.best[String(GI)] || 5 > st.best[String(GI)]) st.best[String(GI)] = 5; this._save(st); this._speak("끝. 5단계를 모두 마쳤습니다."); this._recompute(); },
  actionTap() { if (this._done) { this._nav('/pages/index/index'); return; } if (this._step < 4) { this._step++; this._speak(["닭강정을 고른다", "커피 원두를 고른다", "오징어순대를 고른다", "건어물을 고른다", "선물 목록을 마친다"][this._step]); } else { this._settle(); return; } this._recompute(); },
  secondTap() { if (this._done) { this._nav('/pages/index/index'); return; } if (this._step === 0) { this._speak("먼저 하나를 세어 주세요."); this._recompute(); return; } this._settle(); },
  primaryTap() { this.actionTap(); },
  nextTap() { this.actionTap(); },
  prevTap() { if (this._step > 0) this._step--; this._recompute(); },
  speakTap() { this._speak(["닭강정을 고른다", "커피 원두를 고른다", "오징어순대를 고른다", "건어물을 고른다", "선물 목록을 마친다"][this._step]); },
  backTap() { this._back(); },

  _rawLoad() { try { var v = wx.getStorageSync(KEY); if (v) return (typeof v === 'string') ? JSON.parse(v) : v; } catch (e) { this._readErr = true; } return null; },
  _load() { var v = this._rawLoad(); if (this._readErr) { this._readErr = false; this._fail('E5002', 'storage read'); } if (v) return v; return DEF; },
  _save(st) { try { wx.setStorageSync(KEY, st); } catch (e) { this._fail('E5001', 'storage write'); } },
  _fail(code, orig) { try { var st = null; try { var v = wx.getStorageSync(KEY); if (v) st = (typeof v === 'string') ? JSON.parse(v) : v; } catch (e2) {} if (!st) st = DEF; st.lastError = { code: code, slug: SLUG, version: '1.1.0', orig: String(orig).slice(0, 60) }; try { wx.setStorageSync(KEY, st); } catch (e3) {} } catch (e) {} this.setData({ evt: code + ' ' + String(orig).slice(0, 40) }); if (this._draw) this._draw(); },
  _speak(text) { try { if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') return false; speechSynthesis.speak(new SpeechSynthesisUtterance(text), 'immediate'); return true; } catch (e) { this._fail('E3005', 'speak'); return false; } },
  _nav(url) { try { wx.navigateTo({ url: url }); } catch (e) { this._fail('E8001', 'navigate'); } },
  _back() { try { wx.navigateBack(); } catch (e) { this._fail('E8001', 'back'); } },
  onHeadGesture(event) { var d = (event && event.detail) || {}; var g = d.gesture || d.type || d.name || ''; if (g === 'nod') this.primaryTap(); },
  onKeyDown(event) { this._key(event, 'down'); },
  onKeyUp(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    this._key(event, 'up');
  },
  // Swipe moves focus only; execution is Enter tap or nod. Simulator swipe sends
  // keyup only, real device sends down+up pairs; L.keyOnce ledger dedupes.
  _key(event, phase) { var key = event.code || event.key; if (['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'GlobalHook'].indexOf(key) < 0) return; if (event && typeof event.preventDefault === 'function') event.preventDefault(); if (!L.keyOnce(key, phase)) return; if (key === 'Enter' || key === 'GlobalHook') { this._focusExec(); return; } if (key === 'ArrowUp') { this._focusMove(-1); return; } if (key === 'ArrowDown') { this._focusMove(1); return; } if (key === 'Backspace' && this.backTap) { this.backTap(); return; } }

};

</script>

<page>
  <view class="page">
    <text class="band">강릉 기념품 목록</text>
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
